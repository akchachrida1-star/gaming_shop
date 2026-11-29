# Gaming Shop

An online shop for gaming computers, components, consoles, video games and peripherals.
Final-year project (PFE): a FastAPI + PostgreSQL backend and a React + TypeScript frontend.

## Run it (one command)

Requirement: [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

From the project folder (the one that contains `compose.yaml`):

```
docker compose up --build
```

The first start takes a few minutes (it downloads and builds everything).
Wait until the terminal stops printing, then open:

| What | Address |
|------|---------|
| The shop | http://localhost:3000 |
| Admin area | http://localhost:3000/admin |
| API documentation (Swagger) | http://localhost:8000/docs |

**Administrator account (created automatically):**

- Username: `admin`
- Password: `admin123`

No configuration, no `.env` file and no database setup are needed.
To stop: press `Ctrl+C`, or run `docker compose down`.

> Keep port 3000 free: the backend only accepts requests from the shop on that port.

## What you can do

### As a visitor or customer
- Browse the catalog: search, filter by category (sub-categories included), brand and platform, sort, paginate.
- Product page with image gallery, stock status and, for video games, platform / genre / publisher details.
- Cart that works without an account (kept in the browser). When you log in, it is merged into your account.
- Checkout as a guest or as a registered user, with cash on delivery or card (recorded as pending, no real payment gateway).
- Track any order with its order number and email, without an account.
- Register, log in, edit your profile, see your order history and cancel an order that has not shipped yet.

### As the administrator
- Dashboard with order and stock counts.
- Orders: view details and move them through the lifecycle
  (pending, confirmed, processing, shipped, delivered; cancel before shipping). Payment statuses are updated too.
- Products: create, edit, delete, activate or deactivate; upload images (JPEG, PNG, WebP, max 5 MB) or paste a URL; choose the main image; game details for games.
- Inventory: quick stock updates.
- Categories (with parent / child), brands, platforms: full create, edit, delete.
- Accounts: change a user's role (customer or admin) or deactivate an account.

## Business rules worth knowing

- **Stock is reserved when an order is placed** and given back if the order is cancelled. This happens inside a database transaction, so stock cannot go negative.
- **Orders keep a snapshot** of each product's name, SKU and price at purchase time, so history stays correct even if the product changes later.
- **Status changes are validated by the backend**: an order cannot jump from pending to delivered.
- **Delivering an order settles cash-on-delivery payments; cancelling fails pending payments.**
- A category cannot be deleted while it still has sub-categories or products.
- An admin cannot demote or deactivate their own account.

## Technology

| Part | Tools |
|------|-------|
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic v2, JWT authentication (python-jose), bcrypt password hashing |
| Database | PostgreSQL 16 |
| Frontend | React 19, TypeScript, Vite, TanStack Query, React Router, Axios, Tailwind CSS v4 |
| Delivery | Docker Compose: PostgreSQL, backend (uvicorn), frontend (nginx) |

## Database model

Main entities: User, Category (self-referencing parent), Brand, Platform, Product, ProductImage,
GameDetail (one per game product), Cart, CartItem, Order, OrderItem, Payment.

- One order can have several payment records (payment attempts).
- Common product data lives in a single `Product` table. Only video games need an extra table (`GameDetail`).
- Roles are a simple field (`CUSTOMER` / `ADMIN`), not separate tables.

## Project structure

```
compose.yaml            one-command startup
backend/
  app/
    core/               settings, security, error types
    database/           connection and model registry
    common/             shared helpers (image storage)
    modules/            one folder per domain:
                        users, products, categories, brands, platforms,
                        carts, orders, payments
    scripts/            bootstrap.py (first start), create_admin.py
  Dockerfile
frontend/
  src/
    features/           one folder per domain (api, hooks, components, types)
    components/         shared UI and layout
    pages/              routes
  Dockerfile, nginx.conf
```

Each backend module follows the same layers: `models`, `schemas`, `service` (business rules), `router` (HTTP).
The frontend follows: types, API functions, TanStack Query hooks, components, pages.

## Your data is kept

Database content and uploaded images are stored in Docker volumes, so they survive
`docker compose down`, `docker compose up --build` and a computer restart.

To start again from a clean state (this **deletes all data**):

```
docker compose down -v
docker compose up --build
```

On first start the backend creates the tables, the admin account, and a starting set of
brands, platforms and categories (only if those tables are empty).

## Running without Docker (development)

Requirements: Python 3.13 or newer, Node.js 22, a local PostgreSQL.

Backend:

```
cd backend
python -m venv .venv
.venv\Scripts\activate          (Linux / macOS: source .venv/bin/activate)
pip install -r requirements.txt
# create backend/.env with POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_HOST,
# POSTGRES_PORT, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
python -m app.scripts.bootstrap
uvicorn app.main:app --reload
```

Frontend:

```
cd frontend
npm install
# create frontend/.env containing:  VITE_API_URL=http://localhost:8000
npm run dev                     (opens on http://localhost:5173)
npm run build                   (production build)
```

## Known limitations

- Card payments are only recorded as pending; there is no real payment gateway.
- No automated test suite (time was spent on features; type checking, linting and the production build are used instead).
- No email sending (order confirmations are shown on screen).
- Inside Docker the tables are created directly from the models rather than with Alembic migrations.