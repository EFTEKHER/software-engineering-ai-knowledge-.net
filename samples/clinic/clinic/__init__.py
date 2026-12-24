import os
from datetime import datetime
from zoneinfo import ZoneInfo

import click
from flask import Flask
from flask_login import LoginManager
from flask_migrate import Migrate
from flask_wtf import CSRFProtect
from werkzeug.security import generate_password_hash

from .models import User, db


def create_app(**settings):
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY"),
        SQLALCHEMY_DATABASE_URI=os.environ.get("DATABASE_URL", "sqlite:///clinic.db"),
        SESSION_COOKIE_SAMESITE="Lax",
        NOW=lambda: datetime.now(ZoneInfo("Asia/Dhaka")).replace(tzinfo=None),      # tests bring their own clock
    )
    app.config.update(settings)
    if not app.config["SECRET_KEY"]:
        raise RuntimeError("Please set SECRET_KEY")

    db.init_app(app)
    Migrate(app, db)
    CSRFProtect(app)
    logins = LoginManager(app)
    logins.login_view = "pages.login"
    logins.user_loader(lambda id: db.session.get(User, int(id)))

    from . import pages
    app.register_blueprint(pages.bp)

    @app.cli.command("add-doctor")
    @click.argument("phone")
    @click.argument("name")
    @click.password_option()
    def add_doctor(phone, name, password):
        db.session.add(User(phone=phone, name=name, hash=generate_password_hash(password), role="doctor"))
        db.session.commit()
        click.echo(f"{name} can log in now")

    return app
