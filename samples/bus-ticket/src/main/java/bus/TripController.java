package bus;

import java.time.*;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trips")
class TripController {
    record Trip(long id, String fromCity, String toCity, OffsetDateTime departsAt, int price, int free) {}
    record Seat(String number, boolean free) {}

    private final JdbcClient db;
    TripController(JdbcClient db) { this.db = db; }

    @GetMapping
    List<Trip> search(@RequestParam String from, @RequestParam String to, @RequestParam LocalDate day) {
        var start = day.atStartOfDay(ZoneId.of("Asia/Dhaka")).toOffsetDateTime();
        return db.sql("""
                SELECT t.*, count(*) FILTER (WHERE s.booking_id IS NULL) AS free
                FROM trip t JOIN seat s ON s.trip_id = t.id
                WHERE t.from_city = :from AND t.to_city = :to AND t.departs_at >= :start AND t.departs_at < :end
                GROUP BY t.id ORDER BY t.departs_at
                """)
            .param("from", from).param("to", to).param("start", start).param("end", start.plusDays(1))
            .query(Trip.class).list();
    }

    @GetMapping("/{id}/seats")
    List<Seat> seats(@PathVariable long id) {
        var seats = db.sql("SELECT number, booking_id IS NULL AS free FROM seat WHERE trip_id = :id ORDER BY left(number, 1), substr(number, 2)::int")
            .param("id", id).query(Seat.class).list();
        if (seats.isEmpty()) throw new Problems.NotFound("Trip " + id);
        return seats;
    }
}
