# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.common.storage import UPLOAD_ROOT
from app.core.exceptions import register_exception_handlers
from app.modules.brands.router import router as brands_router
from app.modules.carts.router import router as carts_router
from app.modules.categories.router import router as categories_router
from app.modules.game_details.router import router as game_details_router
from app.modules.orders.router import admin_router as admin_orders_router
from app.modules.orders.router import router as orders_router
from app.modules.payments.router import router as payments_router
from app.modules.platforms.router import router as platforms_router
from app.modules.products.router import admin_router as admin_products_router
from app.modules.products.router import router as products_router
from app.modules.users.router import auth_router, router as users_router

app = FastAPI(title="Gaming Shop API", version="1.0.0")

# TODO: move to settings (CORS_ORIGINS) once you add it to config.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

# Uploaded product images: GET /uploads/products/<file>
UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_ROOT), name="uploads")

# Auth path must stay "/auth/login": it is the tokenUrl in core/dependencies.py
for r in (
    auth_router,
    users_router,
    categories_router,
    brands_router,
    platforms_router,
    products_router,
    admin_products_router,
    game_details_router,
    carts_router,
    orders_router,
    admin_orders_router,
    payments_router,
):
    app.include_router(r)


@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok"}
