INSERT INTO trip (from_city, to_city, departs_at, price) VALUES
    ('Dhaka', 'Sylhet',     '2030-01-10 08:00+06', 700),
    ('Dhaka', 'Sylhet',     '2030-01-10 22:30+06', 900),
    ('Dhaka', 'Chattogram', '2030-01-10 09:00+06', 800);

INSERT INTO seat (trip_id, number)
SELECT t.id, letter || no
FROM trip t, unnest(ARRAY['A','B','C','D']) letter, generate_series(1, 10) no;
