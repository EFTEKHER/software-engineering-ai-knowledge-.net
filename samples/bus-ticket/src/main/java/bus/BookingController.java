package bus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
class BookingController {
    record Wish(long tripId, @NotEmpty List<@Pattern(regexp = "[A-D]([1-9]|10)") String> seats) {}
    record Money(@Pattern(regexp = "01[3-9]\\d{8}", message = "11 digits") @NotNull String phone) {}
    record Ticket(String code, String text) {}

    private final BookingService bookings; private final PaymentService payments; private final JdbcClient db;
    BookingController(BookingService bookings, PaymentService payments, JdbcClient db) { this.bookings = bookings; this.payments = payments; this.db = db; }

    @PostMapping
    ResponseEntity<BookingService.Booking> hold(@Valid @RequestBody Wish w, @AuthenticationPrincipal Jwt me) {
        var b = bookings.hold(id(me), w.tripId(), w.seats());
        return ResponseEntity.created(URI.create("/api/bookings/" + b.id())).body(b);
    }

    @GetMapping("/{id}") BookingService.Booking one(@PathVariable UUID id, @AuthenticationPrincipal Jwt me) { return bookings.find(id(me), id); }

    @PostMapping("/{id}/pay")
    PaymentService.Paid pay(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @Valid @RequestBody Money m, @AuthenticationPrincipal Jwt me) {
        return payments.pay(id(me), id, key, m.phone());
    }

    @PostMapping("/{id}/cancel") BookingService.Booking cancel(@PathVariable UUID id, @AuthenticationPrincipal Jwt me) { return bookings.cancel(id(me), id); }

    @GetMapping("/{id}/ticket")
    Ticket ticket(@PathVariable UUID id, @AuthenticationPrincipal Jwt me) {
        bookings.find(id(me), id);                                   // is it mine?
        return db.sql("SELECT code, text FROM ticket WHERE booking_id = :id").param("id", id).query(Ticket.class).optional()
            .orElseThrow(() -> new Problems.NotFound("Ticket"));
    }

    private static long id(Jwt me) { return Long.parseLong(me.getSubject()); }
}
