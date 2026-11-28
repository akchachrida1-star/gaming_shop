# app/scripts/bootstrap.py
"""First-run setup for Docker: tables, admin account and base catalog data.

Runs on EVERY container start and is safe to repeat:
  - tables are only created when missing,
  - the admin is only created when that email does not exist,
  - brands / platforms / categories are only filled while their table is EMPTY
    (so something you delete later does not come back).

Admin credentials come from ADMIN_USERNAME / ADMIN_EMAIL / ADMIN_PASSWORD.
"""
import os

from sqlalchemy import func, select

from app.common.enums import UserRole
from app.core.exceptions import ConflictError
from app.database import registry  # noqa: F401  (loads EVERY model before create_all)
from app.database.base import Base
from app.database.connection import SessionLocal, engine
from app.modules.brands.models import Brand
from app.modules.categories.models import Category
from app.modules.platforms.models import Platform
from app.modules.users.schemas import UserCreate
from app.modules.users.service import create_user, get_user_by_email

BRANDS = [
    "Sony", "Microsoft", "Nintendo", "ASUS", "MSI", "Gigabyte", "NVIDIA", "AMD", "Intel",
    "Corsair", "Logitech", "Razer", "HyperX", "Samsung", "LG", "Kingston",
    "Electronic Arts", "Ubisoft",
]

PLATFORMS = [
    ("PlayStation 5", "Sony"),
    ("PlayStation 4", "Sony"),
    ("Xbox Series X|S", "Microsoft"),
    ("Xbox One", "Microsoft"),
    ("Nintendo Switch", "Nintendo"),
    ("PC", None),
]

CATEGORIES = {
    "Computers": ["Gaming PCs", "Laptops", "Workstations"],
    "Components": ["Graphics Cards", "Processors", "Motherboards", "RAM", "Storage", "Power Supplies"],
    "Peripherals": ["Keyboards", "Mice", "Monitors", "Headsets", "Gaming Chairs"],
    "Consoles": ["PlayStation", "Xbox", "Nintendo", "Controllers & Accessories"],
    "Video Games": ["PlayStation Games", "Xbox Games", "Nintendo Games", "PC Games"],
}


def is_empty(db, model) -> bool:
    return db.scalar(select(func.count()).select_from(model)) == 0


def main() -> None:
    Base.metadata.create_all(bind=engine)
    print("[bootstrap] tables ready")

    with SessionLocal() as db:
        email = os.getenv("ADMIN_EMAIL", "admin@shop.com")
        if get_user_by_email(db, email) is None:
            try:
                create_user(
                    db,
                    UserCreate(
                        username=os.getenv("ADMIN_USERNAME", "admin"),
                        email=email,
                        password=os.getenv("ADMIN_PASSWORD", "admin123"),
                    ),
                    role=UserRole.ADMIN,
                )
                print(f"[bootstrap] admin created: {email}")
            except ConflictError as error:
                print(f"[bootstrap] admin skipped: {error.detail}")

        if is_empty(db, Brand):
            db.add_all(Brand(name=name) for name in BRANDS)
            print(f"[bootstrap] {len(BRANDS)} brands added")

        if is_empty(db, Platform):
            db.add_all(Platform(name=name, manufacturer=maker) for name, maker in PLATFORMS)
            print(f"[bootstrap] {len(PLATFORMS)} platforms added")

        if is_empty(db, Category):
            for parent_name, children in CATEGORIES.items():
                parent = Category(name=parent_name)
                db.add(parent)
                db.flush()  # gives the parent its id
                db.add_all(Category(name=child, parent_id=parent.id) for child in children)
            print(f"[bootstrap] {len(CATEGORIES)} categories + subcategories added")

        db.commit()
    print("[bootstrap] done")


if __name__ == "__main__":
    main()