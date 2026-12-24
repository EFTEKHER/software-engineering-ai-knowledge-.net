from datetime import datetime

from flask_login import UserMixin
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import ForeignKey, Index, String, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


db = SQLAlchemy(model_class=Base)


class User(UserMixin, db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    phone: Mapped[str] = mapped_column(String(11), unique=True)
    name: Mapped[str] = mapped_column(String(60))
    hash: Mapped[str]
    role: Mapped[str] = mapped_column(default="patient")            # patient or doctor


class Appointment(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    doctor_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    patient_id: Mapped[int] = mapped_column(ForeignKey("user.id"), index=True)
    at: Mapped[datetime]                                            # local time of the clinic
    cancelled: Mapped[bool] = mapped_column(default=False)

    doctor: Mapped[User] = relationship(foreign_keys=[doctor_id])
    patient: Mapped[User] = relationship(foreign_keys=[patient_id])
    # a cancelled time is free again, so it does not count
    __table_args__ = (Index("one_patient_per_time", "doctor_id", "at", unique=True, sqlite_where=text("cancelled = 0"), postgresql_where=text("NOT cancelled")),)
