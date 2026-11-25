# app/modules/categories/service.py
from collections import defaultdict

from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session, selectinload

from app.common.db import commit
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.modules.categories.models import Category
from app.modules.categories.schemas import CategoryCreate, CategoryUpdate
from app.modules.products.models import Product


def get_category(db: Session, category_id: int) -> Category:
    category = db.get(Category, category_id)
    if category is None:
        raise NotFoundError("Category not found")
    return category


def list_categories(db: Session) -> list[Category]:
    return list(db.scalars(select(Category).order_by(Category.name)).all())


def get_category_tree(db: Session) -> list[Category]:
    """Root categories with all descendants eagerly loaded (no N+1)."""
    stmt = (
        select(Category)
        .where(Category.parent_id.is_(None))
        .options(selectinload(Category.children, recursion_depth=-1))
        .order_by(Category.name)
    )
    return list(db.scalars(stmt).all())


def get_category_and_descendant_ids(db: Session, category_id: int) -> set[int]:
    """The category itself + every nested subcategory (used to filter products)."""
    children: dict[int | None, list[int]] = defaultdict(list)
    for cid, pid in db.execute(select(Category.id, Category.parent_id)).all():
        children[pid].append(cid)

    found = {category_id}
    stack = [category_id]
    while stack:
        for child in children[stack.pop()]:
            if child not in found:
                found.add(child)
                stack.append(child)
    return found


def _ensure_name_free(
    db: Session, name: str, parent_id: int | None, exclude_id: int | None = None
) -> None:
    # PostgreSQL treats NULLs as distinct in UNIQUE(parent_id, name), so root-level
    # duplicates are only caught here.
    stmt = select(Category.id).where(func.lower(Category.name) == name.lower())
    stmt = stmt.where(
        Category.parent_id.is_(None) if parent_id is None else Category.parent_id == parent_id
    )
    if exclude_id is not None:
        stmt = stmt.where(Category.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise ConflictError(f"A category named '{name}' already exists here")


def create_category(db: Session, data: CategoryCreate) -> Category:
    if data.parent_id is not None:
        get_category(db, data.parent_id)
    _ensure_name_free(db, data.name, data.parent_id)

    category = Category(**data.model_dump())
    db.add(category)
    commit(db, "Category already exists")
    db.refresh(category)
    return category


def update_category(db: Session, category_id: int, data: CategoryUpdate) -> Category:
    category = get_category(db, category_id)
    changes = data.model_dump(exclude_unset=True)

    if changes.get("name") is None:
        changes.pop("name", None)  # name is NOT NULL; ignore explicit null

    if "parent_id" in changes and changes["parent_id"] is not None:
        new_parent = changes["parent_id"]
        get_category(db, new_parent)
        if new_parent in get_category_and_descendant_ids(db, category.id):
            raise BadRequestError("A category cannot be its own parent or descendant")

    new_name = changes.get("name", category.name)
    new_parent_id = changes.get("parent_id", category.parent_id)
    _ensure_name_free(db, new_name, new_parent_id, exclude_id=category.id)

    for field, value in changes.items():
        setattr(category, field, value)
    commit(db, "Category already exists")
    db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> None:
    category = get_category(db, category_id)
    if db.scalar(select(exists().where(Category.parent_id == category_id))):
        raise ConflictError("Category has subcategories; move or delete them first")
    if db.scalar(select(exists().where(Product.category_id == category_id))):
        raise ConflictError("Category still contains products")
    db.delete(category)
    commit(db, "Category is in use")
