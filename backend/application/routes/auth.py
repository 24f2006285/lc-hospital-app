"""Login, logout, patient self-registration and the current user."""
from flask import Blueprint, g, jsonify, request, session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models import PatientProfile, Role, User
from .helpers import require_roles

auth_bp = Blueprint("auth", __name__)


def text_field(name: str) -> str:
    value = request.get_json().get(name)
    return value.strip() if isinstance(value, str) else ""


def password_field() -> str:
    value = request.get_json().get("password")
    return value if isinstance(value, str) else ""


@auth_bp.post("/login")
def login():
    email, password = text_field("email").lower(), password_field()
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = db.session.scalar(select(User).where(User.email == email))
    if user is None or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401
    if not user.is_active:
        return jsonify({"error": "Account is blocked"}), 403

    session.clear()
    session["user_id"] = user.id
    return jsonify({"user": user.export()}), 200


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Logged out"}), 200


@auth_bp.post("/register")
def register():
    """Patients only. Doctors are registered by the admin."""
    email, full_name, password = text_field("email").lower(), text_field("full_name"), password_field()
    if "@" not in email or not full_name or len(password) < 8:
        return jsonify({"error": "A valid email, full_name and 8+ character password are required"}), 400
    if len(email) > 255 or len(full_name) > 160:
        return jsonify({"error": "email or full_name is too long"}), 400

    user = User(email=email, full_name=full_name, role=Role.PATIENT)
    user.set_password(password)
    db.session.add(PatientProfile(user=user))
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Email already registered"}), 409
    return jsonify({"user": user.export()}), 201


@auth_bp.get("/user_info")
@require_roles()
def user_info():
    return jsonify({"user": g.user.export()}), 200
