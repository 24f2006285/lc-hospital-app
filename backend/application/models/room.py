from __future__ import annotations

from datetime import datetime
from enum import StrEnum

from sqlalchemy import Column, ForeignKey, Index, String, Table, func, text, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import ExportMixin, TimestampMixin, str_enum


class RequestStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


room_departments = Table(
    "room_departments",
    db.metadata,
    Column("room_id", ForeignKey("rooms.id", ondelete="CASCADE"), primary_key=True),
    Column("department_id", ForeignKey("departments.id", ondelete="CASCADE"), primary_key=True),
)


class Room(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "rooms"

    id: Mapped[int] = mapped_column(primary_key=True)
    number: Mapped[str] = mapped_column(String(20), unique=True)
    is_active: Mapped[bool] = mapped_column(default=True, server_default=true())

    departments: Mapped[list[Department]] = relationship(secondary=room_departments)


class RoomAssignment(ExportMixin, db.Model):
    """Doctors <-> rooms, keeping history. Active while released_at is NULL."""

    __tablename__ = "room_assignments"

    id: Mapped[int] = mapped_column(primary_key=True)
    room_id: Mapped[int] = mapped_column(ForeignKey("rooms.id"), index=True)
    doctor_id: Mapped[int] = mapped_column(ForeignKey("doctor_profiles.user_id"))
    assigned_at: Mapped[datetime] = mapped_column(server_default=func.now())
    released_at: Mapped[datetime | None]

    room: Mapped[Room] = relationship()
    doctor: Mapped[DoctorProfile] = relationship()

    __table_args__ = (
        Index(
            "uq_room_assignments_active",
            "doctor_id",
            "room_id",
            unique=True,
            postgresql_where=text("released_at IS NULL"),
        ),
    )


class RoomRequest(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "room_requests"

    id: Mapped[int] = mapped_column(primary_key=True)
    doctor_id: Mapped[int] = mapped_column(ForeignKey("doctor_profiles.user_id"), index=True)
    reason: Mapped[str]
    status: Mapped[RequestStatus] = mapped_column(str_enum(RequestStatus), default=RequestStatus.PENDING)
