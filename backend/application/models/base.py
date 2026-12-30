from __future__ import annotations

from datetime import date, datetime
from enum import Enum, StrEnum

from sqlalchemy import Enum as SAEnum
from sqlalchemy import func
from sqlalchemy.orm import Mapped, mapped_column


def str_enum(cls: type[StrEnum]) -> SAEnum:
    """Store a StrEnum as VARCHAR with a CHECK constraint."""
    return SAEnum(
        cls,
        name=cls.__name__.lower(),
        native_enum=False,
        create_constraint=True,
        validate_strings=True,
        length=20,
        values_callable=lambda e: [member.value for member in e],
    )


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now())


class ExportMixin:
    """Turn a model into a JSON-friendly dict. Private fields are never exported."""

    private_fields: tuple[str, ...] = ()

    def export(self, *fields: str) -> dict[str, object]:
        allowed = [c.key for c in self.__table__.columns if c.key not in self.private_fields]
        invalid = set(fields) - set(allowed)
        if invalid:
            raise ValueError(f"Unknown export fields: {sorted(invalid)}")
        return {name: self._serialize(getattr(self, name)) for name in fields or allowed}

    @staticmethod
    def _serialize(value):
        if isinstance(value, Enum):
            return value.value
        if isinstance(value, (datetime, date)):
            return value.isoformat()
        return value
