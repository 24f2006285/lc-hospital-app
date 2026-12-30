from functools import wraps

from flask import g, jsonify, session

from ..extensions import db
from ..models import User


def require_roles(*roles):
    """Allow only the given roles. The user is reloaded so a block takes effect at once."""

    def decorator(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            user_id = session.get("user_id")
            user = db.session.get(User, user_id) if user_id else None

            if user is None:
                return jsonify({"error": "Login required"}), 401
            if not user.is_active or (roles and user.role not in roles):
                return jsonify({"error": "Forbidden"}), 403

            g.user = user
            return view(*args, **kwargs)

        return wrapper

    return decorator
