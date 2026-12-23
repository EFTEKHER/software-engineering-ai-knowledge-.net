package bus;

import org.slf4j.*;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Messages are first written into a table, in the same transaction as the booking. A small job sends them. */
@Component
public class Outbox {
    record Row(long id, String kind, String body) {}
    private static final Logger log = LoggerFactory.getLogger(Outbox.class);

    private final JdbcClient db; private final RabbitTemplate rabbit; private final BookingService bookings;
    Outbox(JdbcClient db, RabbitTemplate rabbit, BookingService bookings) { this.db = db; this.rabbit = rabbit; this.bookings = bookings; }

    static void add(JdbcClient db, String kind, String body) {
        db.sql("INSERT INTO outbox (kind, body) VALUES (:kind, :body)").param("kind", kind).param("body", body).update();
    }

    @Scheduled(fixedDelay = 500)
    @Transactional
    public void send() {
        var rows = db.sql("SELECT id, kind, body FROM outbox WHERE sent_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED").query(Row.class).list();
        for (Row r : rows) {
            rabbit.convertAndSend("bus", r.kind(), r.body(), m -> { m.getMessageProperties().setMessageId("" + r.id()); return m; });
            db.sql("UPDATE outbox SET sent_at = now() WHERE id = :id").param("id", r.id()).update();
        }
    }

    @Scheduled(fixedDelay = 5000)
    public void releaseOldSeats() {
        int n = bookings.releaseOld();
        if (n > 0) log.info("{} bookings ran out of time, seats are free again", n);
    }
}

@Component
class Queues {
    @Bean TopicExchange bus() { return new TopicExchange("bus"); }
    @Bean Queue tickets() { return QueueBuilder.durable("tickets").deadLetterExchange("").deadLetterRoutingKey("tickets.dead").build(); }
    @Bean Queue ticketsDead() { return QueueBuilder.durable("tickets.dead").build(); }
    @Bean Binding ticketsBinding(Queue tickets, TopicExchange bus) { return BindingBuilder.bind(tickets).to(bus).with("ticket"); }

    // waits here for the accounting app, which another team builds
    @Bean Queue refunds() { return QueueBuilder.durable("refunds").build(); }
    @Bean Binding refundsBinding(Queue refunds, TopicExchange bus) { return BindingBuilder.bind(refunds).to(bus).with("refund"); }
}
