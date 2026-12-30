from __future__ import annotations

from sqlalchemy import String, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import ExportMixin, TimestampMixin


class Department(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    description: Mapped[str | None]
    is_active: Mapped[bool] = mapped_column(default=True, server_default=true())

    doctors: Mapped[list[DoctorProfile]] = relationship(back_populates="department")
