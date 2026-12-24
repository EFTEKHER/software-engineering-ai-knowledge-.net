CREATE TABLE users (
  id INTEGER PRIMARY KEY, phone TEXT NOT NULL UNIQUE, name TEXT NOT NULL, hash TEXT NOT NULL,
  staff INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE books (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
  copies INTEGER NOT NULL CHECK (copies > 0)
);
CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book INTEGER NOT NULL REFERENCES books, reader INTEGER NOT NULL REFERENCES users,
  until TEXT NOT NULL,                             -- 2026-12-24
  returned TEXT, fine INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX one_open_loan ON loans (book, reader) WHERE returned IS NULL;
CREATE INDEX loans_of_reader ON loans (reader);
