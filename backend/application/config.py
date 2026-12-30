import os
from datetime import timedelta

import redis
from dotenv import load_dotenv

from .schedules import beat_schedule

load_dotenv()


class Config:
    def __init__(self) -> None:
        redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")

        # No fallbacks for secrets: a missing one should stop the app.
        self.SECRET_KEY = os.environ["SECRET_KEY"]
        self.SQLALCHEMY_DATABASE_URI = os.environ["DATABASE_URL"]

        self.FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

        # Sessions (Redis db 0)
        self.SESSION_TYPE = "redis"
        self.SESSION_REDIS = redis.Redis.from_url(f"{redis_url}/0")
        self.SESSION_KEY_PREFIX = "hospital:"
        self.SESSION_COOKIE_NAME = "hospital_session"
        self.SESSION_COOKIE_HTTPONLY = True
        self.SESSION_COOKIE_SAMESITE = "Lax"
        self.SESSION_COOKIE_SECURE = os.getenv("SESSION_COOKIE_SECURE") == "True"
        self.PERMANENT_SESSION_LIFETIME = timedelta(hours=8)

        # Cache (Redis db 1)
        self.CACHE_TYPE = "RedisCache"
        self.CACHE_REDIS_URL = f"{redis_url}/1"
        self.CACHE_DEFAULT_TIMEOUT = 300

        # Celery (Redis db 2)
        self.CELERY = {
            "broker_url": f"{redis_url}/2",
            "result_backend": f"{redis_url}/2",
            "result_expires": 120,
            "timezone": "Asia/Kolkata",
            "beat_schedule": beat_schedule,
        }

        # Mail
        self.MAIL_SERVER = os.getenv("MAIL_SERVER", "localhost")
        self.MAIL_PORT = int(os.getenv("MAIL_PORT", "587"))
        self.MAIL_USE_TLS = os.getenv("MAIL_USE_TLS") == "True"
        self.MAIL_USERNAME = os.getenv("MAIL_USERNAME")
        self.MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
        self.MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER")
