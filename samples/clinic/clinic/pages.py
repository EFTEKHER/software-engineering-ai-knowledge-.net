import re
from datetime import date, datetime
from functools import wraps

from flask import Blueprint, abort, current_app, flash, redirect, render_template, request, url_for
from flask_login import current_user, login_required, login_user, logout_user
from sqlalchemy import select
from werkzeug.security import check_password_hash, generate_password_hash

from . import calendar
from .models import Appointment, User, db

bp = Blueprint("pages", __name__)
NOBODY = generate_password_hash("nobody")


def now():
    return current_app.config["NOW"]()


def role_needed(role):
    def outer(f):
        @wraps(f)
        @login_required
        def inner(*a, **k):
            return f(*a, **k) if current_user.role == role else abort(403)
        return inner
    return outer


@bp.app_errorhandler(calendar.Refused)
def refused(e):
    flash(str(e), "bad")
    return redirect(request.referrer or url_for("pages.home"))


@bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        user = db.session.scalar(select(User).where(User.phone == request.form["phone"]))
        if check_password_hash(user.hash if user else NOBODY, request.form["password"]) and user:
            login_user(user)
            return redirect(url_for("pages.home"))
        flash("Phone or password is wrong", "bad")
    return render_template("login.html")


@bp.post("/register")
def register():
    phone, name, password = (request.form.get(k, "").strip() for k in ("phone", "name", "password"))
    if not re.fullmatch(r"01[3-9]\d{8}", phone) or len(name) < 2 or len(password) < 8:
        flash("Phone with 11 digits, your name, and a password of at least 8 letters", "bad")
    elif db.session.scalar(select(User).where(User.phone == phone)):
        flash("This phone already has an account", "bad")
    else:
        user = User(phone=phone, name=name, hash=generate_password_hash(password))
        db.session.add(user)
        db.session.commit()
        login_user(user)
        return redirect(url_for("pages.home"))
    return redirect(url_for("pages.login"))


@bp.post("/logout")
def logout():
    logout_user()
    return redirect(url_for("pages.login"))


@bp.get("/")
@login_required
def home():
    if current_user.role == "doctor":
        return redirect(url_for("pages.my_day"))
    mine = db.session.scalars(select(Appointment).filter_by(patient_id=current_user.id, cancelled=False).where(Appointment.at > now()).order_by(Appointment.at)).all()
    return render_template("home.html", mine=mine, doctors=db.session.scalars(select(User).filter_by(role="doctor").order_by(User.name)).all())


@bp.route("/doctors/<int:id>", methods=["GET", "POST"])
@role_needed("patient")
def doctor(id):
    who = db.session.get(User, id)
    if not who or who.role != "doctor":
        abort(404)
    if request.method == "POST":
        try:
            at = datetime.fromisoformat(request.form["at"])
        except ValueError:
            abort(400)
        calendar.book(current_user.id, id, at, now())
        flash(f"Done: {at:%d %B, %H:%M} with {who.name}", "ok")
        return redirect(url_for("pages.home"))
    try:
        day = date.fromisoformat(request.args.get("day", now().date().isoformat()))
    except ValueError:
        abort(400)
    return render_template("doctor.html", who=who, day=day, free=calendar.free_times(id, day, now()))


@bp.post("/appointments/<int:id>/cancel")
@role_needed("patient")
def cancel(id):
    a = db.session.scalar(select(Appointment).filter_by(id=id, patient_id=current_user.id, cancelled=False))
    if not a:
        abort(404)
    calendar.cancel(a, now())
    flash("Cancelled", "ok")
    return redirect(url_for("pages.home"))


@bp.get("/my-day")
@role_needed("doctor")
def my_day():
    today = now().replace(hour=0, minute=0, second=0, microsecond=0)
    rows = db.session.scalars(select(Appointment).filter_by(doctor_id=current_user.id, cancelled=False).where(Appointment.at >= today).order_by(Appointment.at)).all()
    return render_template("my_day.html", rows=rows)
