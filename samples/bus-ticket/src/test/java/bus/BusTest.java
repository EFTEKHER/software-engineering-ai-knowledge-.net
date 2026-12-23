package bus;

import static org.junit.jupiter.api.Assertions.*;

import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.*;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.rabbitmq.RabbitMQContainer;

@SpringBootTest(properties = "bus.jwt-key=only-for-the-tests-32-letters-long")
class BusTest {
    /** A clock that the test can turn forward. */
    static class TestClock extends Clock {
        Instant now = Instant.parse("2030-01-09T00:00:00Z");
        public Instant instant() { return now; }
        public ZoneId getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId z) { return this; }
    }

    @TestConfiguration
    static class Real {
        @Bean @ServiceConnection PostgreSQLContainer postgres() { return new PostgreSQLContainer("postgres:17-alpine"); }
        @Bean @ServiceConnection RabbitMQContainer rabbit() { return new RabbitMQContainer("rabbitmq:4-management-alpine"); }
        @Bean @Primary TestClock testClock() { return new TestClock(); }
    }

    @Autowired BookingService bookings;
    @Autowired PaymentService payments;
    @Autowired JdbcClient db;
    @Autowired AdminController admin;
    @Autowired TestClock clock;
    long asha, rohan;

    @BeforeEach
    void clean() {
        clock.now = Instant.parse("2030-01-09T00:00:00Z");
        db.sql("UPDATE seat SET booking_id = NULL").update();
        db.sql("TRUNCATE users, payment, ticket, outbox, booking CASCADE").update();
        db.sql("INSERT INTO trip (id, from_city, to_city, departs_at, price) OVERRIDING SYSTEM VALUE VALUES (99, 'Dhaka', 'Bogura', '2030-01-10 08:00+06', 500) ON CONFLICT DO NOTHING").update();
        db.sql("INSERT INTO seat (trip_id, number) SELECT 99, 'A' || n FROM generate_series(1, 10) n ON CONFLICT DO NOTHING").update();
        asha = user("asha@mail.test");
        rohan = user("rohan@mail.test");
    }
    long user(String email) { return db.sql("INSERT INTO users (email, hash) VALUES (:e, 'x') RETURNING id").param("e", email).query(Long.class).single(); }
    long taken() { return db.sql("SELECT count(*) FROM seat WHERE trip_id = 99 AND booking_id IS NOT NULL").query(Long.class).single(); }

    @Test
    void aHundredPeopleOneSeat() throws Exception {
        var go = new CountDownLatch(1);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var tries = new ArrayList<Future<Boolean>>();
            for (int i = 0; i < 100; i++) {
                long who = i % 2 == 0 ? asha : rohan;
                tries.add(pool.submit(() -> {
                    go.await();
                    try { bookings.hold(who, 99, List.of("A1", "A2")); return true; } catch (Problems.Refused e) { return false; }
                }));
            }
            go.countDown();
            int won = 0;
            for (var t : tries) if (t.get()) won++;
            assertEquals(1, won);
        }
        assertEquals(2, taken());
        assertEquals(1, db.sql("SELECT count(*) FROM booking").query(Long.class).single());
    }

    @Test
    void oneSeatGoneMeansNoSeatTaken() {
        bookings.hold(rohan, 99, List.of("A3"));
        assertThrows(Problems.Refused.class, () -> bookings.hold(asha, 99, List.of("A1", "A2", "A3")));
        assertEquals(1, taken());
    }

    @Test
    void afterFiveMinutesTheSeatIsFree() {
        var b = bookings.hold(asha, 99, List.of("A1"));
        clock.now = clock.now.plusSeconds(301);
        assertThrows(Problems.Refused.class, () -> payments.pay(asha, b.id(), "k1", "01711111111"));
        bookings.releaseOld();
        assertEquals("EXPIRED", bookings.find(asha, b.id()).state());
        assertEquals("HELD", bookings.hold(rohan, 99, List.of("A1")).state());
    }

    @Test
    void tenClicksOnePayment() throws Exception {
        var b = bookings.hold(asha, 99, List.of("A1"));
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var answers = new HashSet<String>();
            var all = new ArrayList<Future<PaymentService.Paid>>();
            for (int i = 0; i < 10; i++) all.add(pool.submit(() -> payments.pay(asha, b.id(), "click", "01711111111")));
            for (var a : all) answers.add(a.get().receipt());
            assertEquals(1, answers.size());
        }
        assertEquals(1, db.sql("SELECT count(*) FROM payment").query(Long.class).single());
        assertEquals(1, db.sql("SELECT count(*) FROM outbox WHERE kind = 'ticket'").query(Long.class).single());
    }

    @Test
    void theTicketArrives() throws Exception {
        var b = bookings.hold(asha, 99, List.of("A1", "A2"));
        payments.pay(asha, b.id(), "k2", "01711111111");
        for (int i = 0; i < 100 && db.sql("SELECT count(*) FROM ticket").query(Long.class).single() == 0; i++) Thread.sleep(100);
        assertEquals("Dhaka to Bogura, 10 Jan 2030, 08:00, seat A1, A2", db.sql("SELECT text FROM ticket").query(String.class).single());
    }

    @Test
    void nobodySeesTheBookingOfAnother() {
        var b = bookings.hold(asha, 99, List.of("A1"));
        assertThrows(Problems.NotFound.class, () -> bookings.find(rohan, b.id()));
        assertThrows(Problems.NotFound.class, () -> bookings.cancel(rohan, b.id()));
    }

    @Test
    void theReportCountsRealMoney() {
        var a = bookings.hold(asha, 99, List.of("A1", "A2"));                       // 1000 taka, stays
        var b = bookings.hold(rohan, 99, List.of("A3"));                            // 500 taka, 90% goes back
        bookings.hold(rohan, 99, List.of("A4"));                                    // never paid
        payments.pay(asha, a.id(), "k4", "01711111111");
        payments.pay(rohan, b.id(), "k5", "01711111111");
        bookings.cancel(rohan, b.id());
        var line = admin.report().getFirst();
        assertEquals("Dhaka - Bogura", line.route());
        assertEquals(2, line.sold());
        assertEquals(1050, line.taka());
    }

    @Test
    void refundDependsOnTheTime() {
        var b = bookings.hold(asha, 99, List.of("A1", "A2"));                       // 1000 taka
        payments.pay(asha, b.id(), "k3", "01711111111");
        clock.now = Instant.parse("2030-01-09T14:00:00Z");                          // 12 hours before
        assertEquals(500, bookings.cancel(asha, b.id()).refund());
        assertEquals(0, taken());
        assertEquals(90, BookingService.percent(Duration.ofHours(24)));
        assertEquals(0, BookingService.percent(Duration.ofHours(5)));
    }
}
