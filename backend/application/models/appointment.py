from __future__ import annotations

from datetime import datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, ForeignKey, Index, String, func, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import ExportMixin, TimestampMixin, str_enum


class AppointmentStatus(StrEnum):
    BOOKED = "booked"
    ATTENDED = "attended"
    NO_SHOW = "no_show"
    COMPLETED = "completed"  # confirmed by the patient
    CANCELLED = "cancelled"


class Slot(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "availability_slots"

    id: Mapped[int] = mapped_column(primary_key=True)
    doctor_id: Mapped[int] = mapped_column(ForeignKey("doctor_profiles.user_id", ondelete="CASCADE"))
    room_id: Mapped[int] = mapped_column(ForeignKey("rooms.id", ondelete="RESTRICT"), index=True)
    starts_at: Mapped[datetime]
    ends_at: Mapped[datetime]

    doctor: Mapped[DoctorProfile] = relationship()
    room: Mapped[Room] = relationship()

    __table_args__ = (
        CheckConstraint("ends_at > starts_at", name="window"),
        # A doctor's slots may overlap only across different rooms. Needs btree_gist.
        ExcludeConstraint(
            ("doctor_id", "="),
            ("room_id", "="),
            (func.tstzrange(text("starts_at"), text("ends_at")), "&&"),
            name="ex_availability_slots_no_overlap",
            using="gist",
        ),
    )


class Appointment(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "appointments"

    id: Mapped[int] = mapped_column(primary_key=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patient_profiles.user_id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("availability_slots.id"))
    status: Mapped[AppointmentStatus] = mapped_column(
        str_enum(AppointmentStatus), default=AppointmentStatus.BOOKED
    )
    reason: Mapped[str | None]

    patient: Mapped[PatientProfile] = relationship()
    slot: Mapped[Slot] = relationship()  # doctor, room and time come from the slot
    prescription: Mapped[Prescription | None] = relationship(back_populates="appointment")

    __table_args__ = (
        Index(
            "uq_appointments_live_slot",
            "slot_id",
            unique=True,
            postgresql_where=text("status <> 'cancelled'"),
        ),
    )


class AppointmentChange(ExportMixin, db.Model):
    """Audit trail for admin reschedules and transfers."""

    __tablename__ = "appointment_changes"

    id: Mapped[int] = mapped_column(primary_key=True)
    appointment_id: Mapped[int] = mapped_column(ForeignKey("appointments.id", ondelete="CASCADE"), index=True)
    old_slot_id: Mapped[int] = mapped_column(ForeignKey("availability_slots.id"))
    new_slot_id: Mapped[int] = mapped_column(ForeignKey("availability_slots.id"))
    changed_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    reason: Mapped[str | None]
    changed_at: Mapped[datetime] = mapped_column(server_default=func.now())


class Prescription(TimestampMixin, ExportMixin, db.Model):
    __tablename__ = "prescriptions"

    id: Mapped[int] = mapped_column(primary_key=True)
    appointment_id: Mapped[int] = mapped_column(ForeignKey("appointments.id"), unique=True)
    diagnosis: Mapped[str]
    notes: Mapped[str | None]

    appointment: Mapped[Appointment] = relationship(back_populates="prescription")
    items: Mapped[list[PrescriptionItem]] = relationship(cascade="all, delete-orphan")


class PrescriptionItem(ExportMixin, db.Model):
    __tablename__ = "prescription_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    prescription_id: Mapped[int] = mapped_column(ForeignKey("prescriptions.id", ondelete="CASCADE"), index=True)
    medicine: Mapped[str] = mapped_column(String(160))
    dosage: Mapped[str] = mapped_column(String(80))
    frequency: Mapped[str] = mapped_column(String(80))
    days: Mapped[int]
