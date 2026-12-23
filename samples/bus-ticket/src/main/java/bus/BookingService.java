package bus;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {
    public record Booking(UUID id, long userId, long tripId, String seats, int taka, String state, OffsetDateTime heldUntil, int refund) {}

    private final JdbcClient db;
    private final App.Settings settings;
    private final Clock clock;
    BookingService(JdbcClient db, App.Settings settings, Clock clock) { this.db = db; this.settings = settings; this.clock = clock; }

    @Transactional
    public Booking hold(long userId, long tripId, Collection<String> wanted) {
        var seats = new TreeSet<>(wanted);                                   // no doubles, always the same order
        if (seats.isEmpty() || seats.size() > settings.maxSeats()) throw new Problems.Refused("Choose 1 to " + settings.maxSeats() + " seats");

        int price = db.sql("SELECT price FROM trip WHERE id = :id AND departs_at > :now")
            .param("id", tripId).param("now", now()).query(Integer.class).optional()
            .orElseThrow(() -> new Problems.NotFound("Trip " + tripId));

        var id = UUID.randomUUID();
        db.sql("""
                INSERT INTO booking (id, user_id, trip_id, seats, taka, state, held_until)
                VALUES (:id, :user, :trip, :seats, :taka, 'HELD', :until)
                """)
            .param("id", id).param("user", userId).param("trip", tripId).param("seats", String.join(", ", seats))
            .param("taka", price * seats.size()).param("until", now().plus(settings.hold())).update();

        for (String seat : seats) {
            int won = db.sql("UPDATE seat SET booking_id = :id WHERE trip_id = :trip AND number = :seat AND booking_id IS NULL")
                .param("id", id).param("trip", tripId).param("seat", seat).update();
            if (won != 1) throw new Problems.Refused("Seat " + seat + " is gone");      // rolls everything back
        }
        return find(userId, id);
    }

    @Transactional(readOnly = true)
    public Booking find(long userId, UUID id) {
        return db.sql("SELECT * FROM booking WHERE id = :id AND user_id = :user")
            .param("id", id).param("user", userId).query(Booking.class).optional()
            .orElseThrow(() -> new Problems.NotFound("Booking"));
    }

    /** The clock job calls this. Seats whose time is over go back to the shop. */
    @Transactional
    public int releaseOld() {
        var old = db.sql("SELECT id FROM booking WHERE state = 'HELD' AND held_until < :now ORDER BY held_until LIMIT 100 FOR UPDATE SKIP LOCKED")
            .param("now", now()).query(UUID.class).list();
        if (old.isEmpty()) return 0;
        db.sql("UPDATE booking SET state = 'EXPIRED' WHERE id IN (:ids)").param("ids", old).update();
        db.sql("UPDATE seat SET booking_id = NULL WHERE booking_id IN (:ids)").param("ids", old).update();
        return old.size();
    }

    @Transactional
    public Booking cancel(long userId, UUID id) {
        var b = lock(userId, id);
        if (!b.state().equals("PAID") && !b.state().equals("HELD")) throw new Problems.Refused("The booking is " + b.state());
        var departs = db.sql("SELECT departs_at FROM trip WHERE id = :id").param("id", b.tripId()).query(OffsetDateTime.class).single();
        int refund = b.state().equals("PAID") ? b.taka() * percent(Duration.between(now(), departs)) / 100 : 0;
        db.sql("UPDATE booking SET state = 'CANCELLED', refund = :refund WHERE id = :id").param("refund", refund).param("id", id).update();
        db.sql("UPDATE seat SET booking_id = NULL WHERE booking_id = :id").param("id", id).update();
        if (refund > 0) Outbox.add(db, "refund", id + ";" + refund);
        return find(userId, id);
    }

    static int percent(Duration left) {
        if (left.compareTo(Duration.ofHours(24)) >= 0) return 90;
        if (left.compareTo(Duration.ofHours(6)) >= 0) return 50;
        return 0;
    }

    /** Reads the booking and keeps others away from it until the end of the transaction. */
    Booking lock(long userId, UUID id) {
        return db.sql("SELECT * FROM booking WHERE id = :id AND user_id = :user FOR UPDATE")
            .param("id", id).param("user", userId).query(Booking.class).optional()
            .orElseThrow(() -> new Problems.NotFound("Booking"));
    }

    OffsetDateTime now() { return OffsetDateTime.now(clock); }
}
