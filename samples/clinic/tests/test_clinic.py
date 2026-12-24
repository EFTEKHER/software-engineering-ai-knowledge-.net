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
