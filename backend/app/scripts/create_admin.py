# app/scripts/create_admin.py
"""Create the first admin account (registration only creates customers).

    python -m app.scripts.create_admin --username admin --email admin@shop.com
"""
import argparse
import getpass

from app.common.enums import UserRole
from app.database import registry  # noqa: F401  (loads EVERY model: User links to Cart, Order...)
from app.database.connection import SessionLocal
from app.modules.users.schemas import UserCreate
from app.modules.users.service import create_user


def main() -> None:
    parser = argparse.ArgumentParser(description="Create an admin user")
    parser.add_argument("--username", required=True)
    parser.add_argument("--email", required=True)
    parser.add_argument("--password", help="omit to be prompted")
    args = parser.parse_args()

    password = args.password or getpass.getpass("Password: ")
    data = UserCreate(username=args.username, email=args.email, password=password)

    with SessionLocal() as db:
        user = create_user(db, data, role=UserRole.ADMIN)
        print(f"Admin created: id={user.id} email={user.email}")


if __name__ == "__main__":
    main()