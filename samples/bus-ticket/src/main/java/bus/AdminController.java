package bus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.OffsetDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
class AdminController {
    record NewTrip(@NotBlank String from, @NotBlank String to, @NotNull @Future OffsetDateTime departsAt, @Min(1) int price, @Min(1) @Max(12) int rows) {}
    record Line(String route, int seats, int sold, double fullPercent, long taka) {}

    private final JdbcClient db;
    AdminController(JdbcClient db) { this.db = db; }

    @PostMapping("/trips")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Long> add(@Valid @RequestBody NewTrip t) {
        long id = db.sql("INSERT INTO trip (from_city, to_city, departs_at, price) VALUES (:from, :to, :at, :price) RETURNING id")
            .param("from", t.from()).param("to", t.to()).param("at", t.departsAt()).param("price", t.price()).query(Long.class).single();
        db.sql("INSERT INTO seat (trip_id, number) SELECT :id, letter || no FROM unnest(ARRAY['A','B','C','D']) letter, generate_series(1, :rows) no")
            .param("id", id).param("rows", t.rows()).update();
        return Map.of("id", id);
    }

    @GetMapping("/report")
    List<Line> report() {
        return db.sql("""
                WITH s AS (SELECT seat.trip_id, count(*) AS seats, count(b.id) AS sold
                           FROM seat LEFT JOIN booking b ON b.id = booking_id AND b.state = 'PAID' GROUP BY seat.trip_id),
                     m AS (SELECT trip_id, sum(CASE WHEN state = 'PAID' THEN taka ELSE taka - refund END) AS taka
                           FROM booking WHERE id IN (SELECT booking_id FROM payment) GROUP BY trip_id)
                SELECT t.from_city || ' - ' || t.to_city AS route, sum(s.seats) AS seats, sum(s.sold) AS sold,
                       round(100.0 * sum(s.sold) / sum(s.seats), 1) AS full_percent, coalesce(sum(m.taka), 0) AS taka
                FROM trip t JOIN s ON s.trip_id = t.id LEFT JOIN m ON m.trip_id = t.id
                GROUP BY route ORDER BY taka DESC, route
                """).query(Line.class).list();
    }
}
