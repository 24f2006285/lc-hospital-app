from flask import Flask

from . import models  # noqa: F401  (registers the tables)
from . import tasks  # noqa: F401  (registers the Celery tasks)
from .config import Config
from .extensions import celery, init_extensions
from .routes import register_routes


def create_app(config: type[Config] = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config())
    init_extensions(app)
    register_routes(app)
    return app
