const r = String.raw;
export default {
  basic: [
["The task and the plan · কাজ ও plan","We build a shop for bus tickets, as it could go live: search, choose seats, pay, get a ticket.","আমরা bus ticket-এর দোকান বানাব, live হওয়ার মতো: খোঁজা, সিট বাছা, টাকা দেওয়া, ticket পাওয়া।","Before a house is built, somebody draws it. This lesson is the drawing.","বাড়ি বানানোর আগে কেউ আঁকে। এই পাঠটা সেই আঁকা।",r`What the user does            What must never happen
1 search a trip               see a trip of yesterday
2 choose 1 to 4 seats         two people get the same seat
3 seats are kept 5 minutes    a seat stays blocked for ever
4 pay                         pay twice by a double click
5 get a ticket                paid, but no ticket
6 cancel, money back          cancel the ticket of somebody else

 browser ---> Spring Boot app ---------------> PostgreSQL
              | log + limit   (middleware)       trip, seat, booking,
              | login (JWT)                      payment, outbox, ticket
              | trips, bookings, payments
              |
              +--- outbox job ---> RabbitMQ ---> ticket maker ---> ticket
              +--- clock job: gives back seats after 5 minutes

The files (samples/bus-ticket in the code of this website)
  App, Middleware, SecurityConfig, Problems      the frame
  TripController, UserController                 easy parts
  BookingService, PaymentService                 the heart
  Outbox, TicketMaker, AdminController           the rest
  index.html, BusTest, compose.yaml, rush.py     page, tests, start, load test`,"Starting with the pretty page. Start with the hard question: one seat, two buyers.","সুন্দর পাতা দিয়ে শুরু। কঠিন প্রশ্ন দিয়ে শুরু করুন: এক সিট, দুই ক্রেতা।","What is the most important rule of this app?","এই app-এর সবচেয়ে জরুরি নিয়ম কী?","A seat is never sold twice, whatever happens.","যা-ই হোক, এক সিট কখনো দুইবার বিক্রি হয় না।",{"lang": "text"}],
["Libraries, settings, start · Library, setting, শুরু","One pom.xml with the starters, one application.yml with the settings. Then the app starts.","Starter-সহ এক pom.xml, setting-সহ এক application.yml। তারপর app চালু।","Before cooking you put everything on the table: pots, spices, the recipe.","রান্নার আগে সব টেবিলে রাখেন: হাঁড়ি, মসলা, recipe।",r`<!-- === pom.xml -->   (a part)
<dependencies>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-webmvc</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-validation</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-jdbc</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-flyway</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security-oauth2-resource-server</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-rabbitmq</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-actuator</artifactId></dependency>
  <dependency><groupId>org.flywaydb</groupId><artifactId>flyway-database-postgresql</artifactId><scope>runtime</scope></dependency>
  <dependency><groupId>org.postgresql</groupId><artifactId>postgresql</artifactId><scope>runtime</scope></dependency>

  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-webmvc-test</artifactId><scope>test</scope></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-testcontainers</artifactId><scope>test</scope></dependency>
  <dependency><groupId>org.testcontainers</groupId><artifactId>testcontainers-postgresql</artifactId><scope>test</scope></dependency>
  <dependency><groupId>org.testcontainers</groupId><artifactId>testcontainers-rabbitmq</artifactId><scope>test</scope></dependency>
</dependencies>
# === src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/bus
    username: postgres
    password: ${"$"}{DB_PASSWORD:pass}
  rabbitmq.host: localhost
  threads.virtual.enabled: true
server.shutdown: graceful
management.endpoint.health.probes.enabled: true

bus:
  jwt-key: ${"$"}{JWT_KEY}              # 32 letters or more, never in Git
  hold: 5m                         # so long is a seat kept for you
  max-seats: 4
  limit-per-minute: 60
// === src/main/java/bus/App.java
package bus;

import java.time.Clock;
import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean Clock clock() { return Clock.systemUTC(); }      // one clock for all, a test can turn it

    @ConfigurationProperties("bus")
    public record Settings(String jwtKey, Duration hold, int maxSeats, int limitPerMinute) {}
}`,"Adding libraries because they might be useful one day. Each one must be updated for years.","কোনোদিন লাগতে পারে ভেবে library যোগ। প্রতিটা বছরের পর বছর update করতে হয়।","Why is there no value for the JWT key in the file?","File-এ JWT key-র মান নেই কেন?","So the app does not start without a real one. A forgotten default is an open door.","যাতে আসল key ছাড়া app চালুই না হয়। ভুলে যাওয়া default মানে খোলা দরজা।",{"lang": "java", "note": ["Start: docker run -p 5432:5432 -e POSTGRES_PASSWORD=pass -e POSTGRES_DB=bus postgres:17-alpine, docker run -p 5672:5672 rabbitmq:4-management-alpine, then JWT_KEY=... mvn spring-boot:run", "চালু: docker run -p 5432:5432 -e POSTGRES_PASSWORD=pass -e POSTGRES_DB=bus postgres:17-alpine, docker run -p 5672:5672 rabbitmq:4-management-alpine, তারপর JWT_KEY=... mvn spring-boot:run"], "check": "from java_lab import *\nbus(\"curl -s localhost:8080/actuator/health\", \"curl -s -o /dev/null -w '%{http_code}' localhost:8080/\", \"docker exec pg psql -U postgres -d bus -c '\\\\dt' #! docker exec pg psql -U postgres -d bus -Atc \\\"select tablename from pg_tables where schemaname='public' order by 1\\\" | tr '\\\\n' ' '\")"}],
["The tables: rules that nobody can break · Table: যে নিয়ম কেউ ভাঙতে পারে না","The database is the last guard. Keys and checks hold even if the Java code has a mistake.","Database শেষ পাহারাদার। Java code-এ ভুল থাকলেও key আর check টিকে থাকে।","A lock on the door is better than a sign 'please do not enter'.","'ঢুকবেন না' লেখার চেয়ে দরজায় তালা ভালো।",r`-- === src/main/resources/db/migration/V1__tables.sql
CREATE TABLE users (
    id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    hash  TEXT NOT NULL,
    role  TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN'))
);

CREATE TABLE trip (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    from_city  TEXT NOT NULL,
    to_city    TEXT NOT NULL,
    departs_at TIMESTAMPTZ NOT NULL,
    price      INT NOT NULL CHECK (price > 0)
);
CREATE INDEX ix_trip_search ON trip(from_city, to_city, departs_at);

CREATE TABLE booking (
    id         UUID PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users(id),
    trip_id    BIGINT NOT NULL REFERENCES trip(id),
    seats      TEXT NOT NULL,                  -- 'A1, A2', only to show; the truth is in seat
    taka       INT NOT NULL,
    state      TEXT NOT NULL CHECK (state IN ('HELD', 'PAID', 'EXPIRED', 'CANCELLED')),
    held_until TIMESTAMPTZ NOT NULL,
    refund     INT NOT NULL DEFAULT 0
);
CREATE INDEX ix_booking_held ON booking(held_until) WHERE state = 'HELD';

-- one row for each seat of each trip: this row is what people fight for
CREATE TABLE seat (
    trip_id    BIGINT NOT NULL REFERENCES trip(id),
    number     TEXT NOT NULL,
    booking_id UUID REFERENCES booking(id),
    PRIMARY KEY (trip_id, number)
);

CREATE TABLE payment (
    booking_id UUID PRIMARY KEY REFERENCES booking(id),      -- at most one payment for each booking
    key        TEXT NOT NULL,                                -- the idempotency key of the app
    taka       INT NOT NULL,
    receipt    TEXT NOT NULL
);

CREATE TABLE outbox (
    id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind    TEXT NOT NULL,
    body    TEXT NOT NULL,
    sent_at TIMESTAMPTZ
);
CREATE INDEX ix_outbox_open ON outbox(id) WHERE sent_at IS NULL;

CREATE TABLE ticket (
    booking_id UUID PRIMARY KEY REFERENCES booking(id),
    code       TEXT NOT NULL,
    text       TEXT NOT NULL
);
-- === src/main/resources/db/migration/V2__first_trips.sql
INSERT INTO trip (from_city, to_city, departs_at, price) VALUES
    ('Dhaka', 'Sylhet',     '2030-01-10 08:00+06', 700),
    ('Dhaka', 'Sylhet',     '2030-01-10 22:30+06', 900),
    ('Dhaka', 'Chattogram', '2030-01-10 09:00+06', 800);

INSERT INTO seat (trip_id, number)
SELECT t.id, letter || no
FROM trip t, unnest(ARRAY['A','B','C','D']) letter, generate_series(1, 10) no;`,"Storing the seats only as text in the booking. Then the database cannot see that A1 is there twice.","সিট শুধু booking-এ text হিসেবে রাখা। তখন database দেখতে পায় না A1 দুইবার আছে।","Why does seat have its own table, with a row also for free seats?","seat-এর আলাদা table কেন, খালি সিটেরও row কেন?","So there is exactly one row to fight for. Only one can win it.","যাতে লড়াইয়ের জন্য ঠিক একটা row থাকে। একজনই জিততে পারে।",{"lang": "java", "check": "from java_lab import *\nbus(\"select ... from trip #! docker exec pg psql -U postgres -d bus -c \\\"select t.id, from_city, to_city, price, count(*) as seats from trip t join seat s on s.trip_id = t.id group by t.id order by t.id\\\" | grep -v row\", \"a seat twice? #! docker exec pg psql -U postgres -d bus -c \\\"insert into seat values (1, 'A1')\\\" 2>&1 | head -2\", \"a price of 0? #! docker exec pg psql -U postgres -d bus -c \\\"insert into trip (from_city, to_city, departs_at, price) values ('A', 'B', now(), 0)\\\" 2>&1 | head -1\", \"a booking in the state 'PAYED'? #! docker exec pg psql -U postgres -d bus -c \\\"insert into booking (id, user_id, trip_id, seats, taka, state, held_until) values (gen_random_uuid(), 1, 1, 'A1', 1, 'PAYED', now())\\\" 2>&1 | head -1\")"}],
["Search trips and see seats · Trip খোঁজা, সিট দেখা","Two simple GETs: which buses go on this day, and which seats are free?","দুইটা সহজ GET: এই দিনে কোন bus যায়, আর কোন সিট খালি?","The board in the bus station, and the seat plan at the counter.","Bus station-এর board, আর কাউন্টারে সিটের plan।",r`// === src/main/java/bus/TripController.java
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
}`,"Believing the seat plan. It is a photo of the past second; another one may be quicker.","সিটের plan বিশ্বাস করা। এটা এক সেকেন্ড আগের ছবি; অন্য কেউ দ্রুত হতে পারে।","Why is the day turned into two points in time?","দিনটাকে দুই সময়-বিন্দু করি কেন?","The index can use a range. And 'the day' begins in Dhaka six hours before London.","Index সীমা ব্যবহার করতে পারে। আর 'দিন' London-এর ছয় ঘণ্টা আগে Dhaka-য় শুরু হয়।",{"lang": "java", "check": "from java_lab import *\nbus(\"curl -s 'localhost:8080/api/trips?from=Dhaka&to=Sylhet&day=2030-01-10'\", \"curl -s localhost:8080/api/trips/1/seats | head -c 150\", \"curl -s localhost:8080/api/trips/77/seats\", \"curl -s 'localhost:8080/api/trips?from=Dhaka&to=Sylhet&day=tomorrow' | cut -c1-120\")"}],
  ],
  mid: [
["Register and login · Register ও login","The password becomes a hash. After the login the user gets a token for one hour with his number and role.","Password hash হয়। Login-এর পরে user এক ঘণ্টার token পায়, তার number আর role-সহ।","The cloakroom: you hand in your coat once and get a numbered tag. From then on the tag is enough.","জামা রাখার ঘর: একবার coat দেন, number-ওয়ালা token পান। এরপর token-ই যথেষ্ট।",r`// === src/main/java/bus/UserController.java
package bus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class UserController {
    record Form(@Email @NotBlank String email, @Size(min = 8, max = 72, message = "8 letters or more") String password) {}
    record User(long id, String hash, String role) {}
    record Token(String token) {}

    private final JdbcClient db;
    private final PasswordEncoder passwords;
    private final JwtEncoder tokens;
    private final Clock clock;
    private final String dummy;                     // so an unknown email takes just as long

    UserController(JdbcClient db, PasswordEncoder passwords, JwtEncoder tokens, Clock clock) {
        this.db = db; this.passwords = passwords; this.tokens = tokens; this.clock = clock;
        this.dummy = passwords.encode("nobody");
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Form f) {
        try {
            db.sql("INSERT INTO users (email, hash) VALUES (lower(:email), :hash)")
                .param("email", f.email()).param("hash", passwords.encode(f.password())).update();
        } catch (DuplicateKeyException e) {
            throw new Problems.Refused("This email is taken");
        }
    }

    @PostMapping("/login")
    ResponseEntity<?> login(@RequestBody Form f) {
        var user = db.sql("SELECT id, hash, role FROM users WHERE email = lower(:email)")
            .param("email", f.email()).query(User.class).optional();
        boolean right = passwords.matches(f.password(), user.map(User::hash).orElse(dummy));
        if (!right || user.isEmpty())
            return ResponseEntity.status(401).body(ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "Email or password is wrong"));

        var now = clock.instant();
        var claims = JwtClaimsSet.builder().subject("" + user.get().id()).claim("scope", List.of(user.get().role()))
            .issuedAt(now).expiresAt(now.plus(Duration.ofHours(1))).build();
        return ResponseEntity.ok(new Token(tokens.encode(
            JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue()));
    }
}
// === src/main/java/bus/SecurityConfig.java
package bus;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class SecurityConfig {
    private final SecretKey key;

    SecurityConfig(App.Settings settings) {
        if (settings.jwtKey().length() < 32) throw new IllegalStateException("JWT_KEY needs 32 letters or more");
        key = new SecretKeySpec(settings.jwtKey().getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    @Bean
    SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers("/", "/index.html", "/actuator/health/**").permitAll()
                .requestMatchers("/api/register", "/api/login").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/trips/**").permitAll()
                .requestMatchers("/api/admin/**").hasAuthority("SCOPE_ADMIN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    @Bean PasswordEncoder passwords() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
    @Bean JwtEncoder encoder() { return new NimbusJwtEncoder(new ImmutableSecret<>(key)); }
    @Bean JwtDecoder decoder() { return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build(); }
}`,"Taking the user id from the request body. Anyone could then book as somebody else. Take it from the token.","User id request-এর body থেকে নেওয়া। তখন যে কেউ অন্যের নামে book করে। Token থেকে নিন।","Why does an unknown email also cost time?","অচেনা email-এও সময় লাগাই কেন?","Otherwise the quick answer tells an attacker that this email does not exist.","না হলে দ্রুত উত্তর আক্রমণকারীকে বলে দেয় এই email নেই।",{"lang": "java", "check": "from java_lab import *\nbus(\"curl -s -w '%{http_code}' localhost:8080/api/register -H \\\"$J\\\" -d '{\\\"email\\\":\\\"mina@mail.test\\\",\\\"password\\\":\\\"green-tea\\\"}'\", \"curl -s localhost:8080/api/register -H \\\"$J\\\" -d '{\\\"email\\\":\\\"MINA@mail.test\\\",\\\"password\\\":\\\"green-tea\\\"}'\", \"curl -s localhost:8080/api/register -H \\\"$J\\\" -d '{\\\"email\\\":\\\"mina\\\",\\\"password\\\":\\\"abc\\\"}'\", \"curl -s localhost:8080/api/login -H \\\"$J\\\" -d '{\\\"email\\\":\\\"mina@mail.test\\\",\\\"password\\\":\\\"green-tea\\\"}' | cut -c1-40\", \"curl -s localhost:8080/api/login -H \\\"$J\\\" -d '{\\\"email\\\":\\\"mina@mail.test\\\",\\\"password\\\":\\\"wrong-one\\\"}'\", \"what is stored? #! docker exec pg psql -U postgres -d bus -Atc \\\"select email, left(hash, 20) || '...', role from users where email like 'mina%'\\\"\")"}],
["Keep seats: the heart · সিট ধরে রাখা: মূল অংশ","In one transaction we write the booking and take each seat with an UPDATE that only succeeds if it is free.","এক transaction-এ booking লিখি আর প্রতি সিট এমন UPDATE দিয়ে নিই যা খালি থাকলেই সফল হয়।","Musical chairs: who sits first has the chair. Nobody needs to discuss.","চেয়ার খেলা: যে আগে বসে চেয়ার তার। আলোচনা লাগে না।",r`// === src/main/java/bus/BookingService.java   (a part)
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
// === src/main/java/bus/BookingController.java   (a part)
record Wish(long tripId, @NotEmpty List<@Pattern(regexp = "[A-D]([1-9]|10)") String> seats) {}
record Money(@Pattern(regexp = "01[3-9]\\d{8}", message = "11 digits") @NotNull String phone) {}
record Ticket(String code, String text) {}

private final BookingService bookings; private final PaymentService payments; private final JdbcClient db;
BookingController(BookingService bookings, PaymentService payments, JdbcClient db) { this.bookings = bookings; this.payments = payments; this.db = db; }

@PostMapping
ResponseEntity<BookingService.Booking> hold(@Valid @RequestBody Wish w, @AuthenticationPrincipal Jwt me) {
    var b = bookings.hold(id(me), w.tripId(), w.seats());
    return ResponseEntity.created(URI.create("/api/bookings/" + b.id())).body(b);`,"SELECT 'is it free?' and then UPDATE. Between the two another one is quicker.","SELECT 'খালি?' তারপর UPDATE। মাঝে অন্য কেউ দ্রুত হয়।","You want three seats, and one is gone. What happens to the other two?","তিন সিট চান, একটা নেই। বাকি দুইটার কী হয়?","They become free again at once, because everything is rolled back.","সাথে সাথে আবার খালি, কারণ সব rollback হয়।",{"lang": "java", "check": "from java_lab import *\nbus(\"curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"A2\\\",\\\"A1\\\"]}' #! curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"A2\\\",\\\"A1\\\"]}' | sed -E 's/\\\"heldUntil\\\":\\\"[^\\\"]*\\\"/\\\"heldUntil\\\":\\\"<in 5 minutes>\\\"/'\", \"curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $BOSS\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"A3\\\",\\\"A2\\\"]}'\", \"is A3 still free? #! curl -s localhost:8080/api/trips/1/seats | grep -o '{\\\"number\\\":\\\"A[1-3]\\\",[^}]*}'\", \"curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"Z9\\\"]}'\", \"curl -s -o /dev/null -w '%{http_code}' localhost:8080/api/bookings -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"B1\\\"]}'\")"}],
["Pay exactly once · ঠিক একবার payment","The app sends the same key with each try. A known key gets the old answer; the money is taken only once.","App প্রতি চেষ্টায় একই key পাঠায়। চেনা key পুরোনো উত্তর পায়; টাকা একবারই কাটে।","You ask the waiter twice 'did I pay?'. He looks at the receipt and does not take money again.","Waiter-কে দুইবার জিজ্ঞেস করেন 'টাকা দিয়েছি?' সে receipt দেখে, আবার টাকা নেয় না।",r`// === src/main/java/bus/PaymentService.java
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
// === src/main/java/bus/BookingService.java   (a part)
/** Reads the booking and keeps others away from it until the end of the transaction. */
Booking lock(long userId, UUID id) {
    return db.sql("SELECT * FROM booking WHERE id = :id AND user_id = :user FOR UPDATE")
        .param("id", id).param("user", userId).query(Booking.class).optional()
        .orElseThrow(() -> new Problems.NotFound("Booking"));`,"A new key for each click. Then every click is a new payment.","প্রতি click-এ নতুন key। তখন প্রতি click নতুন payment।","The gateway took the money, and then our server crashed. What now?","Gateway টাকা নিল, তারপর আমাদের server crash। এখন?","The app tries again with the same key. The gateway knows it and gives the same receipt.","App একই key দিয়ে আবার চেষ্টা করে। Gateway চেনে, একই receipt দেয়।",{"lang": "java", "note": ["Phones ending in 000 are refused by our pretend payment company, so you can test the bad case too.", "000 দিয়ে শেষ phone আমাদের নকল payment company ফেরায়, যাতে খারাপ অবস্থাও test করা যায়।"], "check": "from java_lab import *\nbus(\"B=$(curl -s .../api/bookings ... '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"C1\\\",\\\"C2\\\"]}' | jq -r .id) #! curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"C1\\\",\\\"C2\\\"]}' | grep -oE '[0-9a-f-]{36}' > /tmp/b; echo booking made\", \"curl -s .../bookings/$B/pay -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111000\\\"}' #! curl -s localhost:8080/api/bookings/$(cat /tmp/b)/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111000\\\"}'\", \"curl -s .../bookings/$B/pay -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}'    # 5 times at once #! for i in 1 2 3 4 5; do curl -s localhost:8080/api/bookings/$(cat /tmp/b)/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}' -w '\\\\n' & done; wait\", \"select count(*), sum(taka) from payment; #! docker exec pg psql -U postgres -d bus -Atc 'select count(*), sum(taka) from payment'\", \"the boss tries to pay Asha's booking #! curl -s localhost:8080/api/bookings/$(cat /tmp/b)/pay -H \\\"Authorization: Bearer $BOSS\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-2' -d '{\\\"phone\\\":\\\"01711111111\\\"}'\")"}],
["Errors and middleware · Error ও middleware","One class makes all error answers. Two filters stand before everything: one writes the log, one slows down robots.","এক class সব error-এর উত্তর বানায়। সবার আগে দুই filter: একটা log লেখে, একটা robot-কে থামায়।","Reception and a doorman. The shops inside need not think about either.","Reception আর দারোয়ান। ভেতরের দোকানগুলোর এ নিয়ে ভাবতে হয় না।",r`// === src/main/java/bus/Problems.java
package bus;

import java.util.TreeMap;
import org.slf4j.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Problems extends ResponseEntityExceptionHandler {
    static class NotFound extends RuntimeException { NotFound(String what) { super(what + " was not found"); } }
    static class Refused extends RuntimeException { Refused(String why) { super(why); } }

    private static final Logger log = LoggerFactory.getLogger(Problems.class);

    @ExceptionHandler ProblemDetail missing(NotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
    @ExceptionHandler ProblemDetail refused(Refused e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }

    @ExceptionHandler ProblemDetail unknown(Exception e) {
        log.error("Unknown error", e);                      // the request id stands in the log line
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong. Tell us the number " + MDC.get("id"));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e, HttpHeaders h, HttpStatusCode s, WebRequest r) {
        var p = ProblemDetail.forStatusAndDetail(s, "Please correct the form");
        var fields = new TreeMap<String, String>();
        e.getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        p.setProperty("fields", fields);
        return ResponseEntity.status(s).body(p);
    }
}
// === src/main/java/bus/Middleware.java
package bus;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Every request gets a number, and a line in the log. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class RequestLog extends OncePerRequestFilter {
    private static final Logger log = LoggerFactory.getLogger(RequestLog.class);

    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        String id = UUID.randomUUID().toString().substring(0, 8);
        MDC.put("id", id);
        a.setHeader("X-Request-Id", id);
        long start = System.nanoTime();
        try {
            chain.doFilter(q, a);
        } finally {
            log.info("{} {} {} -> {} in {} ms", id, q.getMethod(), q.getRequestURI(), a.getStatus(), (System.nanoTime() - start) / 1_000_000);
            MDC.clear();
        }
    }
}

/** Nobody may send more than 60 changes a minute. So a robot cannot hold all seats. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
class Limit extends OncePerRequestFilter {
    private record Window(long minute, AtomicInteger calls) {}
    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final App.Settings settings;
    private final Clock clock;
    Limit(App.Settings settings, Clock clock) { this.settings = settings; this.clock = clock; }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest q) { return q.getMethod().equals("GET"); }

    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        long minute = clock.instant().getEpochSecond() / 60;
        String who = Objects.requireNonNullElse(q.getHeader("Authorization"), q.getRemoteAddr());
        var w = windows.compute(who, (_, old) -> old == null || old.minute() != minute ? new Window(minute, new AtomicInteger()) : old);
        if (w.calls().incrementAndGet() > settings.limitPerMinute()) {
            a.setStatus(429);
            a.setHeader("Retry-After", "60");
            return;
        }
        if (windows.size() > 10_000) windows.values().removeIf(x -> x.minute() != minute);
        chain.doFilter(q, a);
    }
}`,"Limiting GET as well. A page with 40 pictures would block itself.","GET-ও সীমায় আনা। 40 ছবির পাতা নিজেকেই আটকাত।","Why does the limit stand before the login check?","সীমা login যাচাইয়ের আগে কেন?","So nobody can try a thousand passwords a minute.","যাতে কেউ মিনিটে হাজার password চেষ্টা করতে না পারে।",{"lang": "java", "note": ["Some of the 60 allowed calls were used up at the start of the lesson, by registering two users.", "60টা অনুমতির কয়েকটা পাঠের শুরুতে দুই user register করতেই খরচ হয়েছে।"], "check": "from java_lab import *\nbus(\"curl -s -i localhost:8080/api/trips/77/seats | grep -iE 'HTTP|x-request-id' #! curl -s -i localhost:8080/api/trips/77/seats | grep -iE 'HTTP|x-request-id'\", \"for i in $(seq 70); do curl ... /api/login -d '{wrong password}'; done | sort | uniq -c #! for i in $(seq 70); do curl -s -o /dev/null -w '%{http_code}\\\\n' localhost:8080/api/login -H \\\"$J\\\" -d '{\\\"email\\\":\\\"asha@mail.test\\\",\\\"password\\\":\\\"guess'$i'-long\\\"}'; done | sort | uniq -c\", \"curl -s localhost:8080/api/bookings/abc -H \\\"Authorization: Bearer $ASHA\\\" | cut -c1-110\")"}],
  ],
  adv: [
["Time is over: give seats back · সময় শেষ: সিট ফেরত","A small job runs every 5 seconds. It finds bookings whose 5 minutes are over and frees their seats.","ছোট job প্রতি 5 সেকেন্ডে চলে। 5 মিনিট পার হওয়া booking খুঁজে সিট খালি করে।","The library keeps a book for you until evening. Then it goes back to the shelf.","Library সন্ধ্যা পর্যন্ত আপনার বই রাখে। তারপর তাকে ফেরে।",r`// === src/main/java/bus/BookingService.java   (a part)
/** The clock job calls this. Seats whose time is over go back to the shop. */
@Transactional
public int releaseOld() {
    var old = db.sql("SELECT id FROM booking WHERE state = 'HELD' AND held_until < :now ORDER BY held_until LIMIT 100 FOR UPDATE SKIP LOCKED")
        .param("now", now()).query(UUID.class).list();
    if (old.isEmpty()) return 0;
    db.sql("UPDATE booking SET state = 'EXPIRED' WHERE id IN (:ids)").param("ids", old).update();
    db.sql("UPDATE seat SET booking_id = NULL WHERE booking_id IN (:ids)").param("ids", old).update();
    return old.size();
// === src/main/java/bus/Outbox.java   (a part)
@Scheduled(fixedDelay = 5000)
public void releaseOldSeats() {
    int n = bookings.releaseOld();
    if (n > 0) log.info("{} bookings ran out of time, seats are free again", n);
// === src/main/java/bus/PaymentService.java   (a part)
if (!b.state().equals("HELD")) throw new Problems.Refused("The booking is " + b.state());
if (b.heldUntil().isBefore(bookings.now())) throw new Problems.Refused("Too late, the seats were kept for 5 minutes");`,"A timer in memory for each booking. After a restart all timers are gone, and the seats stay blocked for ever.","প্রতি booking-এর timer memory-তে। Restart হলে সব timer উধাও, সিট চিরকাল আটকে থাকে।","Two servers run this job at the same moment. Is that a problem?","দুই server একসাথে এই job চালায়। সমস্যা?","No. SKIP LOCKED: each takes only rows that the other does not hold.","না। SKIP LOCKED: একজন শুধু সেই row নেয় যা অন্যজন ধরে নেই।",{"lang": "java", "check": "from java_lab import *\nbus(\"Asha keeps D1 #! curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"D1\\\"]}' | grep -oE '[0-9a-f-]{36}' > /tmp/b; echo HELD\", \"update booking set held_until = now() - interval '1 second';   -- we turn the clock #! docker exec pg psql -U postgres -d bus -Atc \\\"update booking set held_until = now() - interval '1 second'\\\"\", \"curl .../bookings/$B/pay #! curl -s localhost:8080/api/bookings/$(cat /tmp/b)/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}'\", \"sleep 6\", \"curl .../bookings/$B #! curl -s localhost:8080/api/bookings/$(cat /tmp/b) -H \\\"Authorization: Bearer $ASHA\\\" | grep -o '\\\"state\\\":\\\"[A-Z]*\\\"'\", \"the boss takes D1 #! curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $BOSS\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":1,\\\"seats\\\":[\\\"D1\\\"]}' | grep -o '\\\"state\\\":\\\"[A-Z]*\\\"'\", log=\"ran out of time\")"}],
["The ticket: outbox and queue · Ticket: outbox ও queue","Paying writes a note into the outbox table. A job sends it to RabbitMQ, and the ticket maker makes the ticket.","Payment outbox table-এ একটা নোট লেখে। Job সেটা RabbitMQ-তে পাঠায়, ticket maker ticket বানায়।","The cook puts the order slip on the hook. If the waiter is busy, the slip still hangs there.","রাঁধুনি slip হুকে ঝোলায়। Waiter ব্যস্ত থাকলেও slip ঝুলে থাকে।",r`// === src/main/java/bus/Outbox.java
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
// === src/main/java/bus/TicketMaker.java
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
}`,"Sending to the queue directly inside the payment. If the save fails afterwards, a ticket without payment exists.","Payment-এর ভেতরেই সরাসরি queue-তে পাঠানো। পরে save ব্যর্থ হলে টাকা ছাড়া ticket থাকে।","RabbitMQ is off for ten minutes. Can people still buy?","RabbitMQ দশ মিনিট বন্ধ। মানুষ কিনতে পারে?","Yes. The notes wait in the table and are sent later.","হ্যাঁ। নোট table-এ অপেক্ষা করে, পরে যায়।",{"lang": "java", "check": "from java_lab import *\nbus(\"the queue is off: docker stop rabbit #! docker pause rq > /dev/null; echo off\", \"Asha keeps B5, B6 and pays #! B=$(curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":2,\\\"seats\\\":[\\\"B5\\\",\\\"B6\\\"]}' | grep -oE '[0-9a-f-]{36}'); echo $B > /tmp/b; curl -s localhost:8080/api/bookings/$B/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}'\", \"curl .../bookings/$B/ticket #! sleep 1; curl -s localhost:8080/api/bookings/$(cat /tmp/b)/ticket -H \\\"Authorization: Bearer $ASHA\\\"\", \"the queue is back #! docker unpause rq > /dev/null; sleep 8; echo on\", \"curl .../bookings/$B/ticket #! for i in $(seq 40); do T=$(curl -s localhost:8080/api/bookings/$(cat /tmp/b)/ticket -H \\\"Authorization: Bearer $ASHA\\\"); case \\\"$T\\\" in *code*) break;; esac; sleep 0.5; done; echo \\\"$T\\\" | sed -E 's/\\\"code\\\":\\\"[^\\\"]*\\\"/\\\"code\\\":\\\"<8 letters>\\\"/'\", \"the same message once more #! docker exec rq rabbitmqadmin publish message -e bus -k ticket -m $(cat /tmp/b) | grep -o 'published.*'; sleep 1; docker exec pg psql -U postgres -d bus -Atc \\\"select count(*) || ' ticket' from ticket\\\"\")"}],
["Cancel and refund · বাতিল ও ফেরত","The earlier you cancel, the more you get back. The rule is a tiny method of its own, easy to test.","যত আগে বাতিল, তত বেশি ফেরত। নিয়মটা নিজের ছোট method, test করা সহজ।","A wedding hall: a month before you lose little, on the evening before everything.","বিয়ের hall: এক মাস আগে অল্প ক্ষতি, আগের সন্ধ্যায় সব।",r`// === src/main/java/bus/BookingService.java   (a part)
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

OffsetDateTime now() { return OffsetDateTime.now(clock); }`,"Deleting the booking. Later nobody knows where the money went. Change the state.","Booking মুছে ফেলা। পরে কেউ জানে না টাকা কোথায় গেল। State বদলান।","Asha cancels twice, very quickly. How often is money paid back?","Asha খুব দ্রুত দুইবার বাতিল করে। টাকা কয়বার ফেরে?","Once. The second one waits for the lock and then sees CANCELLED.","একবার। দ্বিতীয়টা lock-এর অপেক্ষা করে, তারপর CANCELLED দেখে।",{"lang": "java", "check": "from java_lab import *\nbus(\"Asha buys C7 #! B=$(curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":2,\\\"seats\\\":[\\\"C7\\\"]}' | grep -oE '[0-9a-f-]{36}'); echo $B > /tmp/b; curl -s localhost:8080/api/bookings/$B/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}'\", \"the boss wants to cancel it #! curl -s -X POST localhost:8080/api/bookings/$(cat /tmp/b)/cancel -H \\\"Authorization: Bearer $BOSS\\\"\", \"Asha cancels, 3 clicks at once #! for i in 1 2 3; do curl -s -X POST localhost:8080/api/bookings/$(cat /tmp/b)/cancel -H \\\"Authorization: Bearer $ASHA\\\" -w '\\\\n' & done | grep -oE '\\\"state\\\":\\\"[A-Z]*\\\"|\\\"refund\\\":[0-9]+|\\\"detail\\\":\\\"[^\\\"]*\\\"' | sort | uniq -c; wait\", \"select kind, right(body, 4) from outbox; #! docker exec pg psql -U postgres -d bus -Atc \\\"select kind, right(body, 4) from outbox order by id\\\"\")"}],
["For the owner: new trips and a report · মালিকের জন্য: নতুন trip ও report","Only an admin may add trips and see the money. One SQL query gives the entire report.","শুধু admin trip যোগ করে আর টাকা দেখে। এক SQL query-তে পুরো report।","The back room of the shop. Customers do not get in, and there the owner counts.","দোকানের পেছনের ঘর। Customer ঢোকে না, মালিক সেখানে গোনে।",r`// === src/main/java/bus/AdminController.java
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
}`,"Loading all bookings into Java and adding them there. The database can do that a hundred times quicker.","সব booking Java-তে এনে যোগ করা। Database এটা শতগুণ দ্রুত পারে।","How does somebody become an admin?","কেউ admin হয় কীভাবে?","Only by a hand in the database. There is no page for it, and that is on purpose.","শুধু database-এ হাতে। এর কোনো পাতা নেই, ইচ্ছা করেই।",{"lang": "java", "check": "from java_lab import *\nbus(\"curl -s -o /dev/null -w '%{http_code}' localhost:8080/api/admin/report -H \\\"Authorization: Bearer $ASHA\\\"\", \"curl -s localhost:8080/api/admin/trips -H \\\"Authorization: Bearer $BOSS\\\" -H \\\"$J\\\" -d '{\\\"from\\\":\\\"Dhaka\\\",\\\"to\\\":\\\"Bogura\\\",\\\"departsAt\\\":\\\"2030-02-01T08:00:00+06:00\\\",\\\"price\\\":500,\\\"rows\\\":5}'\", \"curl -s localhost:8080/api/admin/trips -H \\\"Authorization: Bearer $BOSS\\\" -H \\\"$J\\\" -d '{\\\"from\\\":\\\"Dhaka\\\",\\\"to\\\":\\\"\\\",\\\"departsAt\\\":\\\"2020-02-01T08:00:00+06:00\\\",\\\"price\\\":0,\\\"rows\\\":5}'\", \"Asha buys 3 seats to Bogura #! B=$(curl -s localhost:8080/api/bookings -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"tripId\\\":4,\\\"seats\\\":[\\\"A1\\\",\\\"A2\\\",\\\"A3\\\"]}' | grep -oE '[0-9a-f-]{36}'); curl -s localhost:8080/api/bookings/$B/pay -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -H 'Idempotency-Key: k-1' -d '{\\\"phone\\\":\\\"01711111111\\\"}'\", \"curl -s localhost:8080/api/admin/report -H \\\"Authorization: Bearer $BOSS\\\" #! curl -s localhost:8080/api/admin/report -H \\\"Authorization: Bearer $BOSS\\\" | sed 's/},{/},\\\\n {/g'\")"}],
  ],
  job: [
["The page for the customer · Customer-এর পাতা","One HTML file without a framework: log in, choose a trip, tap seats, pay, see the ticket.","Framework ছাড়া এক HTML file: login, trip বাছা, সিটে চাপ, টাকা, ticket।","The shop window. All rules are inside the shop; the window only shows and asks.","দোকানের জানালা। সব নিয়ম দোকানের ভেতরে; জানালা শুধু দেখায় আর জিজ্ঞেস করে।",r`<!-- === src/main/resources/static/index.html -->
<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bus tickets</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 26rem; margin: 1rem auto; padding: 0 1rem; color: #14202b }
  input, button { font: inherit; padding: .5rem .7rem; border: 1px solid #9fb0bb; border-radius: 8px; background: #fff }
  button { background: #0b6b53; color: #fff; border: 0; cursor: pointer }
  .trip, #ticket { border: 1px solid #cbd6dd; border-radius: 10px; padding: .7rem; margin: .6rem 0 }
  #seats { display: grid; grid-template-columns: repeat(2, 3rem) 1.5rem repeat(2, 3rem); gap: .4rem; margin: .7rem 0 }
  #seats button { background: #e8f3ef; color: #14202b; padding: .45rem 0 }
  #seats button:nth-child(4n+3) { grid-column: 4 }
  #seats [disabled] { background: #d5dbe0; color: #75828c; cursor: not-allowed }
  #seats .mine { background: #0b6b53; color: #fff }
</style>
<h1>Bus tickets</h1>
<form id="login"><input name="email" type="email" placeholder="email" required> <input name="password" type="password" placeholder="password" minlength="8" required>
  <button>Log in or register</button></form>
<div id="trips"></div>
<div id="seats"></div>
<p id="info" role="status"></p>
<div id="pay" hidden><input id="phone" placeholder="01711111111" aria-label="phone"> <button id="payNow">Pay</button></div>
<div id="ticket" hidden></div>

<script>
const $ = (id) => document.getElementById(id);
let token = "", trip = null, chosen = new Set(), booking = null, timer;

async function api(path, body, headers = {}) {
  const r = await fetch("/api" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text(), data = text ? JSON.parse(text) : null;
  if (!r.ok) throw new Error(data?.detail || "Error " + r.status);
  return data;
}
const say = (text) => ($("info").textContent = text);      // textContent: a name can never become HTML

$("login").onsubmit = async (e) => {
  e.preventDefault();
  const form = Object.fromEntries(new FormData(e.target));
  await api("/register", form).catch(() => {});            // already there? then just log in
  try { token = (await api("/login", form)).token; } catch (x) { return say(x.message); }
  $("login").hidden = true;
  showTrips();
};

async function showTrips() {
  const trips = await api("/trips?from=Dhaka&to=Sylhet&day=2030-01-10");
  $("trips").replaceChildren(...trips.map((t) => {
    const b = document.createElement("button"), box = document.createElement("div");
    box.className = "trip";
    b.textContent = "Choose";
    b.onclick = () => { trip = t; chosen.clear(); showSeats(); };
    box.append(${"`"}${"$"}{t.fromCity} to ${"$"}{t.toCity}, ${"$"}{new Date(t.departsAt).toLocaleTimeString("en", { timeStyle: "short", timeZone: "Asia/Dhaka" })}, ${"$"}{t.price} taka, ${"$"}{t.free} free ${"`"}, b);
    return box;
  }));
}

async function showSeats() {
  const seats = await api(${"`"}/trips/${"$"}{trip.id}/seats${"`"});
  const byRow = seats.sort((a, b) => a.number.slice(1) - b.number.slice(1) || a.number.localeCompare(b.number));
  $("seats").replaceChildren(...byRow.map((s) => {
    const b = document.createElement("button");
    b.textContent = s.number;
    b.disabled = !s.free;
    b.className = chosen.has(s.number) ? "mine" : "";
    b.onclick = () => { chosen.delete(s.number) || chosen.add(s.number); b.classList.toggle("mine"); say(${"`"}${"$"}{chosen.size} seats, ${"$"}{chosen.size * trip.price} taka${"`"}); $("hold").hidden = !chosen.size; };
    return b;
  }));
  if (!$("hold")) { const h = document.createElement("button"); h.id = "hold"; h.hidden = true; h.textContent = "Keep these seats"; h.onclick = hold; $("info").after(h); }
}

async function hold() {
  try { booking = await api("/bookings", { tripId: trip.id, seats: [...chosen] }); }
  catch (x) { chosen.clear(); await showSeats(); return say(x.message + ". Please choose again."); }
  $("hold").hidden = true; $("pay").hidden = false;
  booking.key = crypto.randomUUID();                       // one key for this payment, also on a second try
  clearInterval(timer);
  timer = setInterval(() => {
    const left = Math.max(0, Math.round((new Date(booking.heldUntil) - Date.now()) / 1000));
    say(${"`"}${"$"}{booking.seats} are yours for ${"$"}{Math.floor(left / 60)}:${"$"}{String(left % 60).padStart(2, "0")}. To pay: ${"$"}{booking.taka} taka${"`"});
    if (!left) { clearInterval(timer); say("The time is over."); $("pay").hidden = true; showSeats(); }
  }, 1000);
}

$("payNow").onclick = async () => {
  try { await api(${"`"}/bookings/${"$"}{booking.id}/pay${"`"}, { phone: $("phone").value }, { "Idempotency-Key": booking.key }); }
  catch (x) { return say(x.message); }
  clearInterval(timer); $("pay").hidden = true; say("Paid. Your ticket is being made ...");
  for (let i = 0; i < 20; i++) {
    const t = await api(${"`"}/bookings/${"$"}{booking.id}/ticket${"`"}).catch(() => null);
    if (t) { $("ticket").hidden = false; $("ticket").textContent = ${"`"}${"$"}{t.text}. Code: ${"$"}{t.code}${"`"}; chosen.clear(); say("Have a good trip!"); showTrips(); return showSeats(); }
    await new Promise((r) => setTimeout(r, 500));
  }
};
</script>
</html>`,"Trusting the page. 'The button is grey, so nobody can do it.' With curl everybody can.","পাতায় ভরসা। 'Button ধূসর, তাই কেউ পারবে না।' curl দিয়ে সবাই পারে।","Why is the payment key made once and not at each click?","Payment-এর key প্রতি click-এ নয়, একবার কেন বানাই?","So that a second try is the same payment and not a new one.","যাতে দ্বিতীয় চেষ্টা একই payment হয়, নতুন নয়।",{"lang": "html", "note": ["The picture is a photo of the real page after a real purchase in a browser.", "ছবিটা আসল পাতার, browser-এ আসল কেনাকাটার পরে।"], "check": "from java_lab import *\nbus(photo=bus_photo)"}],
["Tests with a real database and queue · আসল database ও queue দিয়ে test","Testcontainers starts PostgreSQL and RabbitMQ in Docker, only for the test, and throws them away afterwards.","Testcontainers শুধু test-এর জন্য Docker-এ PostgreSQL আর RabbitMQ চালায়, পরে ফেলে দেয়।","A flight simulator with real instruments. You practise the storm without a storm.","আসল যন্ত্রের flight simulator। ঝড় ছাড়াই ঝড়ের অনুশীলন।",r`// === src/test/java/bus/BusTest.java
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
}`,"Testing with H2 what will run on PostgreSQL. SKIP LOCKED and constraints behave differently.","PostgreSQL-এ চলবে এমন জিনিস H2-তে test। SKIP LOCKED আর constraint আলাদা আচরণ করে।","How do you test 'after five minutes' without waiting?","অপেক্ষা না করে 'পাঁচ মিনিট পরে' কীভাবে test করবেন?","With your own clock that the test turns forward.","নিজের ঘড়ি দিয়ে, test যেটা এগিয়ে দেয়।",{"lang": "java", "check": "from java_lab import *\nbus_tests()"}],
["Start everything, then a rush of 500 people · সব চালু, তারপর 500 জনের ভিড়","One command starts app, database and queue. Then a small program plays 500 buyers at once.","এক command-এ app, database, queue চালু। তারপর ছোট program একসাথে 500 ক্রেতা সাজে।","A fire drill. Better to learn today that a door is stuck than on the day of the fire.","আগুনের মহড়া। আগুনের দিনের চেয়ে আজ জানা ভালো যে একটা দরজা আটকে।",r`# === rush.py
"""A rush on the ticket shop: 500 people want 2 seats each, and the bus has only 40."""
import collections, concurrent.futures, json, random, sys, time, urllib.error, urllib.request

base = sys.argv[1]
def call(path, body=None, token="", key=""):
    r = urllib.request.Request(base + "/api" + path, None if body is None else json.dumps(body).encode(),
                               {"Content-Type": "application/json", "Idempotency-Key": key} | ({"Authorization": "Bearer " + token} if token else {}))
    try:
        with urllib.request.urlopen(r, timeout=30) as a: return a.status, json.loads(a.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, None

tokens = []
for i in range(20):                                      # 20 accounts, 25 tries each
    who = {"email": f"user{i}@mail.test", "password": "a-long-one"}
    call("/register", who); tokens.append(call("/login", who)[1]["token"])

def person(n):
    token, start = tokens[n % 20], time.perf_counter()
    letter, row = random.choice("AC"), random.randint(1, 10)
    seats = [f"{letter}{row}", f"{chr(ord(letter) + 1)}{row}"]
    status, b = call("/bookings", {"tripId": 1, "seats": seats}, token)
    ms = (time.perf_counter() - start) * 1000
    if status == 201: call(f"/bookings/{b['id']}/pay", {"phone": "01711111111"}, token, key=b["id"])
    return status, ms

start = time.perf_counter()
with concurrent.futures.ThreadPoolExecutor(100) as pool: results = list(pool.map(person, range(500)))
seconds = time.perf_counter() - start
print("answers:", dict(sorted(collections.Counter(s for s, _ in results).items())))
times = sorted(ms for _, ms in results)
print(f"500 people in {seconds:.0f} seconds | the middle one waited {times[250]:.0f} ms, the slowest 5% more than {times[475]:.0f} ms")
seats = call("/trips/1/seats")[1]
print("seats taken:", sum(not s["free"] for s in seats), "of", len(seats), "| pairs sold:", sum(s == 201 for s, _ in results))
# === compose.yaml
services:
  api:
    build: .
    ports: ["8090:8080"]
    environment:
      JWT_KEY: ${"$"}{JWT_KEY:?set JWT_KEY, 32 letters or more}
      DB_PASSWORD: ${"$"}{DB_PASSWORD:-pass}
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/bus
      SPRING_RABBITMQ_HOST: queue
    depends_on:
      db: { condition: service_healthy }
      queue: { condition: service_healthy }
    mem_limit: 768m
    restart: unless-stopped
  db:
    image: postgres:17-alpine
    environment: { POSTGRES_DB: bus, POSTGRES_PASSWORD: "${"$"}{DB_PASSWORD:-pass}" }
    volumes: ["data:/var/lib/postgresql/data"]
    healthcheck: { test: ["CMD", "pg_isready", "-U", "postgres", "-d", "bus"], interval: 2s, retries: 30 }
  queue:
    image: rabbitmq:4-management-alpine
    healthcheck: { test: ["CMD", "rabbitmq-diagnostics", "-q", "check_port_connectivity"], interval: 5s, retries: 30 }
volumes:
  data:
# === Dockerfile
FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src src
RUN mvn -q -B -DskipTests package
RUN java -Djarmode=tools -jar target/app.jar extract --layers --destination /out

FROM eclipse-temurin:25-jdk
WORKDIR /app
RUN useradd --system bus
COPY --from=build /out/dependencies/ ./
COPY --from=build /out/spring-boot-loader/ ./
COPY --from=build /out/snapshot-dependencies/ ./
COPY --from=build /out/application/ ./
USER bus
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "app.jar"]`,"Testing the load on your live system in the daytime. Use a copy.","দিনের বেলা live system-এ load test। একটা copy নিন।","409 for most people. Is this an error?","বেশির ভাগ মানুষ 409 পেল। এটা কি error?","No. It is the right answer: the seat is gone. An error would be a 500.","না। এটাই ঠিক উত্তর: সিট নেই। Error হতো 500।",{"lang": "python", "note": ["For the load test the limit per minute was set high, because all 500 come from one computer.", "Load test-এর জন্য মিনিটের সীমা বড় রাখা হয়েছে, কারণ 500 জনই এক computer থেকে।"], "check": "from java_lab import *\nbus_rush()"}],
["Show it: CV, interview, next steps · দেখান: CV, interview, পরের ধাপ","A finished project is worth more than ten started ones. Here is how you talk about it.","শুরু করা দশটার চেয়ে শেষ করা একটা project দামি। এটা নিয়ে কীভাবে বলবেন, এখানে।","A cook does not describe the pan. He lets you taste, and then he tells you what was difficult.","রাঁধুনি কড়াইয়ের বর্ণনা দেয় না। চাখতে দেয়, তারপর বলে কী কঠিন ছিল।",r`CV, two lines
  Bus ticket shop (Java 25, Spring Boot 4, PostgreSQL, RabbitMQ, Docker)
  No double seats with 500 buyers at once, payment exactly once, 8 tests with real containers

In the interview, one minute
  Problem    Two people press the same seat in the same second
  Decision   One UPDATE with a condition in place of "look, then take"
  Proof      A test with 100 threads: 1 winner. A rush of 500 people: 0 seats sold twice
  Learned    A payment answer can get lost, so each payment has a key

They will ask, you can answer
  Why not a lock in Java?         There may be three servers. The database is the common place
  Why an outbox?                  A database and a queue cannot be saved together
  What if RabbitMQ is off?        Selling goes on, tickets come later. We have tried it
  Why JdbcClient and not JPA?     The hard parts are SQL, and I wanted to see it
  Where is the weak point?        The payment company is called while the row is locked

Still missing for a real shop: build these next
  1 A real payment company: timeout, a check of open payments each night
  2 Password forgotten, mail with the ticket as a PDF
  3 The code scanned by the driver, once only
  4 Limits in Redis, so they hold for several servers
  5 GitHub Actions: tests on every push, then the image`,"'I used Spring, RabbitMQ, Docker.' A list of names says nothing. Say which problem you solved.","'Spring, RabbitMQ, Docker ব্যবহার করেছি।' নামের তালিকা কিছু বলে না। কোন সমস্যা মিটিয়েছেন বলুন।","What if they ask what is still missing?","কী বাকি আছে জিজ্ঞেস করলে?","Be glad and name three things yourself. It shows that you know the way.","খুশি হয়ে নিজেই তিনটা বলুন। এতে বোঝা যায় পথ আপনার চেনা।",{"lang": "text"}],
  ],
};
