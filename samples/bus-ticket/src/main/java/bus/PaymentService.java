package bus;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.*;
import org.springframework.transaction.annotation.Transactional;

/** The company that takes the money. A real one is called over HTTP. */
interface PaymentGateway { String charge(String key, String phone, int taka); }

@Component
class PretendGateway implements PaymentGateway {
    public String charge(String key, String phone, int taka) {
        if (phone.endsWith("000")) throw new Problems.Refused("The payment company says no");
        return "R-" + Math.abs(key.hashCode() % 100_000);            // the same key gives the same receipt
    }
}

@Service
public class PaymentService {
    public record Paid(String receipt, int taka) {}

    private final JdbcClient db;
    private final BookingService bookings;
    private final PaymentGateway gateway;
    PaymentService(JdbcClient db, BookingService bookings, PaymentGateway gateway) { this.db = db; this.bookings = bookings; this.gateway = gateway; }

    @Transactional
    public Paid pay(long userId, UUID bookingId, String key, String phone) {
        var b = bookings.lock(userId, bookingId);                    // a double click waits here
        var before = db.sql("SELECT receipt, taka FROM payment WHERE key = :key AND booking_id = :id")
            .param("key", key).param("id", bookingId).query(Paid.class).optional();
        if (before.isPresent()) return before.get();                 // the same answer as the first time

        if (!b.state().equals("HELD")) throw new Problems.Refused("The booking is " + b.state());
        if (b.heldUntil().isBefore(bookings.now())) throw new Problems.Refused("Too late, the seats were kept for 5 minutes");

        String receipt = gateway.charge(key, phone, b.taka());
        db.sql("INSERT INTO payment (key, booking_id, taka, receipt) VALUES (:key, :id, :taka, :receipt)")
            .param("key", key).param("id", bookingId).param("taka", b.taka()).param("receipt", receipt).update();
        db.sql("UPDATE booking SET state = 'PAID' WHERE id = :id").param("id", bookingId).update();
        Outbox.add(db, "ticket", bookingId.toString());              // in the same transaction
        return new Paid(receipt, b.taka());
    }
}
