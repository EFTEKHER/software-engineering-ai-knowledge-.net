package bus;

import java.security.SecureRandom;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Reads the queue and makes the ticket. In a big company this is an app of its own, with mail and PDF. */
@Component
class TicketMaker {
    record Trip(String fromCity, String toCity, OffsetDateTime departsAt, String seats) {}
    private static final SecureRandom random = new SecureRandom();
    private final JdbcClient db;
    TicketMaker(JdbcClient db) { this.db = db; }

    @RabbitListener(queues = "tickets")
    void make(String bookingId) {
        var id = UUID.fromString(bookingId);
        var t = db.sql("SELECT t.from_city, t.to_city, t.departs_at, b.seats FROM booking b JOIN trip t ON t.id = b.trip_id WHERE b.id = :id")
            .param("id", id).query(Trip.class).single();
        var time = t.departsAt().atZoneSameInstant(ZoneId.of("Asia/Dhaka")).format(DateTimeFormatter.ofPattern("d MMM uuuu, HH:mm", Locale.ENGLISH));
        String text = t.fromCity() + " to " + t.toCity() + ", " + time + ", seat " + t.seats();
        db.sql("INSERT INTO ticket (booking_id, code, text) VALUES (:id, :code, :text) ON CONFLICT DO NOTHING")      // twice the same message: no harm
            .param("id", id).param("code", code()).param("text", text).update();
    }

    private static String code() {
        byte[] b = new byte[4];
        random.nextBytes(b);
        return HexFormat.of().withUpperCase().formatHex(b);        // for example 7F03A9C1
    }
}
