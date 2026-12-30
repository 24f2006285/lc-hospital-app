from flask import Flask, jsonify, request

from .appointments import appointment_bp
from .auth import auth_bp
from .departments import department_bp
from .rooms import room_bp
from .slots import slot_bp
from .users import user_bp


def require_json_body():
    """Writes must send a JSON object. This also blocks plain cross-site form posts."""
    if request.method not in ("POST", "PUT", "PATCH") or request.endpoint == "auth.logout":
        return None
    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json"}), 415
    if not isinstance(request.get_json(silent=True), dict):
        return jsonify({"error": "Body must be a JSON object"}), 400
    return None


def register_routes(app: Flask) -> None:
    app.before_request(require_json_body)
    app.register_blueprint(auth_bp, url_prefix="/")
    app.register_blueprint(user_bp, url_prefix="/users")
    app.register_blueprint(department_bp, url_prefix="/departments")
    app.register_blueprint(room_bp, url_prefix="/rooms")
    app.register_blueprint(slot_bp, url_prefix="/slots")
    app.register_blueprint(appointment_bp, url_prefix="/appointments")
