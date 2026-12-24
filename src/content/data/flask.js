const r = String.raw;
export default {
  basic: [
["Your first Flask app · প্রথম Flask app","Flask is a small web framework for Python. A function answers an address, and that is already a website.","Flask হলো Python-এর ছোট web framework। একটা function এক ঠিকানার উত্তর দেয়, এতেই website।","A tea stall: one stove, one pot, and customers can already come.","চায়ের দোকান: এক চুলা, এক হাঁড়ি, customer আসতে পারে।",r`from datetime import datetime

from flask import Flask

app = Flask(__name__)


@app.get("/")
def home():
    return "<h1>Welcome to my shop</h1>"


@app.get("/hello/<name>")
def hello(name):
    return f"Hello {name}!"


@app.get("/time")
def time():
    return {"now": datetime.now().isoformat(timespec="seconds")}`,"Naming your file flask.py. Then Python imports your file instead of Flask.","File-এর নাম flask.py দেওয়া। Python তখন Flask-এর বদলে আপনার file import করে।","Flask or Django?","Flask, না Django?","Flask is small, and you choose the parts yourself. Django brings nearly everything along.","Flask ছোট, অংশগুলো নিজে বাছেন। Django প্রায় সব সাথে আনে।",{"lang": "python", "noTry": 1, "note": ["Install and start: python -m venv .venv, activate it, pip install flask, then flask run --debug. The page is at http://localhost:5000. With --debug each saved change is visible at once.", "Install আর চালু: python -m venv .venv, activate, pip install flask, তারপর flask run --debug। পাতা http://localhost:5000-এ। --debug দিলে প্রতি save-এর বদল সাথে সাথে দেখা যায়।"], "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/ #! curl -s $B/\", \"curl localhost:5000/hello/Asha #! curl -s $B/hello/Asha\", \"curl -i localhost:5000/nothing #! curl -si $B/nothing | head -1\")"}],
["Addresses, questions, answers · ঠিকানা, প্রশ্ন, উত্তর","A route can check types, read the part after the question mark, and choose the status code of the answer.","Route type যাচাই করতে পারে, প্রশ্নচিহ্নের পরের অংশ পড়ে, উত্তরের status code বাছে।","A letter: address on the envelope, the wish inside, and a stamp that says how it went.","চিঠি: খামে ঠিকানা, ভেতরে ইচ্ছা, আর ছাপে লেখা কী হলো।",r`from flask import Flask, abort, redirect, request, url_for

app = Flask(__name__)
PRODUCTS = {1: ("Rice", 80), 2: ("Tea", 60), 3: ("Rice cake", 120)}


@app.get("/products/<int:id>")
def product(id):
    if id not in PRODUCTS:
        abort(404)
    name, taka = PRODUCTS[id]
    return {"name": name, "taka": taka, "link": url_for("product", id=id)}


@app.get("/search")
def search():
    word = request.args.get("q", "").lower()
    most = request.args.get("max", default=1000, type=int)
    return [{"id": i, "name": n} for i, (n, t) in PRODUCTS.items() if word in n.lower() and t <= most]


@app.get("/old")
def old():
    return redirect(url_for("search", q="rice"))`,"Writing addresses by hand in links. Use url_for, it still works when the address changes.","Link-এ হাতে ঠিকানা লেখা। url_for নিন, ঠিকানা বদলালেও চলে।","What is the difference between GET and POST?","GET আর POST-এর পার্থক্য?","GET only looks. POST changes something, so it must not be repeated by accident.","GET শুধু দেখে। POST কিছু বদলায়, তাই ভুলে আবার হওয়া চলবে না।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/products/2 #! curl -s $B/products/2\", \"curl localhost:5000/products/9 #! curl -s -w ' %{http_code}' $B/products/9 | tail -1\", \"curl localhost:5000/products/abc #! curl -s -o /dev/null -w '%{http_code}' $B/products/abc\", \"curl 'localhost:5000/search?q=ri&max=90' #! curl -s \\\"$B/search?q=ri&max=90\\\"\", \"curl 'localhost:5000/search?q=ri&max=cheap' #! curl -s \\\"$B/search?q=ri&max=cheap\\\"\", \"curl -i localhost:5000/old #! curl -si $B/old | grep -E 'HTTP|Location'\")"}],
["Pages with templates: Jinja · Template দিয়ে পাতা: Jinja","HTML lies in its own files with gaps for the data. One file is the frame, the others only fill it.","HTML নিজের file-এ থাকে, data-র জন্য ফাঁকাসহ। এক file কাঠামো, বাকিগুলো শুধু ভরে।","A printed form for all letters: head and foot are the same, only the middle changes.","সব চিঠির ছাপা কাগজ: মাথা আর পা একই, শুধু মাঝখান বদলায়।",r`# === app.py
from flask import Flask, render_template, request

app = Flask(__name__)
PRODUCTS = [{"name": "Rice", "taka": 80, "stock": 12}, {"name": "Tea", "taka": 60, "stock": 0}, {"name": "<script>alert(1)</script>", "taka": 5, "stock": 3}]


@app.template_filter("money")
def money(n):
    return f"{n:,} taka"


@app.get("/")
def home():
    q = request.args.get("q", "")
    return render_template("home.html", q=q, products=[p for p in PRODUCTS if q.lower() in p["name"].lower()])

# === templates/base.html
<!doctype html>
<html lang="en">
  <meta name="viewport" content="width=device-width">
  <title>{% block title %}Shop{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='shop.css') }}">
  <header>My shop</header>
  <main>{% block main %}{% endblock %}</main>
</html>

# === templates/home.html
{% extends "base.html" %}
{% block title %}All products{% endblock %}
{% block main %}
  <form><input name="q" value="{{ q }}" placeholder="Search"> <button>Go</button></form>
  {% for p in products %}
    <p class="{{ 'gone' if not p.stock }}">{{ loop.index }}. <b>{{ p.name }}</b> {{ p.taka | money }}</p>
  {% else %}
    <p>Nothing found for "{{ q }}"</p>
  {% endfor %}
{% endblock %}

# === static/shop.css
body { font: 18px system-ui; margin: 0; background: #f6f8fa } header { background: #0a6; color: #fff; padding: 16px; font-weight: 700 }
main { padding: 16px } p { background: #fff; padding: 12px; border-radius: 10px } .gone { opacity: .45; text-decoration: line-through } input, button { font: inherit; padding: 8px }`,"Using |safe on text from people. Then a script in a name runs at everybody's.","মানুষের লেখায় |safe দেওয়া। তখন নামের ভেতরের script সবার কাছে চলে।","Where must the files lie?","File কোথায় থাকতে হবে?","HTML in the folder templates, pictures and CSS in static.","HTML templates folder-এ, ছবি আর CSS static-এ।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(pages=[(\"the list\", \"/\", \"\"), (\"nothing found\", \"/?q=gold\", \"\")], size=(400, 470))"}],
["Forms: take, check, thank · Form: নাও, যাচাই, ধন্যবাদ","A form page does two things: show the form (GET) and take the answers (POST). Flask-WTF checks fields and protects against false forms.","Form পাতা দুই কাজ করে: form দেখায় (GET), উত্তর নেয় (POST)। Flask-WTF ঘর যাচাই করে, নকল form থেকে বাঁচায়।","At the counter: here is the paper, please correct this line, thank you, next please.","Counter-এ: এই নিন কাগজ, এই লাইন ঠিক করুন, ধন্যবাদ, পরের জন।",r`# === app.py
import os

from flask import Flask, flash, redirect, render_template, url_for
from flask_wtf import CSRFProtect, FlaskForm
from wtforms import IntegerField, StringField
from wtforms.validators import InputRequired, Length, NumberRange

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
CSRFProtect(app)
orders = []


class OrderForm(FlaskForm):
    name = StringField("Your name", validators=[InputRequired(), Length(2, 40)])
    cups = IntegerField("Cups of tea", validators=[InputRequired(), NumberRange(1, 10, "From 1 to 10, please")])


@app.route("/", methods=["GET", "POST"])
def order():
    form = OrderForm()
    if form.validate_on_submit():
        orders.append((form.name.data, form.cups.data))
        flash(f"Thank you {form.name.data}, {form.cups.data * 15} taka please")
        return redirect(url_for("order"))
    return render_template("order.html", form=form), 422 if form.errors else 200

# === templates/order.html
<!doctype html><meta name="viewport" content="width=device-width">
<style>body { font: 18px system-ui; padding: 16px } input, button { font: inherit; padding: 8px; display: block; margin: 6px 0 } .bad { color: #b00 } .ok { background: #d9f5e5; padding: 10px }</style>
{% for m in get_flashed_messages() %}<p class="ok">{{ m }}</p>{% endfor %}
<h1>Order tea</h1>
<form method="post" novalidate>
  {{ form.hidden_tag() }}
  {% for f in [form.name, form.cups] %}
    {{ f.label }} {{ f() }}
    {% for e in f.errors %}<span class="bad">{{ e }}</span>{% endfor %}
  {% endfor %}
  <button>Send</button>
</form>`,"Answering a POST directly with a page. If the user reloads, the order is sent again. Redirect after success.","POST-এর উত্তরে সরাসরি পাতা। User reload করলে order আবার যায়। সফল হলে redirect করুন।","What is the hidden csrf_token for?","লুকানো csrf_token কেন?","Another website could send a form in the name of your user. It does not know the token.","অন্য website আপনার user-এর নামে form পাঠাতে পারত। Token সে জানে না।",{"lang": "python", "noTry": 1, "note": ["pip install flask-wtf. A real SECRET_KEY comes from outside: python -c \"import secrets; print(secrets.token_hex())\"", "pip install flask-wtf। আসল SECRET_KEY বাইরে থেকে আসে: python -c \"import secrets; print(secrets.token_hex())\""], "check": "from pyweb_lab import *\nflask(\"curl -d 'name=Eve&cups=2' localhost:5000/ #! curl -s -d 'name=Eve&cups=2' $B/ | grep -i csrf\", pages=[(\"wrong\", \"/\", 'await p.fill(\"[name=name]\", \"A\"); await p.fill(\"[name=cups]\", \"99\"); await p.click(\"button\");'), (\"right\", \"/\", 'await p.fill(\"[name=name]\", \"Asha\"); await p.fill(\"[name=cups]\", \"3\"); await p.click(\"button\");')], size=(400, 420))"}],
  ],
  mid: [
["A database with SQLAlchemy · SQLAlchemy দিয়ে database","A Python class becomes a table, an object becomes a row. You work with objects, SQLAlchemy writes the SQL.","Python class হয় table, object হয় row। আপনি object নিয়ে কাজ করেন, SQL লেখে SQLAlchemy।","An interpreter who speaks Python with you and SQL with the database.","দোভাষী: আপনার সাথে Python, database-এর সাথে SQL।",r`from datetime import datetime, timezone

from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


db = SQLAlchemy(model_class=Base)


class Note(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    text: Mapped[str] = mapped_column(String(200))
    done: Mapped[bool] = mapped_column(default=False)
    at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc))

    def show(self):
        return {"id": self.id, "text": self.text, "done": self.done}


app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///notes.db"
db.init_app(app)
with app.app_context():
    db.create_all()


@app.post("/notes")
def add():
    note = Note(text=request.json["text"])
    db.session.add(note)
    db.session.commit()
    return note.show(), 201


@app.get("/notes")
def index():
    q = select(Note).order_by(Note.id)
    if request.args.get("open"):
        q = q.where(Note.done.is_(False))
    return [n.show() for n in db.session.scalars(q)]


@app.post("/notes/<int:id>/done")
def finish(id):
    note = db.get_or_404(Note, id)
    note.done = True
    db.session.commit()
    return note.show()


@app.delete("/notes/<int:id>")
def delete(id):
    db.session.delete(db.get_or_404(Note, id))
    db.session.commit()
    return "", 204`,"Forgetting db.session.commit(). All looks well, and after a restart nothing is there.","db.session.commit() ভুলে যাওয়া। সব ঠিক দেখায়, restart-এ কিছুই নেই।","Do I still have to learn SQL?","তবুও SQL শিখতে হবে?","Yes. The day something is slow, you have to read what was written for you.","হ্যাঁ। যেদিন কিছু ধীর হবে, আপনার জন্য লেখা SQL পড়তে হবে।",{"lang": "python", "noTry": 1, "note": ["pip install flask-sqlalchemy. For PostgreSQL only the address changes: postgresql+psycopg://user:password@localhost/shop", "pip install flask-sqlalchemy। PostgreSQL-এ শুধু ঠিকানা বদলায়: postgresql+psycopg://user:password@localhost/shop"], "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/notes -H \\\"$J\\\" -d '{\\\"text\\\":\\\"Buy rice\\\"}' #! curl -s $B/notes -H \\\"$J\\\" -d '{\\\"text\\\":\\\"Buy rice\\\"}'\", \"curl localhost:5000/notes -H \\\"$J\\\" -d '{\\\"text\\\":\\\"Call Asha\\\"}' #! curl -s $B/notes -H \\\"$J\\\" -d '{\\\"text\\\":\\\"Call Asha\\\"}'\", \"curl -X POST localhost:5000/notes/1/done #! curl -s -X POST $B/notes/1/done\", \"curl localhost:5000/notes?open=1 #! curl -s \\\"$B/notes?open=1\\\"\", \"curl -X DELETE localhost:5000/notes/1 #! curl -s -X DELETE -w '%{http_code}' $B/notes/1\", \"curl -X DELETE localhost:5000/notes/1 #! curl -s -X DELETE -o /dev/null -w '%{http_code}' $B/notes/1\")"}],
["Tables that belong together · একসাথের table","A customer has many orders. relationship lets you walk from one to the other.","এক customer-এর অনেক order। relationship দিয়ে একটা থেকে আরেকটায় যান।","Family tree: from the mother to the children, and from each child back.","বংশতালিকা: মা থেকে সন্তান, আর প্রতি সন্তান থেকে মা।",r`from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import ForeignKey, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload


class Base(DeclarativeBase):
    pass


db = SQLAlchemy(model_class=Base)


class Customer(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    orders: Mapped[list["Order"]] = relationship(back_populates="customer", cascade="all, delete-orphan")


class Order(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    taka: Mapped[int]
    customer_id: Mapped[int] = mapped_column(ForeignKey("customer.id"), index=True)
    customer: Mapped[Customer] = relationship(back_populates="orders")


app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
db.init_app(app)
queries = []
with app.app_context():
    db.create_all()
    db.session.add_all(Customer(name=n, orders=[Order(taka=t) for t in ts]) for n, ts in {"Asha": [120, 300], "Babul": [40], "Chan": []}.items())
    db.session.commit()
    event.listen(db.engine, "before_cursor_execute", lambda c, cur, sql, *a: queries.append(sql))


def answer(q):
    queries.clear()
    rows = {c.name: sum(o.taka for o in c.orders) for c in db.session.scalars(q)}
    return {"sums": rows, "queries": len(queries)}


@app.get("/slow")
def slow():
    return answer(select(Customer))


@app.get("/quick")
def quick():
    return answer(select(Customer).options(selectinload(Customer.orders)))


@app.get("/best")
def best():
    queries.clear()
    q = select(Customer.name, func.sum(Order.taka)).join(Order).group_by(Customer.id).having(func.sum(Order.taka) > 50)
    return {"sums": dict(db.session.execute(q).all()), "queries": len(queries)}`,"The N+1 problem: one query for the list and one more for each row. With 100 customers these are 101 queries.","N+1 সমস্যা: list-এর এক query, আর প্রতি row-তে আরেকটা। 100 customer-এ 101 query।","How do I notice N+1?","N+1 টের পাব কীভাবে?","Count the queries, as we do here, or switch on SQLALCHEMY_ECHO.","Query গুনুন, এখানে যেমন, বা SQLALCHEMY_ECHO চালু করুন।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/slow #! curl -s $B/slow\", \"curl localhost:5000/quick #! curl -s $B/quick\", \"curl localhost:5000/best #! curl -s $B/best\")"}],
["Order in a bigger app: factory and blueprints · বড় app গোছানো: factory ও blueprint","A blueprint is a part of the app with its own addresses. create_app puts the parts together.","Blueprint হলো নিজের ঠিকানাসহ app-এর এক অংশ। create_app অংশগুলো জোড়ে।","A shopping centre: each shop has its own door, the house gives electricity and water.","Shopping centre: প্রতি দোকানের নিজের দরজা, ভবন দেয় বিদ্যুৎ আর পানি।",r`# === shop/__init__.py
import os

import click
from flask import Flask


def create_app(settings=None):
    app = Flask(__name__)
    app.config.from_mapping(SHOP_NAME="Tea house", ADMIN_OPEN=False)
    app.config.from_prefixed_env()                     # FLASK_SHOP_NAME=... from outside
    app.config.from_mapping(settings or {})

    from . import admin, products
    app.register_blueprint(products.bp)
    app.register_blueprint(admin.bp, url_prefix="/admin")

    @app.cli.command("greet")
    @click.argument("name")
    def greet(name):
        """A command of our own."""
        click.echo(f"Hello {name} from {app.config['SHOP_NAME']}")

    return app

# === shop/products.py
from flask import Blueprint, current_app

bp = Blueprint("products", __name__, url_prefix="/shop")


@bp.get("/")
def index():
    return {"shop": current_app.config["SHOP_NAME"], "products": ["Tea", "Coffee"]}

# === shop/admin.py
from flask import Blueprint, abort, current_app

bp = Blueprint("admin", __name__)


@bp.before_request
def closed():
    if not current_app.config["ADMIN_OPEN"]:
        abort(403)


@bp.get("/")
def index():
    return {"secret": "numbers"}`,"Importing app in every file. Soon two files import each other and Python gives up.","প্রতি file-এ app import। শিগগির দুই file একে অন্যকে import করে, Python হাল ছাড়ে।","Why a function that makes the app?","App বানাতে function কেন?","So a test can make its own app with its own settings, as often as it likes.","যাতে test নিজের setting দিয়ে নিজের app বানায়, যতবার খুশি।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/shop/ #! curl -s $B/shop/\", \"curl localhost:5000/admin/ #! curl -s -w ' %{http_code}' $B/admin/\", \"flask --app shop routes #! flask --app shop routes | grep -v static\", \"flask --app shop greet Asha #! flask --app shop greet Asha\", app=\"shop\", first=\"shop/__init__.py\")"}],
["Log in and sessions · Login ও session","After the login the browser gets a signed cookie. With each request it shows it, and Flask-Login knows who it is.","Login-এর পরে browser সই করা cookie পায়। প্রতি request-এ দেখায়, Flask-Login জানে কে।","A ticket at the wardrobe. Without the ticket no coat.","Wardrobe-এর token। Token ছাড়া coat নেই।",r`import os
from functools import wraps

from flask import Flask, abort, redirect, request, url_for
from flask_login import LoginManager, UserMixin, current_user, login_required, login_user, logout_user
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config.update(SECRET_KEY=os.environ["SECRET_KEY"], SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax", SESSION_COOKIE_SECURE=not app.debug)
logins = LoginManager(app)
logins.login_view = "login"


class User(UserMixin):
    def __init__(self, id, phone, password, role):
        self.id, self.phone, self.role, self.hash = id, phone, role, generate_password_hash(password)


USERS = {"1": User("1", "01711111111", "long-enough", "customer")}       # in real life: a table
NOBODY = generate_password_hash("nobody")


@logins.user_loader
def load(id):
    return USERS.get(id)


def role_needed(role):
    def outer(f):
        @wraps(f)
        @login_required
        def inner(*a, **k):
            return f(*a, **k) if current_user.role == role else abort(403)
        return inner
    return outer


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return "<form method=post>...</form>"
    user = next((u for u in USERS.values() if u.phone == request.form["phone"]), None)
    ok = check_password_hash(user.hash if user else NOBODY, request.form["password"])      # always the same time
    if not (user and ok):
        return "Phone or password is wrong", 401
    login_user(user)
    return redirect(url_for("me"))


@app.get("/me")
@login_required
def me():
    return {"phone": current_user.phone}


@app.post("/logout")
def logout():
    logout_user()
    return redirect(url_for("login"))


@app.get("/boss")
@role_needed("admin")
def boss():
    return "numbers"`,"Storing passwords as they are. Store only the hash, then even a thief of the database cannot read them.","Password যেমন আছে তেমন রাখা। শুধু hash রাখুন, database চোরও পড়তে পারে না।","Why do we say \"phone or password is wrong\" and not which one?","\"phone বা password ভুল\" বলি কেন, কোনটা বলি না?","Otherwise a stranger could find out who has an account here.","না হলে অচেনা কেউ জেনে যেত কার account আছে।",{"lang": "python", "noTry": 1, "note": ["pip install flask-login. In a real app the form has a CSRF token as in the lesson about forms.", "pip install flask-login। আসল app-এ form-এ CSRF token থাকে, form-এর পাঠের মতো।"], "check": "from pyweb_lab import *\nflask(\"curl -i localhost:5000/me #! curl -si $B/me | grep -E 'HTTP|Location'\", \"curl -c jar -d 'phone=01711111111&password=wrong' localhost:5000/login #! curl -s -w ' %{http_code}' -c jar -d 'phone=01711111111&password=wrong' $B/login\", \"curl -c jar -i -d 'phone=01711111111&password=long-enough' localhost:5000/login #! curl -si -c jar -d 'phone=01711111111&password=long-enough' $B/login | grep -E 'HTTP|Set-Cookie' | sed -E 's/session=[^;]+/session=<signed>/'\", \"curl -b jar localhost:5000/me #! curl -s -b jar $B/me\", \"curl -b jar localhost:5000/boss #! curl -s -b jar -o /dev/null -w '%{http_code}' $B/boss\")"}],
["A clean JSON API · পরিষ্কার JSON API","For phone apps and React: check the input with Pydantic, answer all errors in the same form, give out long lists in pages.","Phone app আর React-এর জন্য: Pydantic দিয়ে input যাচাই, সব error একই রূপে, লম্বা list পাতা ধরে।","A counter for companies: fixed forms, clear answers, no small talk.","Company-র counter: নির্দিষ্ট form, পরিষ্কার উত্তর, গল্প নয়।",r`from functools import wraps

from flask import Flask, request
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.json.sort_keys = False
products = [{"id": i + 1, "name": n, "taka": t} for i, (n, t) in enumerate([("Rice", 80), ("Tea", 60), ("Milk", 90), ("Oil", 210)])]


class NewProduct(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=2, max_length=60)
    taka: int = Field(gt=0)


class Page(BaseModel):
    size: int = Field(20, ge=1, le=100)
    after: int = 0


def takes(model, source=lambda: request.get_json()):
    """Checks the input and hands the finished object to the function."""
    def outer(f):
        @wraps(f)
        def inner(*a, **k):
            return f(model.model_validate(source()), *a, **k)
        return inner
    return outer


@app.errorhandler(ValidationError)
def invalid(e):
    return {"error": "Please correct", "fields": {".".join(map(str, x["loc"])): x["msg"] for x in e.errors()}}, 422


@app.errorhandler(HTTPException)
def http_error(e):
    return {"error": e.name}, e.code


@app.errorhandler(Exception)
def unexpected(e):
    app.logger.exception("nobody caught this")
    return {"error": "Something went wrong"}, 500


@app.post("/api/products")
@takes(NewProduct)
def create(new):
    p = {"id": products[-1]["id"] + 1, **new.model_dump()}
    products.append(p)
    return p, 201, {"Location": f"/api/products/{p['id']}"}


@app.get("/api/products")
@takes(Page, lambda: request.args.to_dict())
def index(page):
    rows = [p for p in products if p["id"] > page.after][: page.size]
    return {"items": rows, "next": rows[-1]["id"] if len(rows) == page.size else None}`,"Returning HTML errors from an API. The app cannot read them. Make JSON of all errors.","API থেকে HTML error দেওয়া। App পড়তে পারে না। সব error JSON বানান।","Why pages, when the list is short today?","আজ list ছোট, তবু পাতা কেন?","Because it grows. Adding pages later breaks all apps that are already out.","কারণ বাড়ে। পরে পাতা যোগ করলে বাইরে থাকা সব app ভাঙে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl localhost:5000/api/products -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Honey\\\",\\\"taka\\\":500}' #! curl -s -w ' %{http_code}' $B/api/products -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Honey\\\",\\\"taka\\\":500}'\", \"curl localhost:5000/api/products -H \\\"$J\\\" -d '{\\\"name\\\":\\\"X\\\",\\\"taka\\\":\\\"free\\\"}' #! curl -s -w ' %{http_code}' $B/api/products -H \\\"$J\\\" -d '{\\\"name\\\":\\\"X\\\",\\\"taka\\\":\\\"free\\\"}'\", \"curl localhost:5000/api/products -H \\\"$J\\\" -d '{broken' #! curl -s $B/api/products -H \\\"$J\\\" -d '{broken'\", \"curl 'localhost:5000/api/products?size=2&after=2' #! curl -s \\\"$B/api/products?size=2&after=2\\\"\", \"curl localhost:5000/api/nothing #! curl -s $B/api/nothing\")"}],
  ],
  adv: [
["Before and after each request: middleware · প্রতি request-এর আগে-পরে: middleware","before_request runs first, after_request changes the answer. A WSGI middleware even stands around the whole app.","before_request আগে চলে, after_request উত্তর বদলায়। WSGI middleware পুরো app-এর চারপাশে থাকে।","The porter: greets, writes down the time, and says goodbye. Which flat you visit does not matter to him.","দারোয়ান: সালাম দেয়, সময় লেখে, বিদায় বলে। কোন flat-এ গেলেন তার কিছু যায় আসে না।",r`import json
import sys
import time
import uuid

from flask import Flask, g, request

app = Flask(__name__)


@app.before_request
def start():
    g.id, g.start = request.headers.get("x-request-id", uuid.uuid4().hex[:8]), time.perf_counter()
    if request.headers.get("x-closed"):
        return {"error": "We are closed"}, 503


@app.after_request
def finish(response):
    response.headers["x-request-id"] = g.id
    response.headers["x-content-type-options"] = "nosniff"
    response.headers["content-security-policy"] = "default-src 'self'"
    ms = round((time.perf_counter() - g.start) * 1000)
    print(json.dumps({"path": request.path, "status": response.status_code, "quick": ms < 100}), file=sys.stderr)
    return response


class OnlySmall:
    """A WSGI middleware: works with Flask, Django and all others."""

    def __init__(self, inner, most=1000):
        self.inner, self.most = inner, most

    def __call__(self, environ, start_response):
        if int(environ.get("CONTENT_LENGTH") or 0) > self.most:
            start_response("413 Content Too Large", [("content-type", "text/plain")])
            return [b"too big"]
        return self.inner(environ, start_response)


app.wsgi_app = OnlySmall(app.wsgi_app)


@app.get("/")
def home():
    return "hello"


@app.get("/crash")
def crash():
    return 1 / 0`,"Doing slow work in before_request. It hits every request, also for pictures.","before_request-এ ধীর কাজ। প্রতি request-এ লাগে, ছবিতেও।","When does before_request stop everything?","before_request কখন সব থামায়?","When it returns something. Then the page function is not called at all.","কিছু return করলে। তখন পাতার function ডাকাই হয় না।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl -i localhost:5000/ #! curl -si $B/ | grep -iE 'HTTP|x-|hello|content-sec'\", \"curl localhost:5000/ -H 'x-closed: yes' #! curl -s -w ' %{http_code}' $B/ -H 'x-closed: yes'\", \"curl localhost:5000/crash #! curl -s $B/crash | tail -1\", log=r\"^\\{\")"}],
["Login for apps: tokens, and a limit · App-এর login: token, আর সীমা","A phone app has no cookie. It gets a signed token and sends it with each request. A limit slows down guessers.","Phone app-এর cookie নেই। সই করা token পায়, প্রতি request-এ পাঠায়। সীমা অনুমানকারীদের থামায়।","A day ticket for the zoo with a stamp. At each gate you show it, nobody has to call the cash desk.","Zoo-র ছাপওয়ালা দিনের ticket। প্রতি gate-এ দেখান, কাউকে cash desk-এ ফোন করতে হয় না।",r`import os
from datetime import datetime, timedelta, timezone
from functools import wraps

import jwt
from flask import Flask, g, request
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
KEY = os.environ["SECRET_KEY"]
USER = {"id": "1", "name": "Asha", "hash": generate_password_hash("long-enough")}
limiter = Limiter(get_remote_address, app=app, storage_uri="memory://")


@app.post("/token")
@limiter.limit("5 per minute")
def token():
    if not check_password_hash(USER["hash"], request.form.get("password", "")):
        return {"error": "Wrong"}, 401
    now = datetime.now(timezone.utc)
    return {"token": jwt.encode({"sub": USER["id"], "iat": now, "exp": now + timedelta(minutes=15)}, KEY, "HS256")}


def token_needed(f):
    @wraps(f)
    def inner(*a, **k):
        kind, _, t = request.headers.get("Authorization", "").partition(" ")
        try:
            g.user_id = jwt.decode(t, KEY, algorithms=["HS256"], options={"require": ["exp", "sub"]})["sub"]
        except jwt.ExpiredSignatureError:
            return {"error": "Your time is over, log in again"}, 401
        except jwt.InvalidTokenError:
            return {"error": "Please log in"}, 401
        return f(*a, **k)
    return inner


@app.get("/me")
@token_needed
def me():
    return {"id": g.user_id, "name": USER["name"]}`,"Putting secrets into the token. Everybody can read it, it is only signed and not encrypted.","Token-এ গোপন কথা রাখা। সবাই পড়তে পারে, শুধু সই করা, encrypted নয়।","How do you throw somebody out before the token ends?","Token শেষ হওয়ার আগে কাউকে বের করবেন কীভাবে?","Short life of 15 minutes, and a refresh token that you can delete in the database.","15 মিনিটের ছোট জীবন, আর database-এ মোছা যায় এমন refresh token।",{"lang": "python", "noTry": 1, "note": ["pip install pyjwt flask-limiter. With several servers give the limiter storage_uri=\"redis://...\"", "pip install pyjwt flask-limiter। কয়েক server হলে limiter-কে দিন storage_uri=\"redis://...\""], "check": "from pyweb_lab import *\nflask(\"curl -d 'password=long-enough' localhost:5000/token #! curl -s -d 'password=long-enough' $B/token | tee t.json | cut -c1-30; python3 -c \\\"import json;print(json.load(open('t.json'))['token'])\\\" > t\", \"curl localhost:5000/me -H 'Authorization: Bearer <token>' #! curl -s $B/me -H \\\"Authorization: Bearer $(cat t)\\\"\", \"with one changed letter #! curl -s -w ' %{http_code}' $B/me -H \\\"Authorization: Bearer x$(cat t)\\\"\", \"an old token #! curl -s $B/me -H \\\"Authorization: Bearer $(python3 -c \\\"import jwt,os;print(jwt.encode({'sub':'1','exp':1},os.environ['SECRET_KEY'],'HS256'))\\\" 2>/dev/null || $VIRTUAL_ENV/bin/python -c 1)\\\"\", \"7 guesses in a row #! for i in 1 2 3 4 5 6 7; do curl -s -o /dev/null -w '%{http_code} ' -d 'password=guess' $B/token; done\")"}],
["Files from users · User-এর file","Check size, kind and name. Store the file under a name of your own, and give it out only to those who may have it.","মাপ, ধরন আর নাম যাচাই করুন। নিজের দেওয়া নামে রাখুন, আর যার পাওয়ার কথা শুধু তাকেই দিন।","Airport: the suitcase is weighed, looked into, and gets a number of the airport.","Airport: suitcase মাপা হয়, ভেতর দেখা হয়, airport-এর number পায়।",r`import uuid
from pathlib import Path

from flask import Flask, request, send_from_directory
from werkzeug.exceptions import RequestEntityTooLarge

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024
FOLDER = Path(app.root_path) / "uploads"                 # outside of static!
FOLDER.mkdir(exist_ok=True)
KINDS = {b"\x89PNG\r\n\x1a\n": "png", b"\xff\xd8\xff": "jpg"}


@app.errorhandler(RequestEntityTooLarge)
def too_big(e):
    return {"error": "At most 2 MB"}, 413


@app.post("/photos")
def upload():
    f = request.files.get("photo")
    if not f:
        return {"error": "Which photo?"}, 400
    head = f.stream.read(16)
    f.stream.seek(0)
    kind = next((k for start, k in KINDS.items() if head.startswith(start)), None)
    if not kind:
        return {"error": "Only PNG and JPG"}, 415
    name = f"{uuid.uuid4().hex}.{kind}"
    f.save(FOLDER / name)
    return {"name": name}, 201


@app.get("/photos/<name>")
def show(name):
    return send_from_directory(FOLDER, name, as_attachment=False)`,"Trusting the name of the file. \"../../app.py\" could overwrite your program.","File-এর নামে বিশ্বাস। \"../../app.py\" আপনার program-এর উপর লিখতে পারত।","Is checking the ending .jpg enough?",".jpg শেষ দেখলেই যথেষ্ট?","No, look at the first bytes. Everybody can rename a file.","না, প্রথম byte দেখুন। নাম যে কেউ বদলাতে পারে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(\"curl -F photo=@cat.png localhost:5000/photos #! printf '\\\\x89PNG\\\\r\\\\n\\\\x1a\\\\nxxxx' > cat.png; curl -s -F photo=@cat.png $B/photos | tee r.json\", \"curl localhost:5000/photos/<name> #! curl -si $B/photos/$(grep -oE '[0-9a-f]{32}.png' r.json) | grep -iE 'HTTP|content-type|disposition' | sed -E 's/[0-9a-f]{32}/<name>/'\", \"a script with the name cat.png #! echo 'print(1)' > bad.png; curl -s -w ' %{http_code}' -F photo=@bad.png $B/photos\", \"3 MB #! head -c 3000000 /dev/zero > big.png; curl -s -w ' %{http_code}' -F photo=@big.png $B/photos\", \"curl localhost:5000/photos/..%2Fapp.py #! curl -s -o /dev/null -w '%{http_code}' --path-as-is $B/photos/..%2Fapp.py\", after=[])"}],
["Quick answers: cache and background jobs · দ্রুত উত্তর: cache ও পেছনের কাজ","Remember what is expensive, and do later what nobody has to wait for. Celery does such jobs in its own process.","যা দামি তা মনে রাখুন, যার জন্য অপেক্ষা লাগে না তা পরে করুন। Celery এমন কাজ নিজের process-এ করে।","The baker does not bake while you wait. He bakes in the night, and in the morning the bread is there.","বেকারি আপনাকে দাঁড় করিয়ে রুটি সেঁকে না। রাতে সেঁকে, সকালে রুটি তৈরি।",r`import time

from celery import Celery
from flask import Flask, request
from flask_caching import Cache

app = Flask(__name__)
cache = Cache(app, config={"CACHE_TYPE": "RedisCache", "CACHE_REDIS_URL": "redis://localhost:6379/1"})
celery = Celery("app", broker="redis://localhost:6379/2", backend="redis://localhost:6379/2")


@cache.memoize(60)
def expensive_numbers(year):
    time.sleep(1)
    return {"year": year, "taka": 1_250_000}


@app.get("/report")
def report():
    start = time.perf_counter()
    numbers = expensive_numbers(2026)
    return {**numbers, "waited": "long" if time.perf_counter() - start > 0.5 else "not at all"}


@celery.task(bind=True, autoretry_for=(ConnectionError,), max_retries=5, default_retry_delay=1)
def send_mail(self, to):
    print("try", self.request.retries + 1)
    if self.request.retries < 1:
        raise ConnectionError("mail server is busy")
    return f"sent to {to}"


@app.post("/invite")
def invite():
    job = send_mail.delay(request.form["mail"])
    return {"job": job.id, "text": "The mail is on its way"}, 202`,"Sending mail inside the request. If the mail server is slow, your page is slow.","Request-এর ভেতরে mail পাঠানো। Mail server ধীর হলে পাতাও ধীর।","A job runs twice. Is that bad?","এক কাজ দুইবার চলে। খারাপ?","It can happen, so write jobs so that a second time does no harm.","হতে পারে, তাই কাজ এমনভাবে লিখুন যেন দ্বিতীয়বারে ক্ষতি না হয়।",{"lang": "python", "noTry": 1, "note": ["pip install flask-caching celery redis. Two programs run: flask run and celery -A app.celery worker", "pip install flask-caching celery redis। দুই program চলে: flask run আর celery -A app.celery worker"], "check": "from pyweb_lab import *\nflask(\"the first time #! curl -s $B/report\", \"the second time #! curl -s $B/report\", \"curl -d 'mail=asha@example.com' localhost:5000/invite #! curl -s -w ' %{http_code}' -d 'mail=asha@example.com' $B/invite | sed -E 's/[0-9a-f-]{36}/<id>/'; sleep 4\", \"what did the worker do? #! grep -oE '(Task app.send_mail.*(retry|succeeded)|try [0-9]).*' worker.txt | sed -E 's/\\\\[[0-9a-f-]{36}\\\\]//; s/ in [0-9.]+s.*//; s/succeeded.*/succeeded/'\", before=[\"docker exec rd redis-cli flushall\", \"(celery -A app.celery worker --concurrency=1 -l info > worker.txt 2>&1 &) ; sleep 3\"], after=[\"stop the worker #! kill $(pgrep -f 'celery -A app.celery' ) 2>/dev/null; echo stopped\"])"}],
  ],
  job: [
["Test a Flask app · Flask app test","The test client asks your app without a server and without a network. pytest fixtures build a fresh app for each test.","Test client server আর network ছাড়াই app-কে জিজ্ঞেস করে। pytest fixture প্রতি test-এ টাটকা app বানায়।","A dress rehearsal in an empty theatre, repeated a hundred times a day.","খালি থিয়েটারে মহড়া, দিনে একশোবার।",r`# === app.py
from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Seat(db.Model):
    number = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(40))


def create_app(**settings):
    app = Flask(__name__)
    app.config.update(SQLALCHEMY_DATABASE_URI="sqlite:///seats.db")
    app.config.update(settings)
    db.init_app(app)

    @app.post("/seats/<int:number>")
    def take(number):
        if not 1 <= number <= 40:
            return {"error": "no such seat"}, 404
        taken = db.session.execute(db.insert(Seat).prefix_with("OR IGNORE").values(number=number, name=request.form["name"])).rowcount == 0
        db.session.commit()
        return ({"error": "taken"}, 409) if taken else ({"seat": number}, 201)

    return app

# === conftest.py
import pytest

from app import create_app, db


@pytest.fixture
def app():
    app = create_app(TESTING=True, SQLALCHEMY_DATABASE_URI="sqlite://")      # only in memory
    with app.app_context():
        db.create_all()
        yield app


@pytest.fixture
def client(app):
    return app.test_client()

# === test_seats.py
import pytest

from app import Seat, db


def test_first_come_first_served(client):
    assert client.post("/seats/7", data={"name": "Asha"}).status_code == 201
    answer = client.post("/seats/7", data={"name": "Babul"})
    assert (answer.status_code, answer.json) == (409, {"error": "taken"})
    assert db.session.get(Seat, 7).name == "Asha"


@pytest.mark.parametrize("number", [0, 41, 999])
def test_seats_that_do_not_exist(client, number):
    assert client.post(f"/seats/{number}", data={"name": "Asha"}).status_code == 404


def test_name_is_needed(client):
    assert client.post("/seats/1").status_code == 400


def test_each_test_starts_empty(app):
    assert db.session.query(Seat).count() == 0`,"Tests that use the real database. One day somebody runs them against the customers.","আসল database ব্যবহার করা test। একদিন কেউ customer-দের উপরেই চালায়।","What should a test of a page look at?","পাতার test কী দেখবে?","At what the user sees and at what is stored, not at how you did it.","User যা দেখে আর যা জমা হয়, আপনি কীভাবে করেছেন তা নয়।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nflask(tests=True)"}],
["Project: a doctor's calendar · Project: ডাক্তারের সময়সূচি","Patients choose a free time, and no time is given away twice. This is the heart: tables and rules.","রোগী খালি সময় বাছে, কোনো সময় দুইবার যায় না। এটাই হৃদয়: table আর নিয়ম।","The appointment book at the reception, only that it checks itself.","Reception-এর appointment খাতা, শুধু নিজেই যাচাই করে।",r`# === clinic/models.py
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
# === clinic/calendar.py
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
    db.session.commit()`,"Asking \"is it free?\" and then writing. Between the two another patient may come. Let the database refuse.","আগে \"খালি আছে?\" জিজ্ঞেস, তারপর লেখা। মাঝে অন্য রোগী আসতে পারে। Database-কেই না করতে দিন।","Why is a cancelled appointment not deleted?","বাতিল appointment মোছা হয় না কেন?","It is part of the story. But then \"unique\" may only count for those that are not cancelled.","এটা গল্পের অংশ। তবে \"unique\" শুধু বাতিল নয় এমনগুলোর জন্য গোনা চলবে।",{"lang": "python", "noTry": 1, "note": ["The full project is on GitHub in samples/clinic.", "পুরো project GitHub-এ samples/clinic-এ।"], "check": "from pyweb_lab import *\nclinic_rules()"}],
["Project: pages and login · Project: পাতা ও login","Register, choose a doctor and a time, see and cancel your own appointments. The doctor sees his day.","Register, ডাক্তার আর সময় বাছা, নিজের appointment দেখা ও বাতিল। ডাক্তার নিজের দিন দেখেন।","The reception with two doors: patients in front, doctors at the side.","দুই দরজার reception: সামনে রোগী, পাশে ডাক্তার।",r`# === clinic/__init__.py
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
# === clinic/pages.py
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
<!-- === clinic/templates/doctor.html -->
{% extends "base.html" %}
{% block main %}
  <h2>{{ who.name }}</h2>
  <form><label>Day <input type="date" name="day" value="{{ day }}" onchange="this.form.submit()"></label></form>
  <form method="post" class="times">
    <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
    {% for t in free %}<button name="at" value="{{ t.isoformat() }}">{{ t.strftime("%H:%M") }}</button>{% endfor %}
  </form>
  {% if not free %}<p>Nothing free on this day. Please choose another one.</p>{% endif %}
{% endblock %}`,"/cancel/17 without asking whose it is. Then everybody can cancel everything by counting up.","/cancel/17, কার তা না দেখে। তখন সংখ্যা বাড়িয়ে যে কেউ সব বাতিল করতে পারে।","Why does a stranger get 404 and not 403?","অচেনা লোক 403 নয়, 404 পায় কেন?","Then he does not even learn that number 17 exists.","তখন সে জানতেও পারে না যে 17 নম্বর আছে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nclinic_pages()"}],
["Project: tests and going online · Project: test ও online","The tests play patients against each other. Then Gunicorn and Docker bring it onto a server.","Test রোগীদের একে অন্যের বিরুদ্ধে খেলায়। তারপর Gunicorn আর Docker server-এ তোলে।","First the test drive, then the road.","আগে test drive, তারপর রাস্তা।",r`# === tests/test_clinic.py
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta

import pytest

from clinic import calendar, create_app
from clinic.models import Appointment, User, db

NOW = datetime(2026, 12, 23, 9)                                     # a Wednesday


@pytest.fixture
def app(tmp_path):
    app = create_app(SECRET_KEY="test", SQLALCHEMY_DATABASE_URI=f"sqlite:///{tmp_path}/test.db", WTF_CSRF_ENABLED=False, NOW=lambda: NOW)
    with app.app_context():
        db.create_all()
        db.session.add(User(phone="01700000000", name="Dr. Rahman", hash="x", role="doctor"))
        db.session.commit()
    return app                                                      # outside: an open context would mix up two visitors


def person(app, n):
    c = app.test_client()
    assert c.post("/register", data={"phone": f"0171111111{n}", "name": f"Patient {n}", "password": "long-enough"}).status_code == 302
    return c


def test_only_real_times(app):
    assert [t.strftime("%H:%M") for t in calendar.times(date(2026, 12, 24))] == ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30"]
    assert calendar.times(date(2026, 12, 25)) == []                 # Friday
    for wrong in [datetime(2026, 12, 24, 17, 10), datetime(2026, 12, 22, 17), datetime(2027, 3, 1, 17)]:
        with app.app_context(), pytest.raises(calendar.Refused):
            calendar.book(2, 1, wrong, NOW)


def test_20_patients_press_at_the_same_moment(app):
    at = datetime(2026, 12, 24, 17)

    def press(n):
        with app.app_context():
            try:
                return bool(calendar.book(n, 1, at, NOW))
            except calendar.Refused:
                return False

    with ThreadPoolExecutor(20) as pool:
        results = list(pool.map(press, range(100, 120)))
    assert sorted(results) == [False] * 19 + [True]


def test_book_see_cancel_and_free_again(app):
    asha, babul = person(app, 1), person(app, 2)
    page = asha.post("/doctors/1", data={"at": "2026-12-24T17:30:00"}, follow_redirects=True).text
    assert "Done: 24 December, 17:30 with Dr. Rahman" in page
    assert "17:30" not in babul.get("/doctors/1?day=2026-12-24").text
    assert babul.post("/appointments/1/cancel").status_code == 404   # not his
    assert "Cancelled" in asha.post("/appointments/1/cancel", follow_redirects=True).text
    assert "17:30" in babul.get("/doctors/1?day=2026-12-24").text
    assert "Done" in babul.post("/doctors/1", data={"at": "2026-12-24T17:30:00"}, follow_redirects=True).text


def test_three_at_most(app):
    asha = person(app, 1)
    pages = [asha.post("/doctors/1", data={"at": (datetime(2026, 12, 24, 17) + timedelta(minutes=30 * i)).isoformat()}, follow_redirects=True).text for i in range(4)]
    assert ["Done" in p for p in pages] == [True, True, True, False]
    with app.app_context():
        assert db.session.query(Appointment).count() == 3


def test_doors(app):
    assert app.test_client().get("/").location.startswith("/login")
    asha = person(app, 1)
    assert asha.get("/my-day").status_code == 403
    assert asha.get("/doctors/2").status_code == 404                 # a patient is no doctor
    assert asha.post("/doctors/1", data={"at": "soon"}).status_code == 400


def test_forms_need_their_token(tmp_path):
    app = create_app(SECRET_KEY="test", SQLALCHEMY_DATABASE_URI=f"sqlite:///{tmp_path}/t.db")
    with app.app_context():
        db.create_all()
    c = app.test_client()
    assert c.post("/register", data={}).status_code == 400
    token = re.search(r'name="csrf_token" value="([^"]+)', c.get("/login").text)[1]
    assert c.post("/register", data={"csrf_token": token, "phone": "01711111111", "name": "Asha", "password": "long-enough"}).status_code == 302
# === Dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY clinic clinic
COPY migrations migrations
RUN useradd app
USER app
CMD ["sh", "-c", "flask --app clinic db upgrade && exec gunicorn -b :8000 -w 3 'clinic:create_app()'"]`,"Using flask run on the internet. It is made for your desk. Take Gunicorn behind Nginx.","Internet-এ flask run। ওটা টেবিলের জন্য। Nginx-এর পেছনে Gunicorn নিন।","How do you change tables when real data is in them?","আসল data থাকা অবস্থায় table বদলাবেন কীভাবে?","With migrations: flask db migrate writes the change, flask db upgrade carries it out.","Migration দিয়ে: flask db migrate বদলটা লেখে, flask db upgrade চালায়।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nclinic_tests()"}],
["Interview: Flask · Interview: Flask","Ten questions, and one task that you should be able to write without looking.","দশ প্রশ্ন, আর একটা কাজ যা না দেখে লিখতে পারা উচিত।","A cook is asked for an omelette. Simple things show best what somebody can do.","বাবুর্চিকে omelette করতে বলা হয়। সহজ জিনিসেই বোঝা যায় কে কী পারে।",r` 1 How does a request travel?     server --> WSGI --> before_request --> route --> function --> after_request
 2 What is current_app, g, session?   the present app / bag for one request / signed cookie of the visitor
 3 Application factory?          a function makes the app. Good for tests and several settings
 4 Blueprint?                    a group of routes with its own prefix, templates and guards
 5 How does Jinja stop XSS?      it escapes everything in {{ }}. |safe switches that off
 6 CSRF?                         a hidden token in each form. APIs with a Bearer token do not need it
 7 N+1?                          one query per row. selectinload or a JOIN
 8 Migrations?                   Alembic through Flask-Migrate, files in Git
 9 How many Gunicorn workers?    about 2 x cores + 1, then measure
10 Flask, FastAPI or Django?     free choice of parts / typed async API / everything included

Live task, 30 minutes: a link shortener
  POST /links {"url": "https://..."}   --> {"short": "aZ3x"}      check the url, unique code
  GET  /aZ3x                           --> 302                    count the visit in ONE update
  GET  /links/aZ3x                     --> {"visits": 12}
  one test for each, one for a wrong url, one for an unknown code

What they look at
  do you ask first?  do you test?  what happens with nonsense?  does the counter survive two visitors at once?`,"Saying \"Flask is for small projects\". Netflix and Pinterest have used it. Say what you would add for a big one.","\"Flask ছোট project-এর জন্য\" বলা। Netflix আর Pinterest ব্যবহার করেছে। বড়টায় কী যোগ করতেন বলুন।","What is the difference between WSGI and ASGI?","WSGI আর ASGI-এর পার্থক্য?","WSGI does one request per worker at a time. ASGI can keep thousands of open connections, for example for chat.","WSGI-তে এক worker একবারে এক request। ASGI হাজার খোলা সংযোগ রাখে, যেমন chat-এ।",{"lang": "text"}],
  ],
};
