from datetime import datetime

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from celery import Celery, Task
from flask import Flask
from flask_caching import Cache
from flask_cors import CORS
from flask_mail import Mail
from flask_migrate import Migrate
from flask_session import Session
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import DateTime, MetaData
from sqlalchemy.orm import DeclarativeBase

# Predictable constraint names, so later migrations can refer to them.
NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


cache = Cache()
celery = Celery("hospital-app")
db = SQLAlchemy(model_class=Base)
mail = Mail()
migrate = Migrate()
ph = PasswordHasher()
session = Session()

# Every Mapped[datetime] column is timezone-aware.
db.Model.registry.update_type_annotation_map({datetime: DateTime(timezone=True)})


def hash_password(password: str) -> str:
    return ph.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    try:
        return ph.verify(hashed, password)
    except VerifyMismatchError:
        return False


def init_celery(app: Flask) -> None:
    class FlaskTask(Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)

    celery.conf.update(app.config["CELERY"])
    celery.Task = FlaskTask


def init_extensions(app: Flask) -> None:
    cache.init_app(app)
    db.init_app(app)
    mail.init_app(app)
    migrate.init_app(app, db)
    session.init_app(app)
    CORS(app, origins=[app.config["FRONTEND_ORIGIN"]], supports_credentials=True)
    init_celery(app)
