CREATE TABLE users (
    id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    hash  TEXT NOT NULL,
    role  TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN'))
);

CREATE TABLE trip (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    from_city  TEXT NOT NULL,
    to_city    TEXT NOT NULL,
    departs_at TIMESTAMPTZ NOT NULL,
    price      INT NOT NULL CHECK (price > 0)
);
CREATE INDEX ix_trip_search ON trip(from_city, to_city, departs_at);

CREATE TABLE booking (
    id         UUID PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users(id),
    trip_id    BIGINT NOT NULL REFERENCES trip(id),
    seats      TEXT NOT NULL,                  -- 'A1, A2', only to show; the truth is in seat
    taka       INT NOT NULL,
    state      TEXT NOT NULL CHECK (state IN ('HELD', 'PAID', 'EXPIRED', 'CANCELLED')),
    held_until TIMESTAMPTZ NOT NULL,
    refund     INT NOT NULL DEFAULT 0
);
CREATE INDEX ix_booking_held ON booking(held_until) WHERE state = 'HELD';

-- one row for each seat of each trip: this row is what people fight for
CREATE TABLE seat (
    trip_id    BIGINT NOT NULL REFERENCES trip(id),
    number     TEXT NOT NULL,
    booking_id UUID REFERENCES booking(id),
    PRIMARY KEY (trip_id, number)
);

CREATE TABLE payment (
    booking_id UUID PRIMARY KEY REFERENCES booking(id),      -- at most one payment for each booking
    key        TEXT NOT NULL,                                -- the idempotency key of the app
    taka       INT NOT NULL,
    receipt    TEXT NOT NULL
);

CREATE TABLE outbox (
    id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind    TEXT NOT NULL,
    body    TEXT NOT NULL,
    sent_at TIMESTAMPTZ
);
CREATE INDEX ix_outbox_open ON outbox(id) WHERE sent_at IS NULL;

CREATE TABLE ticket (
    booking_id UUID PRIMARY KEY REFERENCES booking(id),
    code       TEXT NOT NULL,
    text       TEXT NOT NULL
);
