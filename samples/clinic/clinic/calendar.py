"""The rules of the clinic. No web in here."""
from datetime import date, datetime, time, timedelta

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from .models import Appointment, db

FIRST, LAST, STEP = time(17), time(20), timedelta(minutes=30)       # evening practice
AHEAD, MOST_OPEN = timedelta(days=14), 3


class Refused(Exception):
    """A rule says no. The text is meant for people."""


def times(day: date) -> list[datetime]:
    if day.weekday() == 4:                                          # Friday
        return []
    t, out = datetime.combine(day, FIRST), []
    while t < datetime.combine(day, LAST):
        out.append(t)
        t += STEP
    return out


def free_times(doctor_id: int, day: date, now: datetime) -> list[datetime]:
    taken = set(db.session.scalars(select(Appointment.at).where(
        Appointment.doctor_id == doctor_id, Appointment.cancelled.is_(False), func.date(Appointment.at) == day.isoformat())))
    return [t for t in times(day) if t > now and t not in taken]


def book(patient_id: int, doctor_id: int, at: datetime, now: datetime) -> Appointment:
    if at not in times(at.date()) or not now < at <= now + AHEAD:
        raise Refused("This time cannot be booked")
    still_open = db.session.scalar(select(func.count()).select_from(Appointment).where(
        Appointment.patient_id == patient_id, Appointment.cancelled.is_(False), Appointment.at > now))
    if still_open >= MOST_OPEN:
        raise Refused(f"You already have {MOST_OPEN} appointments")
    a = Appointment(patient_id=patient_id, doctor_id=doctor_id, at=at)
    db.session.add(a)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise Refused("Somebody was quicker. Please choose another time") from None
    return a


def cancel(a: Appointment, now: datetime) -> None:
    if a.at - now < timedelta(hours=2):
        raise Refused("Less than two hours: please call us")
    a.cancelled = True
    db.session.commit()
