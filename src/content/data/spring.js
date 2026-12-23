const r = String.raw;
export default {
  basic: [
["Your first Spring Boot app · প্রথম Spring Boot app","Spring Boot is Java with everything for a web service already inside: server, JSON, settings.","Spring Boot হলো web service-এর সব জিনিসসহ Java: server, JSON, setting সব ভেতরে।","A furnished flat. You bring only your suitcase and can live there today.","সাজানো flat। শুধু suitcase আনুন, আজই থাকা যায়।",r`package shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) {
        SpringApplication.run(App.class, args);
    }
}

@RestController
class HelloController {
    record Today(String shop, int orders, boolean open) {}

    @GetMapping("/hello")
    String hello(@RequestParam(defaultValue = "friend") String name) {
        return "Hello " + name;
    }

    @GetMapping("/today")
    Today today() {
        return new Today("Asha Store", 12, true);
    }
}`,"Learning Spring before Java. Learn classes, interfaces and lists first.","Java-র আগে Spring শেখা। আগে class, interface আর list শিখুন।","Where do you get a new empty project?","নতুন খালি project কোথায় পাবেন?","At start.spring.io: choose Maven, Java 25 and 'Spring Web', then download.","start.spring.io-তে: Maven, Java 25 আর 'Spring Web' বেছে download।",{"lang": "java", "note": ["Start it with: ./mvnw spring-boot:run. Then open localhost:8080/hello in the browser.", "চালান: ./mvnw spring-boot:run। তারপর browser-এ localhost:8080/hello খুলুন।"], "check": "from java_lab import *\nspring(\"curl -s localhost:8080/hello\", \"curl -s 'localhost:8080/hello?name=Asha'\", \"curl -s localhost:8080/today\", \"curl -s -o /dev/null -w '%{http_code}' localhost:8080/nothing\")"}],
["Beans and dependency injection · Bean ও dependency injection","You do not write 'new' for services. Spring makes one of each (a bean) and hands it to whoever needs it.","Service-এর জন্য 'new' লেখেন না। Spring প্রতিটার একটা (bean) বানায় আর যার লাগে তাকে দেয়।","In a restaurant the cook does not buy his own stove. It stands there when he comes.","Restaurant-এ রাঁধুনি নিজের চুলা কেনে না। এসে দেখে আছে।",r`package shop;

import java.util.List;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
import java.time.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean                                             // for classes that are not yours
    Clock clock() { return Clock.fixed(Instant.parse("2026-12-25T10:00:00Z"), ZoneOffset.UTC); }   // always this Friday

    @Bean
    CommandLineRunner start(OrderService orders) {    // runs once at the start
        return args -> {
            System.out.println("APP " + orders.order("Asha", 700));
            System.out.println("APP " + orders.order("Rohan", 1500));
        };
    }
}

interface Discount { int of(int taka); }

@Component
class BigOrder implements Discount {
    public int of(int taka) { return taka >= 1000 ? taka / 10 : 0; }
}

@Component
class FridayDeal implements Discount {
    private final Clock clock;
    FridayDeal(Clock clock) { this.clock = clock; }
    public int of(int taka) { return LocalDate.now(clock).getDayOfWeek() == DayOfWeek.FRIDAY ? 20 : 0; }
}

@Service
class OrderService {
    private final List<Discount> discounts;

    OrderService(List<Discount> discounts) {          // Spring fills this in
        this.discounts = discounts;
    }

    String order(String who, int taka) {
        int off = discounts.stream().mapToInt(d -> d.of(taka)).sum();
        return who + " pays " + (taka - off) + " (" + discounts.size() + " rules checked)";
    }
}`,"Two classes that need each other. Spring stops at the start. Pull the common part out.","দুই class একে অন্যকে চায়। Spring শুরুতেই থামে। মিল অংশটা আলাদা করুন।","How many objects of a @Service exist?","একটা @Service-এর কয়টা object থাকে?","One for the entire app. So do not keep a user's data in its fields.","পুরো app-এ একটা। তাই field-এ user-এর data রাখবেন না।",{"lang": "java", "check": "from java_lab import *\nspring(deps=(\"web\",), settings={\"SPRING_MAIN_WEB_APPLICATION_TYPE\": \"none\"}, wait=6)"}],
["Read data: GET with ids and filters · Data পড়া: id ও filter-সহ GET","A path variable names one thing: /products/2. A request parameter filters a list: ?max=100.","Path variable একটা জিনিস বোঝায়: /products/2। Request parameter তালিকা ছাঁকে: ?max=100।","In a library: 'book number 2' or 'all books under 100 pages'.","Library-তে: '2 নম্বর বই' অথবা '100 পাতার কম সব বই'।",r`package shop;

import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

record Product(int id, String name, int price) {}

@RestController
@RequestMapping("/products")
class ProductController {
    private final List<Product> all = List.of(
        new Product(1, "Rice", 70), new Product(2, "Oil", 190), new Product(3, "Tea", 80));

    @GetMapping
    List<Product> list(@RequestParam(defaultValue = "1000000") int max,
                       @RequestParam(defaultValue = "id") String sort) {
        var order = sort.equals("price") ? Comparator.comparingInt(Product::price).reversed()
                                         : Comparator.comparingInt(Product::id);
        return all.stream().filter(p -> p.price() <= max).sorted(order).toList();
    }

    @GetMapping("/{id}")
    ResponseEntity<Product> one(@PathVariable int id) {
        return ResponseEntity.of(all.stream().filter(p -> p.id() == id).findFirst());
    }
}`,"Sending 200 with an empty body if nothing is found. Send 404.","না পেলে খালি body-সহ 200 পাঠানো। 404 পাঠান।","What does ResponseEntity give you?","ResponseEntity কী দেয়?","Control over the status and the headers, not only the body.","শুধু body নয়, status আর header-এর নিয়ন্ত্রণ।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s localhost:8080/products\", \"curl -s 'localhost:8080/products?max=100&sort=price'\", \"curl -s localhost:8080/products/2\", \"curl -s -w '%{http_code}' localhost:8080/products/9\", \"curl -s localhost:8080/products/abc\")"}],
["Take data in: POST and validation · Data নেওয়া: POST ও validation","@RequestBody turns the JSON into a record. @Valid checks the rules before your code runs.","@RequestBody JSON-কে record বানায়। @Valid আপনার code চলার আগেই নিয়ম দেখে।","At the airport the ticket is checked at the entrance, not in the plane.","বিমানবন্দরে ticket দেখা হয় প্রবেশপথে, বিমানের ভেতরে নয়।",r`package shop;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

record NewOrder(
    @NotBlank(message = "write the item") String item,
    @Min(1) @Max(100) int count,
    @Pattern(regexp = "01[3-9]\\d{8}", message = "11 digits, starts with 01") String phone) {}

record Order(int id, String item, int count) {}

@RestController
@RequestMapping("/orders")
class OrderController {
    private final AtomicInteger lastId = new AtomicInteger();

    @PostMapping
    ResponseEntity<Order> create(@Valid @RequestBody NewOrder n) {
        var order = new Order(lastId.incrementAndGet(), n.item(), n.count());
        return ResponseEntity.created(URI.create("/orders/" + order.id())).body(order);
    }

    @ExceptionHandler
    ProblemDetail wrong(MethodArgumentNotValidException e) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Please correct the form");
        var fields = new TreeMap<String, String>();
        e.getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        problem.setProperty("fields", fields);
        return problem;
    }
}`,"Trusting that the app already checked. Anyone can send a request without your app.","App যাচাই করেছে ভেবে বিশ্বাস করা। App ছাড়াও যে কেউ request পাঠাতে পারে।","Which status for a successful POST that made something new?","নতুন কিছু বানানো সফল POST-এর status কী?","201 Created, with the address in the Location header.","201 Created, Location header-এ ঠিকানাসহ।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s -i localhost:8080/orders -H 'Content-Type: application/json' -d '{\\\"item\\\":\\\"Rice\\\",\\\"count\\\":2,\\\"phone\\\":\\\"01711111111\\\"}' | grep -E 'HTTP|Location|item'\", \"curl -s localhost:8080/orders -H 'Content-Type: application/json' -d '{\\\"item\\\":\\\"\\\",\\\"count\\\":500,\\\"phone\\\":\\\"123\\\"}'\", \"curl -s localhost:8080/orders -H 'Content-Type: application/json' -d 'hello'\", deps=(\"web\",\"validation\"))"}],
["Three layers: controller, service, repository · তিন স্তর: controller, service, repository","The controller speaks HTTP, the service knows the rules, the repository fetches and saves.","Controller HTTP বোঝে, service নিয়ম জানে, repository আনে আর রাখে।","Waiter, cook, store room. The waiter does not cook, and the cook does not talk to guests.","Waiter, রাঁধুনি, ভাণ্ডার। Waiter রাঁধে না, রাঁধুনি অতিথির সাথে কথা বলে না।",r`// === OrderController.java
package shop;

import java.util.Collection;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
class OrderController {
    private final OrderService service;
    OrderController(OrderService service) { this.service = service; }

    @GetMapping Collection<Order> all() { return service.all(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) Order create(@RequestParam String item) { return service.create(item); }
    @PutMapping("/{id}/ship") Order ship(@PathVariable int id) { return service.change(id, State.SHIPPED); }
    @PutMapping("/{id}/cancel") Order cancel(@PathVariable int id) { return service.change(id, State.CANCELLED); }

    @ExceptionHandler ProblemDetail rule(IllegalStateException e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }
    @ExceptionHandler ProblemDetail missing(java.util.NoSuchElementException e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}
// === OrderService.java
package shop;

import java.util.*;
import org.springframework.stereotype.Service;

@Service
class OrderService {
    private final OrderRepository orders;
    OrderService(OrderRepository orders) { this.orders = orders; }

    Collection<Order> all() { return orders.findAll(); }
    Order create(String item) { return orders.save(new Order(0, item, State.NEW)); }

    Order change(int id, State next) {
        Order o = orders.findById(id).orElseThrow(() -> new NoSuchElementException("No order " + id));
        if (o.state() != State.NEW) throw new IllegalStateException(o.state() + " cannot become " + next);
        return orders.save(new Order(id, o.item(), next));
    }
}
// === OrderRepository.java
package shop;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Repository;

@Repository
class OrderRepository {
    private final Map<Integer, Order> table = new ConcurrentSkipListMap<>();
    private final AtomicInteger lastId = new AtomicInteger();

    Collection<Order> findAll() { return table.values(); }
    Optional<Order> findById(int id) { return Optional.ofNullable(table.get(id)); }
    Order save(Order o) {
        if (o.id() == 0) o = new Order(lastId.incrementAndGet(), o.item(), o.state());
        table.put(o.id(), o);
        return o;
    }
}
// === Order.java
package shop;

record Order(int id, String item, State state) {}
enum State { NEW, SHIPPED, CANCELLED }
// === App.java
package shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}`,"All rules in the controller. Then the nightly job and the test cannot use them.","সব নিয়ম controller-এ। তখন রাতের job আর test সেগুলো পায় না।","Which layer decides that an order may be cancelled?","Order বাতিল করা যাবে কি না কোন স্তর ঠিক করে?","The service. It is a rule of the business.","Service। এটা ব্যবসার নিয়ম।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s -X POST 'localhost:8080/orders?item=Tea'\", \"curl -s -X PUT localhost:8080/orders/1/ship\", \"curl -s -X PUT localhost:8080/orders/1/cancel\", \"curl -s -X PUT localhost:8080/orders/7/cancel\", \"curl -s localhost:8080/orders\")"}],
["Settings and profiles · Setting ও profile","Settings live in application.yml, not in the code. A profile holds the differences for test and live.","Setting থাকে application.yml-এ, code-এ নয়। Profile-এ test আর live-এর পার্থক্য থাকে।","The same radio at home and on a trip. You only turn the knobs.","বাড়িতে আর ভ্রমণে একই radio। শুধু knob ঘোরান।",r`// === application.yml
shop:
  name: Asha Store (my laptop)
  max-items: 10
  open-until: "20:00"        # with quotes, or YAML makes the number 1200 out of it
  cities: [Dhaka, Khulna]
  timeout: 2s
---
spring.config.activate.on-profile: live
shop:
  name: Asha Store
  timeout: 500ms
// === App.java
package shop;

import jakarta.validation.constraints.*;
import java.time.*;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@ConfigurationPropertiesScan
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Validated
@ConfigurationProperties("shop")
record ShopSettings(@NotBlank String name, @Min(1) @Max(100) int maxItems, LocalTime openUntil, List<String> cities, Duration timeout) {}

@RestController
class SettingsController {
    private final ShopSettings shop;
    SettingsController(ShopSettings shop) { this.shop = shop; }

    @GetMapping("/settings")
    String show() {
        return shop.name() + ", max " + shop.maxItems() + ", until " + shop.openUntil() + ", " + shop.cities() + ", wait " + shop.timeout().toMillis() + " ms";
    }
}`,"Writing the live password into application.yml and pushing it to Git. Use an environment variable.","Live password application.yml-এ লিখে Git-এ push। Environment variable নিন।","Which one wins: the file or the environment variable?","কোনটা জেতে: file না environment variable?","The environment variable. So live can change everything without a new build.","Environment variable। তাই নতুন build ছাড়াই live সব বদলাতে পারে।",{"lang": "java", "note": ["The app is started twice: without settings, and then with a profile and an environment variable.", "App দুইবার চালানো হয়েছে: setting ছাড়া, তারপর profile আর environment variable-সহ।"], "check": "from java_lab import *\n[spring(\"curl -s localhost:8080/settings\", deps=(\"web\",\"validation\"), settings=s) for s in ({}, {\"SPRING_PROFILES_ACTIVE\": \"live\", \"SHOP_MAX_ITEMS\": \"80\"}) if print(\"--\", s or \"no extra settings\") is None]"}],
["Save in a database with JPA · JPA দিয়ে database-এ রাখা","An @Entity class is a table. A repository interface is enough: Spring writes the SQL for it.","@Entity class একটা table। শুধু repository interface লিখলেই হয়: SQL Spring লেখে।","A secretary who understands from the name of the folder what you want: 'find by city'.","এমন সহকারী যে folder-এর নাম শুনেই বোঝে: 'শহর ধরে খোঁজো'।",r`// === application.yml
spring:
  datasource.url: jdbc:h2:mem:shop
  jpa:
    hibernate.ddl-auto: create      # only for learning; live uses Flyway
    show-sql: true
    open-in-view: false
// === App.java
package shop;

import jakarta.persistence.*;
import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Entity
class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false, length = 100) String name;
    String city;

    protected Customer() {}                    // JPA needs this one
    Customer(String name, String city) { this.name = name; this.city = city; }
}

interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByCityOrderByName(String city);      // the name is the query

    record CityCount(String city, long people) {}
    @Query("select new shop.CustomerRepository$CityCount(c.city, count(c)) from Customer c group by c.city order by c.city")
    List<CityCount> countByCity();
}

@RestController
@RequestMapping("/customers")
class CustomerController {
    record View(long id, String name) {}
    private final CustomerRepository customers;
    CustomerController(CustomerRepository customers) { this.customers = customers; }

    @PostMapping View add(@RequestParam String name, @RequestParam String city) { return view(customers.save(new Customer(name, city))); }
    @GetMapping List<View> in(@RequestParam String city) { return customers.findByCityOrderByName(city).stream().map(this::view).toList(); }
    @GetMapping("/cities") List<CustomerRepository.CityCount> cities() { return customers.countByCity(); }

    private View view(Customer c) { return new View(c.id, c.name); }
}`,"Giving the entity itself to the outside. Later each new column is suddenly public. Send a record.","Entity-ই বাইরে পাঠানো। পরে প্রতি নতুন column হঠাৎ সবার সামনে। Record পাঠান।","What do findAll and save cost you in code?","findAll আর save লিখতে কত code লাগে?","Nothing. They come with JpaRepository.","কিছুই না। JpaRepository-র সাথে আসে।",{"lang": "java", "note": ["show-sql prints the SQL that Spring writes. H2 is a small database in memory; for PostgreSQL only the library and the address change.", "show-sql Spring-এর লেখা SQL দেখায়। H2 memory-র ছোট database; PostgreSQL-এ শুধু library আর ঠিকানা বদলায়।"], "check": "from java_lab import *\nspring(\"curl -s -X POST 'localhost:8080/customers?name=Asha&city=Dhaka'\", \"curl -s -X POST 'localhost:8080/customers?name=Rohan&city=Khulna'\", \"curl -s -X POST 'localhost:8080/customers?name=Mina&city=Dhaka'\", \"curl -s 'localhost:8080/customers?city=Dhaka'\", \"curl -s localhost:8080/customers/cities\", deps=(\"web\",\"jpa\",\"h2\"), show_log=\"select|insert\")"}],
  ],
  mid: [
["Tables that belong together, and the N+1 trap · একসাথে থাকা table, আর N+1 ফাঁদ","@ManyToOne joins two entities. Careful: reading the other side in a loop sends one query for each row.","@ManyToOne দুই entity জোড়ে। সাবধান: loop-এ অন্য পাশ পড়লে প্রতি row-তে একটা query যায়।","You need the phone numbers of 30 pupils. Ask the office once for the list, not 30 times for one number.","30 ছাত্রের phone number চাই। Office থেকে একবারে তালিকা নিন, 30 বার একটা করে নয়।",r`// === application.yml
spring:
  datasource.url: jdbc:h2:mem:shop
  jpa:
    hibernate.ddl-auto: create
    open-in-view: false
    properties.hibernate.generate_statistics: true
logging.level.org.hibernate.engine.internal.StatisticalLoggingSessionEventListener: OFF
// === App.java
package shop;

import jakarta.persistence.*;
import java.util.List;
import org.hibernate.SessionFactory;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean CommandLineRunner fill(CustomerRepository customers, OrderRepository orders) {
        return a -> {
            for (int i = 1; i <= 50; i++) {
                var c = customers.save(new Customer("Customer " + i));
                orders.save(new Order(c, i * 100));
            }
        };
    }
}

@Entity class Customer {
    @Id @GeneratedValue Long id; String name;
    protected Customer() {}
    Customer(String name) { this.name = name; }
    public String getName() { return name; }                    // a lazy object loads only through methods
}

@Entity @Table(name = "orders") class Order {
    @Id @GeneratedValue Long id; int taka;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Customer customer;     // many orders, one customer
    protected Order() {}
    Order(Customer customer, int taka) { this.customer = customer; this.taka = taka; }
}

interface CustomerRepository extends JpaRepository<Customer, Long> {}
interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = "customer")
    List<Order> findByTakaGreaterThan(int taka);
}

@RestController
class ReportController {
    private final OrderRepository orders;
    private final org.hibernate.stat.Statistics count;
    ReportController(OrderRepository orders, EntityManagerFactory f) {
        this.orders = orders;
        this.count = f.unwrap(SessionFactory.class).getStatistics();
    }

    @GetMapping("/slow") @Transactional(readOnly = true)
    String slow() { return report(() -> orders.findAll()); }

    @GetMapping("/fast") @Transactional(readOnly = true)
    String fast() { return report(() -> orders.findByTakaGreaterThan(0)); }

    private String report(java.util.function.Supplier<List<Order>> load) {
        long before = count.getPrepareStatementCount();
        var lines = load.get().stream().map(o -> o.customer.getName() + ": " + o.taka).toList();
        return lines.size() + " lines, " + (count.getPrepareStatementCount() - before) + " queries";
    }
}`,"Switching to EAGER to repair it. Then every page loads everything. Ask for the join where you need it.","ঠিক করতে EAGER করা। তখন সব পাতা সব আনে। যেখানে লাগে সেখানেই join চান।","How do you notice N+1?","N+1 কীভাবে ধরবেন?","Count the queries: switch on show-sql or look at the statistics. The number grows with the rows.","Query গুনুন: show-sql চালু করুন বা statistics দেখুন। Row বাড়লে সংখ্যাও বাড়ে।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s localhost:8080/slow\", \"curl -s localhost:8080/fast\", deps=(\"web\",\"jpa\",\"h2\"))"}],
["All or nothing: @Transactional · সব অথবা কিছুই না: @Transactional","@Transactional puts a method into one transaction. An exception undoes everything in it.","@Transactional পুরো method-কে এক transaction-এ রাখে। Exception হলে ভেতরের সব ফেরত যায়।","Buying a house: money and key change hands together, or not at all.","বাড়ি কেনা: টাকা আর চাবি একসাথে হাতবদল হয়, না হলে একেবারেই না।",r`// === schema.sql
CREATE TABLE account(id INT PRIMARY KEY, name VARCHAR(50), taka INT CHECK (taka >= 0));
INSERT INTO account VALUES (1, 'Asha', 500), (2, 'Rohan', 100);
// === App.java
package shop;

import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Service
class PayService {
    private final JdbcClient db;
    PayService(JdbcClient db) { this.db = db; }

    @Transactional
    public String pay(int from, int to, int taka) {
        int taken = db.sql("UPDATE account SET taka = taka - :taka WHERE id = :id AND taka >= :taka")
            .param("taka", taka).param("id", from).update();
        if (taken != 1) throw new IllegalStateException("Not enough money");
        int given = db.sql("UPDATE account SET taka = taka + :taka WHERE id = :id")
            .param("taka", taka).param("id", to).update();
        if (given != 1) throw new IllegalStateException("No account " + to);     // Asha's money comes back
        return show();
    }

    @Transactional(readOnly = true)
    public String show() {
        record Row(String name, int taka) {}
        return db.sql("SELECT name, taka FROM account ORDER BY id").query(Row.class).list().toString();
    }
}

@RestController
class PayController {
    private final PayService service;
    PayController(PayService service) { this.service = service; }

    @PostMapping("/pay") String pay(@RequestParam int from, @RequestParam int to, @RequestParam int taka) { return service.pay(from, to, taka); }
    @GetMapping("/accounts") String all() { return service.show(); }

    @ExceptionHandler ResponseEntity<String> no(IllegalStateException e) {
        return ResponseEntity.status(409).body(e.getMessage() + " | " + service.show());
    }
}`,"Calling a @Transactional method from the same class. It goes around the wrapper, so nothing is started.","একই class থেকে @Transactional method ডাকা। মোড়ক এড়িয়ে যায়, তাই কিছু শুরু হয় না।","Which exceptions roll back by default?","সাধারণত কোন exception-এ rollback হয়?","RuntimeException and Error. For checked ones write rollbackFor.","RuntimeException আর Error। Checked-এর জন্য rollbackFor লিখুন।",{"lang": "java", "note": ["The last command sends 60 payments of 5 taka, 20 at the same time. 300 minus 300 is 0.", "শেষ command 5 টাকার 60টা payment পাঠায়, একসাথে 20টা। 300 বিয়োগ 300 হলো 0।"], "check": "from java_lab import *\nspring(\"curl -s -X POST 'localhost:8080/pay?from=1&to=2&taka=200'\", \"curl -s -X POST 'localhost:8080/pay?from=1&to=9&taka=100'\", \"curl -s -X POST 'localhost:8080/pay?from=2&to=1&taka=9000'\", \"seq 60 | xargs -P 20 -I{} curl -s -o /dev/null -X POST 'localhost:8080/pay?from=1&to=2&taka=5'; curl -s localhost:8080/accounts\", deps=(\"web\",\"jdbc\",\"h2\"))"}],
["One place for all errors · সব error এক জায়গায়","@RestControllerAdvice catches the exceptions of all controllers and gives each the same clear form.","@RestControllerAdvice সব controller-এর exception ধরে আর একই পরিষ্কার রূপ দেয়।","One complaints desk for the whole department store, not one on each floor.","পুরো দোকানের এক অভিযোগ কেন্দ্র, প্রতি তলায় আলাদা নয়।",r`package shop;

import java.util.*;
import org.slf4j.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

class NotFound extends RuntimeException { NotFound(String what) { super(what + " was not found"); } }
class RuleBroken extends RuntimeException { RuleBroken(String why) { super(why); } }

@RestController
class OrderController {
    @GetMapping("/orders/{id}") String one(@PathVariable int id) { throw new NotFound("Order " + id); }
    @GetMapping("/orders/{id}/cancel") String cancel(@PathVariable int id) { throw new RuleBroken("Order " + id + " is already on the way"); }
    @GetMapping("/crash") String crash() { throw new IllegalArgumentException("password=secret, table=customers"); }
}

@RestControllerAdvice
class Errors extends ResponseEntityExceptionHandler {          // also handles Spring's own errors
    private static final Logger log = LoggerFactory.getLogger(Errors.class);

    @ExceptionHandler ProblemDetail missing(NotFound e) { return problem(HttpStatus.NOT_FOUND, e.getMessage()); }
    @ExceptionHandler ProblemDetail rule(RuleBroken e) { return problem(HttpStatus.CONFLICT, e.getMessage()); }

    @ExceptionHandler ProblemDetail unknown(Exception e) {
        String number = UUID.randomUUID().toString().substring(0, 8);
        log.error("Error {}", number, e);                      // everything, but only for us
        var p = problem(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong on our side");
        p.setProperty("number", number);
        return p;
    }

    private static ProblemDetail problem(HttpStatus status, String text) { return ProblemDetail.forStatusAndDetail(status, text); }
}`,"Sending the exception text of unknown errors to the user. It tells attackers about your tables.","অজানা error-এর text user-কে পাঠানো। আক্রমণকারী আপনার table-এর খবর পায়।","What do you write into the log and what do you send?","Log-এ কী লেখেন, কী পাঠান?","The full error goes into the log. The user gets a short text and a number to ask about.","পুরো error log-এ। User পায় ছোট লেখা আর জিজ্ঞেস করার একটা number।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s localhost:8080/orders/7\", \"curl -s localhost:8080/orders/1/cancel\", \"curl -s localhost:8080/crash | sed -E 's/[0-9a-f]{8}\\\"/<number>\\\"/'\", \"curl -s -X DELETE localhost:8080/orders/7 -w '%{http_code}'\", show_log=\"ERROR\")"}],
["Middleware in Java: the whole row · Java-র middleware: পুরো সারি","Java has no word 'middleware' of its own. Three things do the work: filters, interceptors and aspects.","Java-তে 'middleware' বলে আলাদা কিছু নেই। তিন জিনিস কাজটা করে: filter, interceptor আর aspect।","A visit to the minister: the gate checks everybody, the secretary knows where you want to go, the assistant stands in the room.","মন্ত্রীর কাছে যাওয়া: gate সবাইকে দেখে, সচিব জানে কোথায় যাবেন, সহকারী ঘরের ভেতরে।",r`package shop;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
    static void say(String text) { System.out.println("APP " + text); }
}

@Component
class Gate extends OncePerRequestFilter {                              // 1. filter: every request
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        App.say("1 filter in: " + q.getRequestURI());
        chain.doFilter(q, a);
        App.say("1 filter out: " + a.getStatus());
    }
}

@Component
class Secretary implements HandlerInterceptor, WebMvcConfigurer {      // 2. interceptor: knows the controller method
    public void addInterceptors(InterceptorRegistry r) { r.addInterceptor(this); }
    public boolean preHandle(HttpServletRequest q, HttpServletResponse a, Object handler) {
        App.say("  2 interceptor in: " + (handler instanceof org.springframework.web.method.HandlerMethod m ? m.getMethod().getName() : "no method"));
        return true;                                                   // false = stop here
    }
    public void afterCompletion(HttpServletRequest q, HttpServletResponse a, Object handler, Exception e) { App.say("  2 interceptor out"); }
}

@Aspect @Component
class Assistant {                                                      // 3. aspect: any method of any bean
    @Around("execution(* shop.TeaService.*(..))")
    Object around(ProceedingJoinPoint call) throws Throwable {
        App.say("      3 aspect in: " + call.getSignature().getName());
        try { return call.proceed(); } finally { App.say("      3 aspect out"); }
    }
}

@Service class TeaService { String make() { App.say("        service makes tea"); return "tea"; } }

@RestController class TeaController {
    private final TeaService service;
    TeaController(TeaService service) { this.service = service; }
    @GetMapping("/tea") String tea() { App.say("    controller"); return service.make(); }
}`,"Checking the login in an interceptor or aspect. Security belongs into the filters, before anything else.","Interceptor বা aspect-এ login যাচাই। Security থাকে filter-এ, সবার আগে।","You want to measure one method of a service. Which of the three?","Service-এর একটা method মাপবেন। তিনটার কোনটা?","An aspect. The other two know only web requests.","Aspect। বাকি দুইটা শুধু web request চেনে।",{"lang": "java", "note": ["Read the lines from top to bottom: in through the row, and out again the other way round. After a 404 Spring calls its error page, so the interceptor runs once more.", "উপর থেকে নিচে পড়ুন: সারি দিয়ে ভেতরে, তারপর উল্টো পথে বাইরে। 404-এর পরে Spring error page ডাকে, তাই interceptor আরেকবার চলে।"], "check": "from java_lab import *\nspring(\"curl -s localhost:8080/tea\", \"curl -s -o /dev/null -w '%{http_code}' localhost:8080/nothing\", deps=(\"web\",\"aop\"))"}],
["Middleware 1: a filter for logs and request ids · Middleware ১: log ও request id-র filter","A filter sees every request first and every answer last. Good for logs, ids, headers and size limits.","Filter সব request আগে দেখে, সব উত্তর শেষে। Log, id, header, size সীমার জন্য ভালো।","At the hospital door you get a wristband with a number. From then on every paper carries this number.","হাসপাতালের দরজায় number-ওয়ালা band পান। এরপর সব কাগজে সেই number।",r`// === application.yml
logging:
  pattern.console: "[%X{id}] %-5level %logger{0} - %msg%n"      # %X{id} takes the number out of the MDC
  level.shop: INFO
// === App.java
package shop;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.filter.OncePerRequestFilter;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)                                  // before all others
class RequestLog extends OncePerRequestFilter {
    private static final Logger log = LoggerFactory.getLogger("shop.RequestLog");

    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        String id = q.getHeader("X-Request-Id");
        if (id == null || !id.matches("[\\w-]{1,40}")) id = UUID.randomUUID().toString().substring(0, 8);
        MDC.put("id", id);
        a.setHeader("X-Request-Id", id);
        long start = System.nanoTime();
        try {
            chain.doFilter(q, a);
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            log.info("{} {} -> {} {}", q.getMethod(), q.getRequestURI(), a.getStatus(), ms > 500 ? "SLOW " + ms + " ms" : "quick");
            MDC.clear();
        }
    }
}

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
class SizeLimit extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        if (q.getContentLengthLong() > 2_000) {
            a.setStatus(413);
            a.getWriter().print("Too big ");
            return;                                                 // the row ends here
        }
        chain.doFilter(q, a);
    }
}

@RestController
class OrderController {
    private static final Logger log = LoggerFactory.getLogger("shop.OrderController");
    @GetMapping("/orders") String all() { log.info("reading orders"); return "two orders"; }
    @PostMapping("/orders") String add() { return "saved"; }
}`,"Logging the entire body. Passwords and card numbers then lie in the log file.","পুরো body log করা। Password আর card number তখন log file-এ পড়ে থাকে।","Why is MDC.clear() so important?","MDC.clear() এত জরুরি কেন?","Threads are used again. Without it the next user gets the old number.","Thread আবার ব্যবহার হয়। না করলে পরের user পুরোনো number পায়।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s -i localhost:8080/orders | grep -iE 'x-request-id|^[a-z ]+$'\", \"curl -s -i -H 'X-Request-Id: phone-42' localhost:8080/orders | grep -i x-request-id\", \"curl -s -X POST localhost:8080/orders --data-binary @<(head -c 3000 /dev/zero) -w '%{http_code}'\", show_log=\"RequestLog|OrderController\")"}],
["Middleware 2: an interceptor for limits · Middleware ২: সীমার জন্য interceptor","An interceptor runs after the filters and knows which method will be called. It can read your own annotations.","Interceptor filter-এর পরে চলে আর জানে কোন method ডাকা হবে। আপনার নিজের annotation পড়তে পারে।","A cinema: the ticket says hall 3. The man at the door reads it and lets in only as many as fit.","Cinema: ticket-এ লেখা hall 3। দরজার লোক পড়ে, আর যতজন ধরে ততজন ঢোকায়।",r`package shop;

import jakarta.servlet.http.*;
import java.lang.annotation.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Target(ElementType.METHOD) @Retention(RetentionPolicy.RUNTIME)
@interface Limit { int perMinute(); }                             // our own sign

@RestController
class ReportController {
    @Limit(perMinute = 3)
    @GetMapping("/report") String report() { return "a heavy report"; }
    @GetMapping("/hello") String hello() { return "hello"; }      // no sign, no limit
}

@Component
class LimitInterceptor implements HandlerInterceptor {
    private final Map<String, Deque<Instant>> calls = new ConcurrentHashMap<>();
    private final Clock clock = Clock.systemUTC();

    @Override
    public boolean preHandle(HttpServletRequest q, HttpServletResponse a, Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod m)) return true;
        Limit limit = m.getMethodAnnotation(Limit.class);
        if (limit == null) return true;

        String who = Objects.requireNonNullElse(q.getHeader("X-User"), q.getRemoteAddr()) + " " + m.getMethod().getName();
        var mine = calls.computeIfAbsent(who, _ -> new ArrayDeque<>());
        synchronized (mine) {
            Instant now = clock.instant();
            while (!mine.isEmpty() && mine.peek().isBefore(now.minusSeconds(60))) mine.poll();
            if (mine.size() >= limit.perMinute()) {
                a.setStatus(429);
                a.setHeader("Retry-After", "" + Duration.between(now, mine.peek().plusSeconds(60)).toSeconds());
                a.getWriter().print("Please wait a minute");
                return false;
            }
            mine.add(now);
            return true;
        }
    }
}

@Component
class WebSetup implements WebMvcConfigurer {
    private final LimitInterceptor limit;
    WebSetup(LimitInterceptor limit) { this.limit = limit; }
    @Override public void addInterceptors(InterceptorRegistry r) { r.addInterceptor(limit).addPathPatterns("/**").excludePathPatterns("/images/**"); }
}`,"Keeping the counters in memory with three servers. Each one counts for itself. Use Redis then.","তিন server-এ counter memory-তে রাখা। প্রত্যেকে আলাদা গোনে। তখন Redis নিন।","What happens if preHandle returns false?","preHandle false দিলে কী হয়?","The controller is not called. You must have written the answer yourself.","Controller ডাকা হয় না। উত্তর নিজে লিখে দিতে হয়।",{"lang": "java", "check": "from java_lab import *\nspring(\"for i in 1 2 3 4; do curl -s -w ' %{http_code}\\\\n' -H 'X-User: asha' localhost:8080/report; done\", \"curl -s -w ' %{http_code}' -H 'X-User: rohan' localhost:8080/report\", \"for i in 1 2 3 4; do curl -s -H 'X-User: asha' localhost:8080/hello; echo; done\")"}],
["Middleware 3: your own annotation with AOP · Middleware ৩: AOP দিয়ে নিজের annotation","An aspect wraps methods of any bean. One class can measure, log or check a hundred methods.","Aspect যেকোনো bean-এর method মুড়ে দেয়। এক class একশ method মাপে, log করে বা যাচাই করে।","Gift wrapping in a shop: whatever is inside, the paper is put around it in the same way.","দোকানে উপহার মোড়ানো: ভেতরে যা-ই থাক, কাগজ একইভাবে লাগে।",r`package shop;

import jakarta.servlet.http.HttpServletRequest;
import java.lang.annotation.*;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Target(ElementType.METHOD) @Retention(RetentionPolicy.RUNTIME)
@interface Audited { String value(); }

@Service
class MoneyService {
    @Audited("refund")
    public String refund(int order, int taka) {
        if (taka > 5000) throw new IllegalStateException("Ask the manager");
        return "Refunded " + taka + " for order " + order;
    }
}

@Aspect @Component
class AuditAspect {
    final List<String> book = new CopyOnWriteArrayList<>();         // real life: a table
    private final HttpServletRequest request;                       // Spring gives the request of this moment
    AuditAspect(HttpServletRequest request) { this.request = request; }

    @Around("@annotation(audited)")
    Object write(ProceedingJoinPoint call, Audited audited) throws Throwable {
        String[] names = ((MethodSignature) call.getSignature()).getParameterNames();
        var values = new LinkedHashMap<String, Object>();
        for (int i = 0; i < names.length; i++) values.put(names[i], call.getArgs()[i]);
        String line = request.getHeader("X-User") + " " + audited.value() + " " + values;
        try {
            Object result = call.proceed();
            book.add(line + " ok");
            return result;
        } catch (Throwable e) {
            book.add(line + " refused: " + e.getMessage());
            throw e;                                                // never swallow it
        }
    }
}

@RestController
class MoneyController {
    private final MoneyService money; private final AuditAspect audit;
    MoneyController(MoneyService money, AuditAspect audit) { this.money = money; this.audit = audit; }

    @PostMapping("/refund") String refund(@RequestParam int order, @RequestParam int taka) { return money.refund(order, taka); }
    @GetMapping("/audit") String book() { return String.join("\n", audit.book); }
    @ExceptionHandler ResponseEntity<String> no(IllegalStateException e) { return ResponseEntity.status(409).body(e.getMessage()); }
}`,"Hiding business rules in aspects. Nobody finds them again. Use them only for side jobs.","Aspect-এ ব্যবসার নিয়ম লুকানো। কেউ আর খুঁজে পায় না। শুধু পাশের কাজে ব্যবহার করুন।","Why does it not work if a method calls another one of the same class?","একই class-এর method আরেকটাকে ডাকলে কাজ করে না কেন?","The call stays inside and never passes the wrapper.","Call ভেতরেই থাকে, মোড়ক পার হয় না।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s -X POST 'localhost:8080/refund?order=7&taka=300' -H 'X-User: mina'\", \"curl -s -X POST 'localhost:8080/refund?order=8&taka=9000' -H 'X-User: mina'\", \"curl -s localhost:8080/audit\", deps=(\"web\",\"aop\"))"}],
["Test your web app · Web app test করুন","@WebMvcTest starts only the web part and plays the browser. @SpringBootTest starts everything.","@WebMvcTest শুধু web অংশ চালিয়ে browser সাজে। @SpringBootTest সব চালায়।","Testing the lamp alone on the table, or in the finished car. You need both.","বাতি একা টেবিলে test, অথবা তৈরি গাড়িতে। দুটোই লাগে।",r`// === App.java
package shop;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

record NewOrder(@NotBlank String item, @Min(1) int count) {}
record Receipt(String item, int taka) {}

@Service
class PriceService {
    int of(String item) { if (item.equals("gold")) throw new IllegalStateException("We do not sell gold"); return 70; }
}

@RestController
class OrderController {
    private final PriceService prices;
    OrderController(PriceService prices) { this.prices = prices; }

    @PostMapping("/orders") @ResponseStatus(HttpStatus.CREATED)
    Receipt order(@Valid @RequestBody NewOrder n) { return new Receipt(n.item(), prices.of(n.item()) * n.count()); }

    @ExceptionHandler ProblemDetail no(IllegalStateException e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }
}
// === OrderControllerTest.java
package shop;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;

@WebMvcTest(OrderController.class)
class OrderControllerTest {
    @Autowired MockMvc web;
    @MockitoBean PriceService prices;

    ResultActions send(String json) throws Exception {
        return web.perform(post("/orders").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test void multipliesPriceAndCount() throws Exception {
        when(prices.of("tea")).thenReturn(80);
        send("{\"item\":\"tea\",\"count\":3}").andExpect(status().isCreated()).andExpect(jsonPath("$.taka").value(240));
    }
    @Test void zeroIsRefused() throws Exception {
        send("{\"item\":\"tea\",\"count\":0}").andExpect(status().isBadRequest());
    }
    @Test void ruleBecomes409() throws Exception {
        when(prices.of("gold")).thenThrow(new IllegalStateException("no gold"));
        send("{\"item\":\"gold\",\"count\":1}").andExpect(status().isConflict()).andExpect(jsonPath("$.detail").value("no gold"));
    }
}
// === WholeAppTest.java
package shop;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class WholeAppTest {
    @LocalServerPort int port;

    @Test void ordersThroughRealHttp() {
        RestTestClient.bindToServer().baseUrl("http://localhost:" + port).build()
            .post().uri("/orders").contentType(MediaType.APPLICATION_JSON).body(new NewOrder("rice", 2))
            .exchange()
            .expectStatus().isCreated()
            .expectBody().jsonPath("$.taka").isEqualTo(140);
    }
}`,"Only @SpringBootTest. The tests take ten minutes and nobody runs them any more.","শুধু @SpringBootTest। Test-এ দশ মিনিট লাগে, কেউ আর চালায় না।","What does @MockitoBean do?","@MockitoBean কী করে?","It replaces a bean by a fake that answers what the test wants.","একটা bean-এর জায়গায় নকল বসায়, test যা চায় তা-ই বলে।",{"lang": "java", "check": "from java_lab import *\ntests(deps=(\"web\",\"validation\"))"}],
["PostgreSQL with Flyway · Flyway-সহ PostgreSQL","Flyway keeps the changes of your tables as numbered SQL files. Each database runs exactly the ones it lacks.","Flyway table-এর বদলগুলো number দেওয়া SQL file হিসেবে রাখে। প্রতি database শুধু না থাকাগুলোই চালায়।","A renovation diary: first the wall, then the door. Whoever reads it can bring any flat to the same state.","ঘর মেরামতের diary: আগে দেয়াল, পরে দরজা। পড়ে যেকোনো flat একই অবস্থায় আনা যায়।",r`// === db/migration/V1__products.sql
CREATE TABLE product (
    id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE,
    price INT NOT NULL CHECK (price > 0)
);
INSERT INTO product (name, price) VALUES ('Rice', 70), ('Tea', 80);
// === db/migration/V2__add_stock.sql
ALTER TABLE product ADD COLUMN stock INT NOT NULL DEFAULT 0;
UPDATE product SET stock = 10 WHERE name = 'Rice';
CREATE INDEX ix_product_price ON product(price);
// === application.yml
spring:
  datasource:                          # live: SPRING_DATASOURCE_URL and so on
    url: jdbc:postgresql://localhost:5432/shop
    username: postgres
  jpa:
    hibernate.ddl-auto: validate       # only compare entity and table
    open-in-view: false
// === App.java
package shop;

import jakarta.persistence.*;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Entity
class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String name;
    int price, stock;
    protected Product() {}
}
interface ProductRepository extends JpaRepository<Product, Long> {}

@RestController
class ProductController {
    record View(String name, int price, boolean inStock) {}
    private final ProductRepository products;
    ProductController(ProductRepository products) { this.products = products; }

    @GetMapping("/products")
    List<View> all() {
        return products.findAll(Sort.by("name")).stream().map(p -> new View(p.name, p.price, p.stock > 0)).toList();
    }
}`,"Changing a file that already ran. Flyway notices and stops. Write a new one.","চলা হয়ে গেছে এমন file বদলানো। Flyway টের পেয়ে থামে। নতুন file লিখুন।","Why not let Hibernate make the tables in live?","Live-এ Hibernate-কে table বানাতে দিই না কেন?","It guesses, and it never deletes or renames safely. You want to decide this.","সে আন্দাজ করে, আর নিরাপদে মোছে বা নাম বদলায় না। সিদ্ধান্ত আপনার হওয়া চাই।",{"lang": "java", "check": "from java_lab import *\ns = postgres()\nspring(\"curl -s localhost:8080/products\", deps=(\"web\",\"jpa\",\"postgres\",\"flyway\"), settings=s)\npsql(\"select version, description, success from flyway_schema_history order by installed_rank\", show=\"select version, description, success from flyway_schema_history;\")"}],
  ],
  adv: [
["Login with Spring Security · Spring Security দিয়ে login","Spring Security is a row of filters before your code. It asks: who are you, and may you do this?","Spring Security আপনার code-এর আগে filter-এর সারি। জিজ্ঞেস করে: আপনি কে, আর এটা কি পারেন?","Entrance with ID card, then a second door that only managers can open.","পরিচয়পত্রসহ প্রবেশপথ, তারপর দ্বিতীয় দরজা, শুধু manager খুলতে পারে।",r`package shop;

import java.security.Principal;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.*;
import org.springframework.security.access.prepost.PostAuthorize;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Configuration
@EnableMethodSecurity
class SecurityConfig {
    @Bean
    SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers("/prices").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())                     // everything else: only with login
            .httpBasic(Customizer.withDefaults())
            .csrf(c -> c.disable())                                // fine for an API without cookies
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    @Bean PasswordEncoder encoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }

    @Bean
    UserDetailsService users(PasswordEncoder encoder) {            // real life: read them from a table
        return new InMemoryUserDetailsManager(
            User.withUsername("asha").password(encoder.encode("tea-2026")).roles("USER").build(),
            User.withUsername("boss").password(encoder.encode("rice-2026")).roles("USER", "ADMIN").build());
    }
}

record Order(int id, String owner, String item) {}

@Service
class OrderService {
    @PostAuthorize("returnObject.owner == authentication.name")    // only your own order
    public Order one(int id) { return new Order(id, id == 7 ? "rohan" : "asha", "tea"); }
}

@RestController
class ShopController {
    private final OrderService orders;
    ShopController(OrderService orders) { this.orders = orders; }

    @GetMapping("/prices") String prices() { return "tea 80 "; }
    @GetMapping("/orders") String orders(Principal me) { return "Orders of " + me.getName(); }
    @GetMapping("/orders/{id}") Order one(@PathVariable int id) { return orders.one(id); }
    @GetMapping("/admin/report") String report() { return "Sold for 9,000 taka"; }
}`,"Allowing everything and blocking single pages. A new page is then open by mistake. Block all, then open.","সব খুলে একটা একটা বন্ধ করা। নতুন পাতা ভুলে খোলা থাকে। সব বন্ধ করে তারপর খুলুন।","What is the difference between 401 and 403?","401 আর 403-এর পার্থক্য কী?","401: I do not know you. 403: I know you, but you may not.","401: আপনাকে চিনি না। 403: চিনি, কিন্তু অনুমতি নেই।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s -w '%{http_code}' localhost:8080/prices\", \"curl -s -w '%{http_code}' localhost:8080/orders\", \"curl -s -w '%{http_code}' -u asha:wrong localhost:8080/orders\", \"curl -s -u asha:tea-2026 localhost:8080/orders\", \"curl -s -w '%{http_code}' -u asha:tea-2026 localhost:8080/admin/report\", \"curl -s -u boss:rice-2026 localhost:8080/admin/report\", \"curl -s -u asha:tea-2026 localhost:8080/orders/9\", \"curl -s -w '%{http_code}' -u asha:tea-2026 localhost:8080/orders/7\", deps=(\"web\",\"security\"))"}],
["JWT: a signed ticket · JWT: সই করা ticket","After the login the user gets a signed token. He shows it with each request, and no session is stored.","Login-এর পরে user সই করা token পায়। প্রতি request-এ দেখায়, session রাখতে হয় না।","A festival wristband. The guards need no list; they see at once if it is real and for which day.","Festival-এর band। দারোয়ানের তালিকা লাগে না; দেখেই বোঝে আসল কি না, কোন দিনের।",r`package shop;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Configuration
class SecurityConfig {
    private final SecretKey key;
    SecurityConfig(@Value("${"$"}{JWT_KEY}") String text) { key = new SecretKeySpec(text.getBytes(StandardCharsets.UTF_8), "HmacSHA256"); }

    @Bean
    SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.POST, "/login").permitAll()
                .requestMatchers("/admin/**").hasAuthority("SCOPE_admin")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))        // checks each token
            .csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }
    @Bean JwtEncoder encoder() { return new NimbusJwtEncoder(new ImmutableSecret<>(key)); }
    @Bean JwtDecoder decoder() { return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build(); }
    @Bean PasswordEncoder passwords() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
}

@RestController
class LoginController {
    private final JwtEncoder tokens; private final PasswordEncoder passwords; private final String stored;
    LoginController(JwtEncoder tokens, PasswordEncoder passwords) {
        this.tokens = tokens; this.passwords = passwords;
        this.stored = passwords.encode("tea-2026");                             // real life: from the users table
    }

    @PostMapping("/login")
    ResponseEntity<String> login(@RequestParam String name, @RequestParam String password) {
        boolean right = passwords.matches(password, stored) && name.equals("asha");
        if (!right) return ResponseEntity.status(401).body("Name or password is wrong");
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer("shop").subject(name).claim("scope", List.of("orders"))
            .issuedAt(now).expiresAt(now.plus(Duration.ofMinutes(15))).build();
        return ResponseEntity.ok(tokens.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue());
    }

    @GetMapping("/me") String me(@AuthenticationPrincipal Jwt token) { return "You are " + token.getSubject() + ", you may: " + token.getClaimAsStringList("scope"); }
    @GetMapping("/admin") String admin() { return "secret report"; }
}`,"Putting secrets into the token. Everybody can read it; only changing it is impossible.","Token-এ গোপন কিছু রাখা। সবাই পড়তে পারে; শুধু বদলানো অসম্ভব।","What do you do if a token is stolen?","Token চুরি হলে কী করবেন?","Keep the life short, 15 minutes. A refresh token in the database can be blocked.","আয়ু ছোট রাখুন, 15 মিনিট। Database-এর refresh token বন্ধ করা যায়।",{"lang": "java", "note": ["The key comes from the environment variable JWT_KEY (32 letters or more).", "Key আসে JWT_KEY environment variable থেকে (32 অক্ষর বা বেশি)।"], "check": "from java_lab import *\nspring(\"curl -s -o /dev/null -w '%{http_code}' localhost:8080/me\", \"T=$(curl -s -X POST 'localhost:8080/login?name=asha&password=tea-2026'); echo ${T:0:20}... #! curl -s -X POST 'localhost:8080/login?name=asha&password=tea-2026' > /tmp/t; head -c 20 /tmp/t; echo ...\", \"echo $T | cut -d. -f2 | base64 -d #! python3 -c \\\"import base64,re;p=open('/tmp/t').read().split('.')[1];print(re.sub(r'\\\\d{10}','<time>',base64.urlsafe_b64decode(p+'==').decode()))\\\"\", \"curl -s -H \\\"Authorization: Bearer $T\\\" localhost:8080/me #! curl -s -H \\\"Authorization: Bearer $(cat /tmp/t)\\\" localhost:8080/me\", \"curl -s -o /dev/null -w '%{http_code}' -H \\\"Authorization: Bearer ${T}x\\\" localhost:8080/me #! curl -s -o /dev/null -w '%{http_code}' -H \\\"Authorization: Bearer $(cat /tmp/t)x\\\" localhost:8080/me\", \"curl -s -o /dev/null -w '%{http_code}' -H \\\"Authorization: Bearer $T\\\" localhost:8080/admin #! curl -s -o /dev/null -w '%{http_code}' -H \\\"Authorization: Bearer $(cat /tmp/t)\\\" localhost:8080/admin\", deps=(\"web\",\"security\",\"jwt\"), settings={\"JWT_KEY\": \"a-long-key-only-for-this-lesson-32+\"})"}],
["Call other services safely · অন্য service নিরাপদে ডাকা","Describe the other service as an interface. Spring makes the client. @Retryable tries again, a limit protects both sides.","অন্য service-কে interface হিসেবে লিখুন। Client Spring বানায়। @Retryable আবার চেষ্টা করে, সীমা দুই পাশ বাঁচায়।","You send a boy to the post office. He knows the way, and if it is closed he comes back in ten minutes.","ছেলেটাকে post office পাঠান। সে পথ চেনে, বন্ধ থাকলে দশ মিনিট পরে আবার যায়।",r`// === application.yml
spring.http.serviceclient.stock:
  base-url: http://localhost:8080
  connect-timeout: 500ms
  read-timeout: 1s
// === App.java
package shop;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.resilience.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@EnableResilientMethods
@ImportHttpServices(group = "stock", types = StockClient.class)
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

record Stock(String item, int left) {}

@HttpExchange("/stock")
interface StockClient {                                          // no code: Spring writes it
    @GetExchange("/{item}") Stock get(@PathVariable String item);
}

@Service
class StockService {
    private final StockClient client;
    StockService(StockClient client) { this.client = client; }

    @Retryable(includes = {HttpServerErrorException.class, ResourceAccessException.class}, maxRetries = 3, delay = 100, multiplier = 2, jitter = 20)
    @ConcurrencyLimit(20)
    public Stock get(String item) {
        System.out.println("APP asking for " + item);
        return client.get(item);
    }
}

@RestController
class BuyController {
    private final StockService stock;
    BuyController(StockService stock) { this.stock = stock; }

    @GetMapping("/buy/{item}")
    String buy(@PathVariable String item) {
        try {
            return "Bought, left: " + (stock.get(item).left() - 1);
        } catch (HttpClientErrorException.NotFound e) {
            return "We do not have " + item;
        } catch (RestClientException e) {
            return "We will tell you later (" + e.getClass().getSimpleName() + ")";      // plan B
        }
    }
}

@RestController
class OtherService {
    private final AtomicInteger tea = new AtomicInteger();
    @GetMapping("/stock/{item}")
    ResponseEntity<Stock> stock(@PathVariable String item) {
        return switch (item) {
            case "tea" -> tea.incrementAndGet() <= 2 ? ResponseEntity.status(503).build() : ResponseEntity.ok(new Stock("tea", 5));
            case "oil" -> ResponseEntity.status(500).build();
            default -> ResponseEntity.notFound().build();
        };
    }
}`,"Retrying a payment without an idempotency key. The customer pays twice.","Idempotency key ছাড়া payment আবার পাঠানো। Customer দুইবার টাকা দেয়।","Which errors are worth a retry?","কোন error-এ আবার চেষ্টা করা যায়?","Timeouts and 5xx. A 400 stays wrong however often you send it.","Timeout আর 5xx। 400 যতবারই পাঠান ভুলই থাকে।",{"lang": "java", "note": ["/stock plays the other service in the same app. It fails twice for tea and always for oil.", "একই app-এর /stock অন্য service সাজে। tea-তে দুইবার ব্যর্থ, oil-এ সবসময়।"], "check": "from java_lab import *\nspring(\"curl -s localhost:8080/buy/tea\", \"curl -s localhost:8080/buy/gold\", \"curl -s localhost:8080/buy/oil\", deps=(\"web\",\"restclient\"))"}],
["Cache, events and nightly jobs · Cache, event ও রাতের কাজ","@Cacheable remembers results. Events tell other parts that something happened. @Scheduled runs by the clock.","@Cacheable ফল মনে রাখে। Event অন্য অংশকে জানায় কিছু হয়েছে। @Scheduled ঘড়ি ধরে চলে।","A shopkeeper who knows the price by heart, rings a bell at each sale, and counts the money every evening.","দোকানি দাম মুখস্থ জানে, প্রতি বিক্রিতে ঘণ্টা বাজায়, রোজ সন্ধ্যায় টাকা গোনে।",r`package shop;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.*;
import org.springframework.context.*;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@EnableCaching @EnableAsync @EnableScheduling
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Service
class PriceService {
    private final Map<String, Integer> slowTable = new ConcurrentHashMap<>(Map.of("tea", 80));

    @Cacheable("prices")
    public Integer price(String item) { System.out.println("APP reading the slow table"); return slowTable.get(item); }

    @CacheEvict(cacheNames = "prices", key = "#item")
    public void change(String item, int taka) { slowTable.put(item, taka); }
}

record OrderPlaced(String item) {}                                  // it happened, in the past tense

@Component
class AfterOrder {
    final AtomicInteger today = new AtomicInteger();

    @Async @EventListener
    void mail(OrderPlaced e) throws InterruptedException { Thread.sleep(300); System.out.println("APP mail sent for " + e.item()); }

    @EventListener
    void count(OrderPlaced e) { today.incrementAndGet(); }

    @Scheduled(cron = "${"$"}{shop.report:0 0 22 * * *}", zone = "Asia/Dhaka")     // every day at 22:00
    void report() { if (today.get() > 0) System.out.println("APP report: " + today.getAndSet(0) + " orders today"); }
}

@RestController
class ShopController {
    private final PriceService prices; private final ApplicationEventPublisher events;
    ShopController(PriceService prices, ApplicationEventPublisher events) { this.prices = prices; this.events = events; }

    @GetMapping("/price/{item}") String price(@PathVariable String item) { return item + " " + prices.price(item) + "\n"; }
    @PutMapping("/price/{item}/{taka}") void change(@PathVariable String item, @PathVariable int taka) { prices.change(item, taka); }
    @PostMapping("/order/{item}") String order(@PathVariable String item) { events.publishEvent(new OrderPlaced(item)); return "Thank you"; }
}`,"Changing the data and forgetting @CacheEvict. Customers see the old price for days.","Data বদলে @CacheEvict ভোলা। Customer দিনের পর দিন পুরোনো দাম দেখে।","Three servers run the same @Scheduled job. What happens?","তিন server একই @Scheduled job চালায়। কী হয়?","It runs three times. Use a lock in the database (ShedLock) for that.","তিনবার চলে। তার জন্য database-এ lock (ShedLock) নিন।",{"lang": "java", "check": "from java_lab import *\nspring(\"curl -s localhost:8080/price/tea; curl -s localhost:8080/price/tea\", \"curl -s -X PUT localhost:8080/price/tea/90; curl -s localhost:8080/price/tea\", \"curl -s -X POST localhost:8080/order/tea\", \"sleep 1\", deps=(\"web\",\"cache\"), settings={\"SHOP_REPORT\": \"*/2 * * * * *\"})"}],
["Messages with RabbitMQ · RabbitMQ দিয়ে message","One app drops a message into a queue, another one takes it when it has time. If the reader is down, the message waits.","এক app queue-তে message ফেলে, আরেকজন সময় পেলে নেয়। পড়ার জন বন্ধ থাকলে message অপেক্ষা করে।","A letter box in place of a phone call. Nobody must be at home when you post the letter.","Phone-এর বদলে চিঠির বাক্স। চিঠি ফেলার সময় কারও বাড়ি থাকা লাগে না।",r`// === application.yml
spring.rabbitmq:
  host: localhost
  listener.simple:
    default-requeue-rejected: false      # do not turn in a circle
    retry: { enabled: true, max-retries: 2, initial-interval: 200ms }
// === App.java
package shop;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean Queue orders() { return QueueBuilder.durable("orders").deadLetterExchange("").deadLetterRoutingKey("orders.dead").build(); }
    @Bean Queue dead() { return QueueBuilder.durable("orders.dead").build(); }
    @Bean MessageConverter json() { return new JacksonJsonMessageConverter(); }
}

record OrderPlaced(int id, String item) {}

@RestController
class OrderController {
    private final RabbitTemplate rabbit;
    OrderController(RabbitTemplate rabbit) { this.rabbit = rabbit; }

    @PostMapping("/order")
    String order(@RequestParam int id, @RequestParam String item) {
        rabbit.convertAndSend("orders", new OrderPlaced(id, item));
        return "Order taken";
    }
}

@Component
class Packing {                                       // in real life a separate app
    private final Set<Integer> done = ConcurrentHashMap.newKeySet();

    @RabbitListener(queues = "orders", concurrency = "2")
    void pack(OrderPlaced e) {
        if (!done.add(e.id())) { System.out.println("APP " + e.id() + " was packed already"); return; }
        if (e.item().equals("broken")) { done.remove(e.id()); System.out.println("APP " + e.id() + " fails"); throw new IllegalStateException("no such item"); }
        System.out.println("APP packed " + e.id() + " " + e.item());
    }

    @RabbitListener(queues = "orders.dead")
    void sick(OrderPlaced e) { System.out.println("APP a person must look at " + e.id()); }
}`,"Throwing an exception for ever. The same bad message comes back again and again. Give it a dead letter queue.","বারবার exception। একই খারাপ message ফিরতেই থাকে। Dead letter queue দিন।","Can the same message come twice?","একই message দুইবার আসতে পারে?","Yes. Note the id of what is done and skip it the second time.","হ্যাঁ। যা হয়েছে তার id লিখুন, দ্বিতীয়বার বাদ দিন।",{"lang": "java", "check": "from java_lab import *\nsubprocess.run(\"docker start rq >/dev/null; for i in $(seq 40); do docker exec rq rabbitmqctl await_startup >/dev/null 2>&1 && break; sleep 1; done; for q in orders orders.dead; do docker exec rq rabbitmqctl delete_queue $q >/dev/null 2>&1; done\", shell=True)\nspring(\"curl -s -X POST 'localhost:8080/order?id=1&item=tea'\", \"curl -s -X POST 'localhost:8080/order?id=1&item=tea'    # the same again\", \"curl -s -X POST 'localhost:8080/order?id=2&item=broken'\", \"sleep 2\", deps=(\"web\",\"rabbit\"))"}],
["Health, numbers and a clean stop · স্বাস্থ্য, সংখ্যা ও ভদ্রভাবে থামা","Actuator adds pages that tell machines how the app is: is it alive, is it ready, how many errors?","Actuator এমন পাতা যোগ করে যা যন্ত্রকে app-এর অবস্থা বলে: বেঁচে আছে, তৈরি, কত error?","The instrument panel of a car. You do not open the bonnet to see how much petrol is left.","গাড়ির dashboard। তেল কত আছে দেখতে bonnet খোলেন না।",r`// === application.yml
server.shutdown: graceful                       # finish open requests first
spring:
  lifecycle.timeout-per-shutdown-phase: 20s
  threads.virtual.enabled: true                 # one light thread for each request
management:
  endpoints.web.exposure.include: health, metrics
  endpoint.health:
    probes.enabled: true
    show-details: never
    group.readiness.include: readinessState, bank
// === App.java
package shop;

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.health.contributor.*;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Component
class BankHealthIndicator implements HealthIndicator {      // the name becomes "bank"
    volatile boolean up = true;
    public Health health() { return up ? Health.up().build() : Health.down().withDetail("why", "no line to the bank").build(); }
}

@RestController
class PayController {
    private final MeterRegistry numbers; private final BankHealthIndicator bank;
    PayController(MeterRegistry numbers, BankHealthIndicator bank) { this.numbers = numbers; this.bank = bank; }

    @GetMapping("/pay")
    String pay(@RequestParam int taka) {
        String result = taka > 0 ? "ok" : "refused";
        numbers.counter("shop.payments", "result", result).increment();
        if (taka > 0) numbers.summary("shop.payment.taka").record(taka);
        return result + " ";
    }
    @PostMapping("/bank-down") void down() { bank.up = false; }
}`,"Opening all actuator pages to the internet. /env and /heapdump show secrets.","Actuator-এর সব পাতা internet-এ খোলা। /env আর /heapdump গোপন জিনিস দেখায়।","What is the difference between live and ready?","Live আর ready-র পার্থক্য কী?","Not live: start me again. Not ready: send nobody for the moment.","Live নয়: আবার চালাও। Ready নয়: এখন কাউকে পাঠিও না।",{"lang": "java", "check": "from java_lab import *\nspring(\"for i in 1 2 3; do curl -s 'localhost:8080/pay?taka=100'; done; curl -s 'localhost:8080/pay?taka=-1'\", \"curl -s localhost:8080/actuator/health/readiness\", \"curl -s -X POST localhost:8080/bank-down; curl -s -w ' %{http_code}' localhost:8080/actuator/health/readiness\", \"curl -s localhost:8080/actuator/health/liveness\", \"curl -s localhost:8080/actuator/metrics/shop.payments?tag=result:ok | grep -o '\\\"measurements.*COUNT[^]]*]'\", \"curl -s -o /dev/null -w '%{http_code}' localhost:8080/actuator/env\", deps=(\"web\",\"actuator\"))"}],
["Spring AI 1: talk to a model · Spring AI ১: model-এর সাথে কথা","Spring AI connects your Java app with a language model. ChatClient sends the question; the answer comes as text or as a record.","Spring AI আপনার Java app-কে language model-এর সাথে জোড়ে। ChatClient প্রশ্ন পাঠায়; উত্তর আসে text বা record হয়ে।","A new assistant at the desk. You tell him his role once, and then you give him letters to sort.","টেবিলে নতুন সহকারী। একবার তার ভূমিকা বলেন, তারপর চিঠি গোছাতে দেন।",r`// === application.yml
spring.ai.ollama:
  base-url: http://localhost:11434
  chat:
    model: qwen3:4b
    temperature: 0.2          # low = calm and nearly always the same
// === pom.xml
<!-- library: org.springframework.ai:spring-ai-starter-model-ollama and spring-ai-session-advisor, versions from spring-ai-bom 2.1.1 -->
// === App.java
package shop;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.*;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean SessionService sessions() {                            // keeps the talks; live: in a database
        return DefaultSessionService.builder().sessionRepository(InMemorySessionRepository.builder().build()).build();
    }
}

enum Mood { HAPPY, ANGRY }
record Review(String item, Mood mood, boolean answerToday) {}

@RestController
class AiController {
    private final ChatClient ai;
    private final SessionService sessions;

    AiController(ChatClient.Builder builder, SessionService sessions) {
        this.ai = builder.defaultSystem("You help in a small shop. Answer in one short sentence.").build();
        this.sessions = sessions;
    }

    @GetMapping("/ask")
    String ask(@RequestParam String q) {
        return ai.prompt().user(q).call().content();
    }

    @PostMapping("/review")
    Review review(@RequestBody String text) {
        return ai.prompt()
            .user(u -> u.text("Read this review: {text}").param("text", text))
            .call().entity(Review.class);                        // JSON in, record out
    }

    @GetMapping("/chat")
    String chat(@RequestParam String user, @RequestParam String q) {
        return ai.prompt().user(q)
            .advisors(SessionAdvisors.builder(sessions).build())
            .advisors(SessionAdvisors.session(user))             // its own memory for each user
            .call().content();
    }
}`,"Writing the API key into the code. Take it from an environment variable.","API key code-এ লেখা। Environment variable থেকে নিন।","Why ask for a record and not for text?","Text না চেয়ে record চাই কেন?","Your code can go on working with fields. A sentence cannot be put into an if.","Field নিয়ে code এগোতে পারে। বাক্য দিয়ে if লেখা যায় না।",{"lang": "java", "note": ["Here a small stand-in plays the model, so the lesson runs without a big download. The Java code is the real one: install Ollama, run 'ollama pull qwen3:4b', and the words come from a real model. For OpenAI, Anthropic or Google only the starter and the key change.", "এখানে ছোট একটা বদলি model সাজে, তাই বড় download লাগে না। Java code আসল: Ollama install করে 'ollama pull qwen3:4b' চালান, তখন উত্তর আসল model দেবে। OpenAI, Anthropic বা Google-এ শুধু starter আর key বদলায়।"], "check": "from java_lab import *\nai(\"curl -s 'localhost:8080/ask?q=What+is+Spring+Boot'\", \"curl -s localhost:8080/review -H 'Content-Type: text/plain' -d 'The burger was cold and came late'\", \"curl -s localhost:8080/review -H 'Content-Type: text/plain' -d 'Good tea, thank you'\", \"curl -s 'localhost:8080/chat?user=7&q=Hello,+I+am+Asha'; echo; curl -s 'localhost:8080/chat?user=7&q=What+is+my+name'; echo; curl -s 'localhost:8080/chat?user=8&q=What+is+my+name'\", deps=(\"web\",\"ollama\",\"session\"))"}],
["Spring AI 2: give the model tools · Spring AI ২: model-কে tool দেওয়া","A tool is a Java method which the model may ask for. The model chooses, your code does the work.","Tool হলো এমন Java method যা model চাইতে পারে। Model বাছে, কাজ করে আপনার code।","A guest asks the waiter for the price. He does not guess; he looks it up in the kitchen.","অতিথি waiter-কে দাম জিজ্ঞেস করে। সে আন্দাজ করে না; রান্নাঘরে দেখে আসে।",r`package shop;

import java.util.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.tool.annotation.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

record Order(int id, String owner, String item, int taka, String state) {}

@Component
class OrderTools {
    private final Map<Integer, Order> orders = Map.of(
        7, new Order(7, "asha", "tea", 80, "on the way"),
        8, new Order(8, "asha", "phone", 25_000, "delivered"));

    @Tool(description = "Where is an order now? Gives item and state.")
    String orderState(@ToolParam(description = "number of the order") int id, ToolContext context) {
        return mine(id, context).map(o -> o.item() + " is " + o.state()).orElse("no such order");
    }

    @Tool(description = "Refund an order. Big sums wait for a person.")
    String refund(@ToolParam(description = "number of the order") int id, ToolContext context) {
        return mine(id, context).map(o -> o.taka() > 5_000 ? "waiting for a person to agree" : "refunded " + o.taka() + " taka").orElse("no such order");
    }

    private Optional<Order> mine(int id, ToolContext context) {          // the check is in Java
        System.out.println("APP tool looks for order " + id);
        return Optional.ofNullable(orders.get(id)).filter(o -> o.owner().equals(context.getContext().get("user")));
    }
}

@RestController
class HelpController {
    private final ChatClient ai;
    HelpController(ChatClient.Builder builder, OrderTools tools) { this.ai = builder.defaultTools(tools).build(); }

    @GetMapping("/help")
    String help(@RequestParam String user, @RequestParam String q) {     // real life: user from the login
        return ai.prompt().user(q).toolContext(Map.of("user", user)).call().content();
    }
}`,"A tool 'runSql'. The model can then do anything. Give small tools with one clear task.","'runSql' নামে tool। তখন model সব করতে পারে। এক কাজের ছোট tool দিন।","Who checks if the user may see this order?","User এই order দেখতে পারে কি না কে দেখে?","Your method, with the user of the request. Never the model.","আপনার method, request-এর user দিয়ে। Model কখনো নয়।",{"lang": "java", "note": ["The model is again played by the small stand-in.", "Model-এর জায়গায় আবার ছোট বদলি।"], "check": "from java_lab import *\nai(\"curl -s 'localhost:8080/help?user=asha&q=Where+is+my+order+7'\", \"curl -s 'localhost:8080/help?user=rohan&q=Where+is+my+order+7'\", \"curl -s 'localhost:8080/help?user=asha&q=Please+refund+order+7'\", \"curl -s 'localhost:8080/help?user=asha&q=Please+refund+order+8'\")"}],
["Spring AI 3: answers from your documents (RAG) · Spring AI ৩: নিজের document থেকে উত্তর (RAG)","RAG: first search the fitting pieces in your own papers, then let the model answer only from them.","RAG: আগে নিজের কাগজে মানানসই অংশ খোঁজা, তারপর শুধু তা থেকে model-কে উত্তর দিতে দেওয়া।","An exam with the book open. But first somebody opens the right page for you.","বই খুলে পরীক্ষা। তবে আগে কেউ ঠিক পাতাটা খুলে দেয়।",r`// === application.yml
spring.ai.ollama:
  chat.model: qwen3:4b
  embedding.model: nomic-embed-text
// === App.java
package shop;

import java.util.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.vectorstore.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean VectorStore store(EmbeddingModel model) { return SimpleVectorStore.builder(model).build(); }   // live: pgvector

    @Bean CommandLineRunner read(VectorStore store) {
        return a -> store.add(List.of(
            new Document("Delivery inside Dhaka takes 1 day. Delivery outside Dhaka takes 3 days.", Map.of("page", "delivery")),
            new Document("You can return clothes within 7 days. Opened food cannot be returned.", Map.of("page", "returns")),
            new Document("We open at 9 and close at 20. On Friday we open at 15.", Map.of("page", "opening"))));
    }
}

@RestController
class AskController {
    private final ChatClient ai; private final VectorStore store;
    private final SearchRequest rule = SearchRequest.builder().topK(2).similarityThreshold(0.25).build();

    AskController(ChatClient.Builder builder, VectorStore store) {
        this.store = store;
        this.ai = builder
            .defaultSystem("Answer only from the given text. If it is not there, say that you do not know.")
            .defaultAdvisors(QuestionAnswerAdvisor.builder(store).searchRequest(rule).build())
            .build();
    }

    @GetMapping("/ask") String ask(@RequestParam String q) { return ai.prompt().user(q).call().content(); }

    @GetMapping("/search")                                  // look at the search alone
    List<String> search(@RequestParam String q) {
        return store.similaritySearch(SearchRequest.from(rule).query(q).build()).stream()
            .map(d -> d.getMetadata().get("page") + " %.2f".formatted(d.getScore())).toList();
    }
}`,"Cutting documents into tiny pieces. The sentence is found, but its meaning stands in the one before.","Document খুব ছোট টুকরো করা। বাক্য পাওয়া যায়, কিন্তু অর্থ থাকে আগেরটায়।","The answer is not in the documents. What should come?","Document-এ উত্তর নেই। কী আসা উচিত?","'I do not know.' Check it with a test, not by hope.","'জানি না।' আশা নয়, test দিয়ে দেখুন।",{"lang": "java", "note": ["The stand-in compares words. A real embedding model also finds the same meaning in other words: 'nomic-embed-text' in Ollama.", "বদলিটা শব্দ মেলায়। আসল embedding model অন্য শব্দে একই অর্থও পায়: Ollama-তে 'nomic-embed-text'।"], "check": "from java_lab import *\nai(\"curl -s 'localhost:8080/ask?q=How+many+days+does+delivery+outside+Dhaka+take'\", \"curl -s 'localhost:8080/ask?q=Can+I+return+opened+food'\", \"curl -s 'localhost:8080/ask?q=Who+won+the+football+match'\", \"curl -s 'localhost:8080/search?q=delivery+outside+Dhaka'\", deps=(\"web\",\"ollama\",\"rag\"))"}],
["Spring AI 4: your app as an MCP server · Spring AI ৪: app-টাই MCP server","MCP is a common plug for AI tools. With @McpTool every AI app can use your Java methods.","MCP হলো AI tool-এর সাধারণ plug। @McpTool দিলে যেকোনো AI app আপনার Java method ব্যবহার করতে পারে।","USB: one plug, and any mouse fits any computer.","USB: এক plug, যেকোনো mouse যেকোনো computer-এ লাগে।",r`# === client.py
import asyncio
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

async def main():
    async with streamable_http_client("http://localhost:8080/mcp") as streams:
        async with ClientSession(streams[0], streams[1]) as session:
            await session.initialize()
            for t in (await session.list_tools()).tools:
                print("tool:", t.name, "-", t.description)
            for name, args in [("price", {"item": "tea"}), ("price", {"item": "gold"}), ("order", {"item": "tea", "count": 500})]:
                r = await session.call_tool(name, args)
                print(name, args, "->", r.content[0].text)

asyncio.run(main())
// === application.yml
spring.ai.mcp.server:
  name: asha-shop
  version: 1.0.0
  protocol: STREAMABLE              # the way of today; without it you get the old SSE
  instructions: Prices and orders of Asha Store
// === App.java
package shop;

import java.util.*;
import org.springframework.ai.mcp.annotation.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

@Component
class ShopTools {
    private final Map<String, Integer> prices = Map.of("tea", 80, "rice", 70);

    @McpTool(name = "price", description = "Price of one item in taka")
    public String price(@McpToolParam(description = "for example tea") String item) {
        Integer taka = prices.get(item.toLowerCase());
        return taka == null ? "We do not sell " + item + ". We have: " + new TreeSet<>(prices.keySet()) : item + " costs " + taka + " taka";
    }

    @McpTool(name = "order", description = "Order 1 to 20 pieces of an item")
    public String order(@McpToolParam(description = "the item") String item, @McpToolParam(description = "how many, 1 to 20") int count) {
        if (count < 1 || count > 20) return "Refused: only 1 to 20 pieces";
        if (!prices.containsKey(item)) return "Refused: we do not sell " + item;
        return "Ordered " + count + " " + item + ", " + count * prices.get(item) + " taka";
    }
}`,"Putting such a server on the internet without a login. Everybody could then call your tools.","Login ছাড়া এমন server internet-এ রাখা। তখন সবাই আপনার tool ডাকতে পারে।","What is the difference between @Tool and @McpTool?","@Tool আর @McpTool-এর পার্থক্য কী?","@Tool is for the model inside your app. @McpTool offers it to other programs.","@Tool আপনার app-এর ভেতরের model-এর জন্য। @McpTool অন্য program-কে দেয়।",{"lang": "java", "note": ["The client is written in Python on purpose: MCP does not care about the language.", "Client ইচ্ছা করে Python-এ লেখা: MCP ভাষা দেখে না।"], "check": "from java_lab import *\npathlib.Path(\"/tmp/java-lab/client.py\").write_text(lesson().split(\"# === client.py\\n\")[1].split(\"// === \")[0])\nai(\"python client.py #! PYTHONWARNINGS=ignore python3 /tmp/java-lab/client.py 2>&1\", deps=(\"web\",\"mcp\"))"}],
  ],
  job: [
["Pack it with Docker · Docker-এ প্যাক করা","Build the jar, split it into layers, and put it into a small image that runs as a normal user.","Jar build করুন, layer-এ ভাগ করুন, আর সাধারণ user হয়ে চলা ছোট image-এ রাখুন।","Moving house: books, kitchen, clothes in separate boxes. If only the clothes change, you repack one box.","বাসা বদল: বই, রান্নাঘর, কাপড় আলাদা বাক্সে। শুধু কাপড় বদলালে এক বাক্স আবার গোছান।",r`// === App.java
package shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@RestController
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
    @GetMapping("/hello") String hello() { return "Hello from the container, " + Runtime.getRuntime().maxMemory() / 1024 / 1024 + " MB for Java"; }
}
# === Dockerfile
FROM eclipse-temurin:25-jdk AS unpack
WORKDIR /x
COPY target/app.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination out

FROM eclipse-temurin:25-jdk
WORKDIR /app
RUN useradd --system shop
COPY --from=unpack /x/out/dependencies/ ./
COPY --from=unpack /x/out/spring-boot-loader/ ./
COPY --from=unpack /x/out/snapshot-dependencies/ ./
COPY --from=unpack /x/out/application/ ./
USER shop
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "app.jar"]
# === compose.yaml
services:
  api:
    build: .
    image: shop-api
    ports: ["8085:8080"]
    mem_limit: 512m
    healthcheck:
      test: ["CMD", "bash", "-c", "exec 3<>/dev/tcp/localhost/8080"]
      interval: 2s
      retries: 30`,"Copying the entire jar as one layer. Each small change then sends 40 MB again.","পুরো jar এক layer-এ। ছোট বদলেও আবার 40 MB যায়।","How much memory does Java take in a container?","Container-এ Java কত memory নেয়?","A quarter of the limit. Say it yourself with MaxRAMPercentage.","সীমার চার ভাগের এক ভাগ। MaxRAMPercentage দিয়ে নিজে বলুন।",{"lang": "java", "note": ["In the list of layers the two with 0 B are only settings. Your own code is the one with about 12 kB; the libraries below it stay where they are.", "Layer-এর তালিকায় 0 B দুইটা শুধু setting। আপনার নিজের code প্রায় 12 kB-রটা; নিচের library যেখানে আছে সেখানেই থাকে।"], "check": "from java_lab import *\ndocker(\"shop\", \"./mvnw package && docker compose up -d --build --wait #! docker compose up -d --build --wait >/dev/null 2>&1; docker compose ps --format '{{.Service}} {{.State}}'\", \"curl -s localhost:8085/hello\", \"docker compose exec api whoami\", \"docker history shop-api --format '{{.Size}}' #! docker history shop-api --format '{{.Size}}' | head -4 | sed 's/^/layer: /'\", deps=(\"web\",\"actuator\"))"}],
["When Spring does not start · Spring চালু না হলে","Spring says in plain words what is wrong. Look for 'Description' and 'Action' at the end.","Spring সাধারণ ভাষায় বলে কী ভুল। শেষে 'Description' আর 'Action' খুঁজুন।","The car shows 'door open'. Read the sign before you call the garage.","গাড়ি দেখায় 'দরজা খোলা'। Garage-এ phone-এর আগে লেখাটা পড়ুন।",r`// === application.yml
server.port: 0
---
spring.config.activate.on-profile: port
server.port: 9090               # another program already uses it
---
spring.config.activate.on-profile: setting
mail: { host: mail.shop.test, port: abc }
// === App.java
package shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.*;

@SpringBootApplication
@ConfigurationPropertiesScan
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }
}

class PriceService {}                                            // 1. @Service is missing

@Component @Profile("forgot-service")
class OrderService { OrderService(PriceService prices) {} }

@Component @Profile("circle") class Hen { Hen(Egg egg) {} }      // 3. who comes first?
@Component @Profile("circle") class Egg { Egg(Hen hen) {} }

@ConfigurationProperties("mail")
record MailSettings(String host, int port) {}                    // 4. a word where a number belongs`,"Copying the first red line into Google. The reason stands at the bottom.","প্রথম লাল লাইন Google-এ দেওয়া। কারণ থাকে নিচে।","Which bean is missing most often in the beginning?","শুরুতে কোন bean সবচেয়ে বেশি হারায়?","Your own: the class has no @Service, or it lies outside the package of App.","আপনার নিজেরটা: class-এ @Service নেই, বা App-এর package-এর বাইরে।",{"lang": "java", "note": ["One app, started with four profiles. Each profile contains one classic mistake.", "এক app, চার profile-এ চালানো। প্রতি profile-এ একটা পরিচিত ভুল।"], "check": "from java_lab import *\nstart_errors([\"forgot-service\", \"port\", \"circle\", \"setting\"])"}],
["From Spring Boot 3 to 4 · Spring Boot 3 থেকে 4","Many tutorials show Boot 3. This list tells you what is called differently today.","অনেক tutorial-এ Boot 3। আজ কীসের নাম আলাদা, এই তালিকা বলে।","Street names changed after a rebuild. The shops are the same, but you need the new map.","রাস্তার নতুন নাম। দোকান একই, কিন্তু নতুন মানচিত্র লাগে।",r`Topic              Boot 3 (many tutorials)                    Boot 4 (this course)
Java               17 or newer                                17 or newer, 25 is best
Web library        spring-boot-starter-web                    spring-boot-starter-webmvc
AOP library        spring-boot-starter-aop                    spring-boot-starter-aspectj
Tokens (JWT)       ...-oauth2-resource-server                 ...-security-oauth2-resource-server
JSON               Jackson 2: com.fasterxml.jackson           Jackson 3: tools.jackson (annotations stay)
Fake in a test     @MockBean                                  @MockitoBean
@WebMvcTest from   ...boot.test.autoconfigure.web.servlet     ...boot.webmvc.test.autoconfigure
Test through HTTP  TestRestTemplate                           RestTestClient
Call a service     RestTemplate, Feign                        RestClient, @HttpExchange
Try again          library spring-retry                       @Retryable is inside Spring
Versions of an API write it yourself                          @GetMapping(version = "1.1") is inside
Fields             new: package jakarta.*                     jakarta.* (Boot 2 had javax.*)

Moving a real project
  1. First to the newest 3.5, and remove everything that is marked as deprecated
  2. Then change the parent version to 4.x and rename the starters
  3. Build, run all tests, read the start log
  4. OpenRewrite can do many of these changes by itself`,"Mixing blog code of three versions. Look at the date of an article first.","তিন version-এর blog code মেশানো। আগে লেখার তারিখ দেখুন।","Your company still uses Boot 3 or 2. Is it bad to have learned 4?","Company এখনো Boot 3 বা 2 চালায়। 4 শেখা কি ভুল হলো?","No. Controllers, services, JPA and security rules are written the same way.","না। Controller, service, JPA, security নিয়ম একইভাবে লেখা হয়।",{"lang": "text"}],
["Spring Boot interview practice · Spring Boot interview অনুশীলন","They ask how it works inside and what you do when it breaks. Answer with a case from your own project.","ভেতরে কীভাবে চলে আর ভাঙলে কী করেন, এটাই জিজ্ঞেস করে। নিজের project-এর ঘটনা দিয়ে উত্তর দিন।","A pilot is not asked where the button is but what he does when the lamp turns red.","পাইলটকে button কোথায় জিজ্ঞেস করে না, লাল বাতি জ্বললে কী করেন সেটাই করে।",r`What does @SpringBootApplication do?
   Three things: this class has settings, look for components here, switch on auto-configuration.
How does auto-configuration know what to do?
   It looks at the libraries and settings: "Is there a DataSource class? No bean of yours? Then I make one."
@Component, @Service, @Repository, @Controller?
   All make a bean. The names tell people the role. @Repository also translates database errors.
Why constructor injection and not @Autowired on a field?
   Fields can be final, a test can hand in a fake, and nothing is forgotten.
Why did @Transactional not work?
   Called from the same class, or method not public, or a checked exception. The proxy was not passed.
Filter, interceptor or AOP?
   Filter: every request, also before Spring. Interceptor: knows the controller method. AOP: any bean.
What is N+1 and how did you find it?
   One query for the list and one for each row. Seen in the SQL log, fixed with @EntityGraph.
The app is slow in live. What do you do?
   Look at p95 and errors, then the slowest endpoint, then its SQL. Change one thing, measure again.
How do you keep passwords safe?
   bcrypt for users. Secrets from the environment or a vault, never in Git.
Two users buy the last ticket. How do you prevent double selling?
   One UPDATE with a condition, or a unique key. Then a test with many threads.`,"Saying 'Spring does that by magic'. Name the thing: a proxy, a filter, auto-configuration.","'Spring জাদুতে করে' বলা। নাম বলুন: proxy, filter, auto-configuration।","What should you be able to draw on paper?","কাগজে কী আঁকতে পারা উচিত?","The way of a request: filters, security, dispatcher, interceptor, controller, service, database.","Request-এর পথ: filter, security, dispatcher, interceptor, controller, service, database।",{"lang": "text"}],
  ],
};
