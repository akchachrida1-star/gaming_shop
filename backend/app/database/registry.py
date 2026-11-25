# app/database/registry.py
"""Import every model so they are registered on Base.metadata.

Use this in alembic/env.py:

    from app.database.registry import Base
    target_metadata = Base.metadata
"""
from app.database.base import Base  # noqa: F401
from app.modules.brands.models import Brand  # noqa: F401
from app.modules.carts.models import Cart, CartItem  # noqa: F401
from app.modules.categories.models import Category  # noqa: F401
from app.modules.game_details.models import GameDetail  # noqa: F401
from app.modules.orders.models import Order, OrderItem  # noqa: F401
from app.modules.payments.models import Payment  # noqa: F401
from app.modules.platforms.models import Platform  # noqa: F401
from app.modules.products.models import Product, ProductImage  # noqa: F401
from app.modules.users.models import User  # noqa: F401
