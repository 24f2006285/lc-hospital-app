"""Create the first admin user. Safe to run more than once."""
import os

from sqlalchemy import select

from application import create_app
from application.extensions import db
from application.models import Role, User


def seed_admin() -> None:
    if db.session.scalar(select(User).where(User.role == Role.ADMIN).limit(1)):
        print("Admin already exists.")
        return

    admin = User(
        email=os.environ["ADMIN_EMAIL"],
        full_name=os.getenv("ADMIN_FULL_NAME", "Admin"),
        role=Role.ADMIN,
    )
    admin.set_password(os.environ["ADMIN_PASSWORD"])
    db.session.add(admin)
    db.session.commit()
    print("Admin created.")


if __name__ == "__main__":
    with create_app().app_context():
        seed_admin()
