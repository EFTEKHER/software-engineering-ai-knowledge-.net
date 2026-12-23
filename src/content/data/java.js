const r = String.raw;
export default {
  basic: [
["Your first Java program · প্রথম Java program","Java runs in banks, big websites and Android phones. You write a file, the JVM runs it, on any computer.","Bank, বড় website আর Android phone-এ Java চলে। আপনি file লেখেন, JVM সেটা যেকোনো computer-এ চালায়।","A play is written once. Any theatre with actors can perform it. The JVM is the theatre.","নাটক একবার লেখা হয়। যেকোনো মঞ্চে অভিনয় করা যায়। JVM সেই মঞ্চ।",r`void main() {
    IO.println("Hello from Java");
    IO.println("Version " + Runtime.version().feature());
    IO.println("2 + 3 = " + (2 + 3));
}

/* Older code looks like this. It does the same:
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java");
    }
} */`,"Thinking Java and JavaScript are the same. Only the names look alike.","Java আর JavaScript এক ভাবা। শুধু নামে মিল।","What do you install to write Java?","Java লিখতে কী install করবেন?","A JDK, version 25. It holds the compiler and the JVM.","JDK, version 25। এতে compiler আর JVM দুটোই আছে।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Variables and types · Variable ও type","A variable is a box with a name. In Java each box has a type and takes only this kind of thing.","Variable হলো নামওয়ালা বাক্স। Java-তে প্রতি বাক্সের type আছে, শুধু সেই জিনিসই ঢোকে।","Kitchen jars with labels: rice, sugar, salt. Nobody puts salt into the sugar jar.","রান্নাঘরের label লাগানো বয়াম: চাল, চিনি, লবণ। চিনির বয়ামে কেউ লবণ রাখে না।",r`import java.math.BigDecimal;

void main() {
    int cups = 3;                    // whole number
    double price = 12.5;             // number with a point
    boolean open = true;             // yes or no
    char grade = 'A';                // one letter
    String name = "Asha";            // text
    var city = "Dhaka";              // Java sees by itself: String
    final int MAX = 5;               // can never change

    cups = cups + 1;
    IO.println(name + " from " + city + ": " + cups * price + " taka");
    IO.println("open " + open + ", grade " + grade + ", max " + MAX);

    IO.println("7 / 2 = " + 7 / 2 + ", 7 / 2.0 = " + 7 / 2.0 + ", rest " + 7 % 2);
    IO.println("double:     " + (0.1 + 0.2));
    IO.println("BigDecimal: " + new BigDecimal("0.1").add(new BigDecimal("0.2")));
    IO.println("biggest int + 1 = " + (Integer.MAX_VALUE + 1));
}`,"Using double for money. 0.1 + 0.2 is not exactly 0.3. Use BigDecimal.","টাকার জন্য double। 0.1 + 0.2 ঠিক 0.3 নয়। BigDecimal নিন।","What is 7 / 2 in Java?","Java-তে 7 / 2 কত?","3, because both are whole numbers. Write 7 / 2.0 to get 3.5.","3, কারণ দুটোই পূর্ণ সংখ্যা। 3.5 পেতে 7 / 2.0 লিখুন।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Decide with if and switch · if ও switch দিয়ে সিদ্ধান্ত","if asks a yes/no question. switch chooses one of many ways.","if হ্যাঁ/না প্রশ্ন করে। switch অনেক পথের একটা বাছে।","At a crossing with one road you ask \"turn or not?\". At a big one you read the signs.","এক রাস্তার মোড়ে ভাবেন \"ঘুরব কি না\"। বড় মোড়ে সাইনবোর্ড পড়েন।",r`int fare(String zone, int age) {
    int full = switch (zone) {
        case "near"        -> 20;
        case "city"        -> 40;
        case "far", "airport" -> 100;
        default            -> throw new IllegalArgumentException("Unknown zone: " + zone);
    };
    if (age < 5) {
        return 0;
    } else if (age < 18 || age >= 65) {
        return full / 2;
    }
    return full;
}

void main() {
    IO.println("City, 30 years:    " + fare("city", 30));
    IO.println("Airport, 12 years: " + fare("airport", 12));
    IO.println("Far, 3 years:      " + fare("far", 3));

    String typed = new String("yes");
    IO.println("== says " + (typed == "yes") + ", equals says " + typed.equals("yes"));

    int stock = 0;
    IO.println(stock > 0 ? "In stock" : "Sold out");      // short if
}`,"Comparing text with ==. It compares the boxes, not the letters. Use equals.","Text == দিয়ে মেলানো। এতে বাক্স মেলে, অক্ষর নয়। equals ব্যবহার করুন।","What does && mean?","&& মানে কী?","Both must be true. || means at least one.","দুটোই সত্যি হতে হবে। || মানে অন্তত একটা।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Repeat with loops · Loop দিয়ে বারবার","for repeats a known number of times. while repeats as long as something is true.","for জানা সংখ্যকবার চলে। while কিছু সত্যি থাকা পর্যন্ত চলে।","Ten push-ups: you count, that is for. Eat until you are full: that is while.","দশটা বুকডন: গোনেন, এটা for। পেট ভরা পর্যন্ত খাওয়া: এটা while।",r`void main() {
    int total = 0;
    for (int day = 1; day <= 7; day++) {
        total += day * 10;
    }
    IO.println("Saved in a week: " + total);

    double money = 1000;
    int years = 0;
    while (money < 2000) {           // how long until it doubles?
        money *= 1.08;
        years++;
    }
    IO.println("Doubled after " + years + " years");

    String[] names = {"Asha", "", "Rohan", "STOP", "Mina"};
    for (String n : names) {
        if (n.isEmpty()) continue;   // skip this one
        if (n.equals("STOP")) break; // leave the loop
        IO.println("Hello " + n);
    }

    for (int row = 1; row <= 3; row++)
        IO.println("* ".repeat(row));
}`,"Forgetting to change the value in a while. It then runs for ever.","while-এ মান বদলাতে ভোলা। তখন চিরকাল চলে।","How often does for (int i = 0; i < 5; i++) run?","for (int i = 0; i < 5; i++) কতবার চলে?","Five times, with i from 0 to 4.","পাঁচবার, i 0 থেকে 4।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Methods · Method","A method is a small machine with a name. You put something in, and it gives something back.","Method হলো নামওয়ালা ছোট যন্ত্র। কিছু দেন, সে কিছু ফেরত দেয়।","A juice machine: fruit in, juice out. You need not know how it works inside.","Juice machine: ফল ঢোকে, juice বের হয়। ভেতরে কী হয় জানতে হয় না।",r`double withVat(double price) {
    return withVat(price, 0.075);
}

double withVat(double price, double rate) {      // same name, more inputs
    return price * (1 + rate);
}

int sum(int... numbers) {                        // as many as you like
    int s = 0;
    for (int n : numbers) s += n;
    return s;
}

long factorial(int n) {                          // calls itself
    return n <= 1 ? 1 : n * factorial(n - 1);
}

void addOne(int number) { number++; }
void addOne(int[] box) { box[0]++; }

void main() {
    IO.println("VAT 7.5%: " + withVat(100));
    IO.println("VAT 5%:  " + withVat(100, 0.05));
    IO.println("Sum: " + sum(4, 5, 6) + ", empty: " + sum());
    IO.println("5! = " + factorial(5));

    int a = 1;
    int[] b = {1};
    addOne(a);
    addOne(b);
    IO.println("a = " + a + ", b = " + b[0]);
}`,"One method that reads, calculates and prints. Give each job its own method.","এক method-এ পড়া, হিসাব, দেখানো। প্রতি কাজের আলাদা method দিন।","What does void mean?","void মানে কী?","The method gives nothing back. It only does something.","Method কিছু ফেরত দেয় না। শুধু কাজ করে।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Work with text · Text নিয়ে কাজ","A String is text. It never changes: each change gives you a new String.","String হলো text। এটা কখনো বদলায় না: প্রতি বদলে নতুন String পাওয়া যায়।","A printed page. You cannot change it; you can only print a new one.","ছাপা পাতা। বদলানো যায় না; শুধু নতুন ছাপানো যায়।",r`void main() {
    String raw = "  asha.begum@Mail.com ";
    String email = raw.strip().toLowerCase();
    IO.println(email + " has " + email.length() + " letters");

    int at = email.indexOf('@');
    IO.println("user: " + email.substring(0, at) + ", site: " + email.substring(at + 1));
    IO.println("ends with .com? " + email.endsWith(".com"));

    String[] parts = "rice,oil,tea".split(",");
    IO.println(parts.length + " items: " + String.join(" + ", parts));

    IO.println("%-8s|%6.2f|%03d".formatted("Tea", 80.5, 7));

    String letter = """
            Dear %s,
            your order "%s" is on the way.
            """.formatted("Asha", "Rice 5 kg");
    IO.print(letter);

    var text = new StringBuilder();
    for (int i = 1; i <= 5; i++) text.append(i).append(i < 5 ? "-" : "");
    IO.println(text.reverse());
}`,"Writing name.trim(); alone. The result is thrown away. Write name = name.trim();","শুধু name.trim(); লেখা। ফল হারিয়ে যায়। লিখুন name = name.trim();","Which method tells how long a text is?","Text কত লম্বা, কোন method বলে?","length(). The first letter has the place 0.","length()। প্রথম অক্ষরের জায়গা 0।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Lists, sets and maps · List, set ও map","List: things in order. Set: each thing once. Map: find a value by its key.","List: ক্রমে সাজানো। Set: প্রতিটা একবার। Map: key দিয়ে মান খোঁজা।","A queue, a guest list without double names, and a phone book.","লাইন, এক নাম একবার থাকা অতিথি তালিকা, আর phone book।",r`import java.util.*;

void main() {
    List<String> cart = new ArrayList<>(List.of("tea", "rice", "oil"));
    cart.add("tea");
    cart.removeIf(x -> x.equals("oil"));
    IO.println(cart + ", first " + cart.getFirst() + ", size " + cart.size());

    Set<String> kinds = new TreeSet<>(cart);
    IO.println("Kinds: " + kinds);

    Map<String, Integer> price = new HashMap<>();
    price.put("tea", 80);
    price.put("rice", 70);
    int total = 0;
    for (String item : cart) total += price.getOrDefault(item, 0);
    IO.println("Total: " + total);

    Map<String, Integer> count = new TreeMap<>();
    for (String word : "to be or not to be".split(" "))
        count.merge(word, 1, Integer::sum);
    for (var e : count.entrySet())
        IO.println(e.getKey() + " x " + e.getValue());

    try {
        List.of(1, 2).add(3);
    } catch (UnsupportedOperationException e) {
        IO.println("List.of cannot be changed");
    }
}`,"Removing from a list inside a for-each loop. It throws ConcurrentModificationException. Use removeIf.","for-each-এর ভেতরে list থেকে মোছা। ConcurrentModificationException হয়। removeIf নিন।","You need to find a price by the product name. List or map?","Product-এর নাম দিয়ে দাম খুঁজবেন। List না map?","A map. It finds it at once, also among a million.","Map। দশ লাখের মাঝেও সাথে সাথে পায়।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Small project: shop bill · ছোট project: দোকানের bill","The user types items. The program checks each line, counts and prints a bill.","User item লেখে। Program প্রতি লাইন যাচাই করে, হিসাব করে bill দেখায়।","A good shopkeeper asks again kindly if he did not understand you.","ভালো দোকানি না বুঝলে নরম করে আবার জিজ্ঞেস করে।",r`import java.util.*;

record Line(String name, int price, int count) {
    int cost() { return price * count; }
}

Line read(String text) {
    String[] p = text.trim().split("\\s+");
    if (p.length != 3) throw new IllegalArgumentException("need: name price count");
    int price = Integer.parseInt(p[1]), count = Integer.parseInt(p[2]);
    if (price <= 0 || count <= 0) throw new IllegalArgumentException("numbers must be above 0");
    return new Line(p[0], price, count);
}

void main() {
    var bill = new ArrayList<Line>();
    IO.println("Type: name price count   (empty line = finish)");
    for (String text = IO.readln(); text != null && !text.isBlank(); text = IO.readln()) {
        try {
            bill.add(read(text));
        } catch (IllegalArgumentException e) {
            IO.println("  '" + text + "' is not right, " + e.getMessage());
        }
    }
    int sum = 0;
    for (Line l : bill) {
        IO.println("%-8s%2d x %4d = %5d".formatted(l.name(), l.count(), l.price(), l.cost()));
        sum += l.cost();
    }
    int discount = sum >= 1000 ? sum / 20 : 0;      // 5% from 1000 taka
    IO.println("Discount        %6d".formatted(discount));
    IO.println("TO PAY          %6d".formatted(sum - discount));
}`,"Letting the program crash on a typing mistake. Catch it and ask again.","লেখার ভুলে program crash হতে দেওয়া। ধরে আবার জিজ্ঞেস করুন।","Why are the items kept in a list and not only the total?","শুধু মোট নয়, item-গুলোও list-এ রাখি কেন?","We print them again at the end, and could remove one.","শেষে আবার ছাপি, আর একটা বাদও দেওয়া যায়।",{"lang": "java", "note": ["Typed: Rice 70 5, then a wrong line, then Oil 190 2, Tea 80 5 and an empty line.", "লেখা হয়েছে: Rice 70 5, একটা ভুল লাইন, তারপর Oil 190 2, Tea 80 5, আর খালি লাইন।"], "check": "from java_lab import *\njava(\"Rice 70 5\\nOil abc\\nOil 190 2\\nTea 80 5\\n\\n\")"}],
  ],
  mid: [
["Classes and objects · Class ও object","A class is a plan. An object is the thing built from it, with its own data and its own abilities.","Class হলো নকশা। Object হলো তা দিয়ে বানানো জিনিস, নিজের data আর নিজের ক্ষমতা নিয়ে।","One plan of a house, a hundred houses. Each has its own people inside.","এক বাড়ির নকশা, একশ বাড়ি। প্রতিটার ভেতরে নিজের মানুষ।",r`class Account {
    private static int nextNumber = 1001;      // one for the whole class
    private final int number;                  // one for each object
    private final String owner;
    private long taka;

    Account(String owner, long taka) {         // constructor: runs at new
        if (taka < 0) throw new IllegalArgumentException("Start with 0 or more");
        this.number = nextNumber++;
        this.owner = owner;
        this.taka = taka;
    }

    void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be above 0");
        taka += amount;
    }

    boolean withdraw(long amount) {
        if (amount <= 0 || amount > taka) return false;
        taka -= amount;
        return true;
    }

    long taka() { return taka; }

    @Override
    public String toString() { return number + " " + owner + ": " + taka + " taka"; }
}

void main() {
    var asha = new Account("Asha", 500);
    var rohan = new Account("Rohan", 0);
    asha.deposit(200);
    IO.println("Take 1000? " + asha.withdraw(1000));
    IO.println("Take 300?  " + asha.withdraw(300));
    rohan.deposit(300);
    IO.println(asha);
    IO.println(rohan);
}`,"Making all fields public. Then anybody can set the balance to a million.","সব field public রাখা। তখন যে কেউ balance দশ লাখ করতে পারে।","What does private mean?","private মানে কী?","Only code inside this class may touch it.","শুধু এই class-এর ভেতরের code ছুঁতে পারে।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Records and enums · Record ও enum","A record is a small class that only carries data. An enum is a fixed list of allowed values.","Record হলো শুধু data বহন করা ছোট class। Enum হলো অনুমোদিত মানের বাঁধা তালিকা।","A record is a filled-in form. An enum is the row of buttons in a lift: no other floors exist.","Record হলো পূরণ করা form। Enum হলো lift-এর button: অন্য তলা নেই।",r`import java.util.*;

enum State {
    NEW, PAID, SENT, CANCELLED;

    boolean canBecome(State next) {
        return switch (this) {
            case NEW -> next == PAID || next == CANCELLED;
            case PAID -> next == SENT;
            case SENT, CANCELLED -> false;
        };
    }
}

record Order(int id, String item, int taka, State state) {
    Order {                                    // checks before it is made
        if (taka <= 0) throw new IllegalArgumentException("Price must be above 0");
        item = item.strip();
    }

    Order to(State next) {
        if (!state.canBecome(next)) throw new IllegalStateException(state + " cannot become " + next);
        return new Order(id, item, taka, next);
    }
}

void main() {
    var a = new Order(1, " Tea ", 80, State.NEW);
    var paid = a.to(State.PAID);
    IO.println(a);
    IO.println(paid);
    IO.println("Same data is equal: " + a.equals(new Order(1, "Tea", 80, State.NEW)));
    try {
        paid.to(State.NEW);
    } catch (IllegalStateException e) {
        IO.println("Refused: " + e.getMessage());
    }
    IO.println("All states: " + Arrays.toString(State.values()));
}`,"Using text for a state: 'payed', 'Paid', 'paid '. One typing error and the order is lost. Use an enum.","অবস্থার জন্য text: 'payed', 'Paid', 'paid '। এক বানান ভুলে order হারায়। Enum নিন।","Can you change a field of a record later?","Record-এর field পরে বদলানো যায়?","No. You make a new record with the changed value.","না। বদলানো মান দিয়ে নতুন record বানান।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Interfaces and inheritance · Interface ও inheritance","An interface says what something can do. Classes say how. So you can swap one for another.","Interface বলে কী করতে পারে। Class বলে কীভাবে। তাই একটার জায়গায় আরেকটা বসানো যায়।","A power socket. Lamp, fan or charger: all fit, and the socket does not care which.","বিদ্যুতের socket। বাতি, পাখা, charger: সব লাগে, socket-এর কিছু যায় আসে না।",r`import java.util.*;

interface Payment {
    String name();
    long fee(long taka);

    default String pay(long taka) {                 // same for all
        return "%-6s %5d + %3d fee".formatted(name(), taka, fee(taka));
    }
}

class Cash implements Payment {
    public String name() { return "Cash"; }
    public long fee(long taka) { return 0; }
}

class Mobile implements Payment {
    public String name() { return "Mobile"; }
    public long fee(long taka) { return Math.round(taka * 0.0185); }
}

abstract class Card implements Payment {            // half finished
    protected final String last4;
    Card(String last4) { this.last4 = last4; }
    public String name() { return "*" + last4; }
}

class CreditCard extends Card {
    CreditCard(String last4) { super(last4); }
    public long fee(long taka) { return Math.max(10, taka / 50); }
    @Override public String pay(long taka) { return super.pay(taka) + ", pay next month"; }
}

void main() {
    List<Payment> ways = List.of(new Cash(), new Mobile(), new CreditCard("4411"));
    for (Payment p : ways) IO.println(p.pay(1000));

    Payment best = Collections.min(ways, Comparator.comparingLong(p -> p.fee(300)));
    IO.println("Cheapest for 300: " + best.name());
}`,"Long family trees with extends. Changing the grandmother breaks all grandchildren. Prefer interfaces.","extends দিয়ে লম্বা বংশ। দাদিকে বদলালে সব নাতি ভাঙে। Interface ভালো।","How many classes can a class extend? How many interfaces can it implement?","এক class কয়টা class extend করে? কয়টা interface implement করে?","One class. As many interfaces as it likes.","একটা class। Interface যত খুশি।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Exceptions · Exception","An exception says: I cannot go on. It flies up through the methods until somebody catches it.","Exception বলে: আর এগোতে পারছি না। কেউ না ধরা পর্যন্ত method বেয়ে উপরে ওড়ে।","A waiter who cannot solve a problem calls the manager. He does not hide it.","Waiter সমস্যা মেটাতে না পারলে manager-কে ডাকে। লুকায় না।",r`class NotEnoughMoney extends Exception {
    final long missing;
    NotEnoughMoney(long missing) {
        super("You need " + missing + " taka more");
        this.missing = missing;
    }
}

class Connection implements AutoCloseable {
    Connection() { IO.println("  open"); }
    void send(long taka) {
        if (taka == 13) throw new IllegalStateException("network is down");
        IO.println("  sent " + taka);
    }
    public void close() { IO.println("  close"); }
}

void pay(long balance, long taka) throws NotEnoughMoney {
    if (taka > balance) throw new NotEnoughMoney(taka - balance);
    try (var c = new Connection()) {        // is closed in any case
        c.send(taka);
    }
}

void main() {
    for (long taka : new long[]{50, 130, 13}) {
        IO.println("Pay " + taka);
        try {
            pay(100, taka);
        } catch (NotEnoughMoney e) {
            IO.println("  tell the user: " + e.getMessage());
        } catch (RuntimeException e) {
            IO.println("  log it and try later: " + e.getMessage());
        }
    }
}`,"An empty catch block. The error is gone, and you search for days.","খালি catch block। Error উধাও, আপনি দিনের পর দিন খোঁজেন।","When does finally run?","finally কখন চলে?","Always: after success and after an error.","সবসময়: সফল হলেও, error হলেও।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Generics · Generics","Generics let you write a class once for all types, and the compiler still watches the types.","Generics দিয়ে class একবার লেখেন সব type-এর জন্য, compiler তবু type পাহারা দেয়।","A lunch box fits any food. But once the label says 'rice', nobody puts soap in.","টিফিন বাক্সে যেকোনো খাবার ধরে। কিন্তু label-এ 'rice' লিখলে কেউ সাবান রাখে না।",r`import java.util.*;

record Result<T>(T value, String error) {
    static <T> Result<T> ok(T value) { return new Result<>(value, null); }
    static <T> Result<T> fail(String error) { return new Result<>(null, error); }
    boolean isOk() { return error == null; }
}

class Cache<K, V> {
    private final Map<K, V> box = new LinkedHashMap<>();
    private final int max;
    Cache(int max) { this.max = max; }
    void put(K key, V value) {
        box.put(key, value);
        if (box.size() > max) box.remove(box.keySet().iterator().next());
    }
    Optional<V> get(K key) { return Optional.ofNullable(box.get(key)); }
}

<T extends Comparable<T>> T biggest(List<T> list) {
    T best = list.getFirst();
    for (T x : list) if (x.compareTo(best) > 0) best = x;
    return best;
}

double sum(List<? extends Number> list) {
    double s = 0;
    for (Number n : list) s += n.doubleValue();
    return s;
}

Result<Integer> age(String text) {
    try { return Result.ok(Integer.parseInt(text)); }
    catch (NumberFormatException e) { return Result.fail("'" + text + "' is not a number"); }
}

void main() {
    IO.println(biggest(List.of(3, 9, 4)) + " and " + biggest(List.of("tea", "rice", "oil")));
    IO.println("Sums " + sum(List.of(1, 2)) + " and " + sum(List.of(1.5, 2.5)));
    for (String t : List.of("30", "x")) {
        var r = age(t);
        IO.println(r.isOk() ? "Age " + r.value() : "Error: " + r.error());
    }
    var cache = new Cache<String, Integer>(2);
    cache.put("tea", 80); cache.put("rice", 70); cache.put("oil", 190);
    IO.println("tea " + cache.get("tea") + ", oil " + cache.get("oil"));
}`,"Using List without <...>. Then anything can go in, and it crashes later.","<...> ছাড়া List। তখন যেকোনো কিছু ঢোকে, পরে crash হয়।","What does T stand for?","T মানে কী?","For a type that is chosen later, when somebody uses the class.","এমন type যা পরে, class ব্যবহারের সময় ঠিক হয়।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Lambdas and streams · Lambda ও stream","A lambda is a small method without a name. A stream sends a list through steps: filter, change, collect.","Lambda হলো নামহীন ছোট method। Stream একটা list-কে ধাপে ধাপে পাঠায়: ছাঁকা, বদলানো, জমা করা।","A conveyor belt in a factory: bad ones off, the rest painted, then packed.","কারখানার belt: খারাপগুলো বাদ, বাকিতে রং, তারপর প্যাকেট।",r`import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Sale(String city, String item, int taka) {}

void main() {
    var sales = List.of(
        new Sale("Dhaka", "tea", 400), new Sale("Khulna", "rice", 700),
        new Sale("Dhaka", "rice", 350), new Sale("Sylhet", "tea", 80),
        new Sale("Dhaka", "oil", 190), new Sale("Khulna", "tea", 160));

    int dhaka = sales.stream().filter(s -> s.city().equals("Dhaka")).mapToInt(Sale::taka).sum();
    IO.println("Dhaka: " + dhaka);

    List<String> big = sales.stream()
        .filter(s -> s.taka() >= 300)
        .sorted(Comparator.comparingInt(Sale::taka).reversed())
        .map(s -> s.item() + " " + s.taka())
        .toList();
    IO.println("Big ones: " + big);

    Map<String, Integer> byItem = sales.stream()
        .collect(Collectors.groupingBy(Sale::item, TreeMap::new, Collectors.summingInt(Sale::taka)));
    IO.println("By item: " + byItem);

    IO.println("Any over 1000? " + sales.stream().anyMatch(s -> s.taka() > 1000));
    IO.println("Cities: " + sales.stream().map(Sale::city).distinct().collect(Collectors.joining(", ")));

    Function<Integer, Integer> addVat = t -> t * 115 / 100;
    Predicate<Sale> isTea = s -> s.item().equals("tea");
    IO.println("Tea with VAT: " + sales.stream().filter(isTea).map(Sale::taka).map(addVat).toList());

    IO.println("Squares: " + IntStream.rangeClosed(1, 5).map(n -> n * n).boxed().toList());
}`,"Forgetting the last step. Without collect, sum or toList nothing happens at all.","শেষ ধাপ ভোলা। collect, sum বা toList না থাকলে কিছুই হয় না।","What is the difference between map and filter?","map আর filter-এর পার্থক্য কী?","map changes each one. filter decides who may stay.","map প্রতিটা বদলায়। filter ঠিক করে কে থাকবে।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["No more null crashes: Optional · null-এর crash আর নয়","null means nothing is there. Using it crashes. Optional says clearly: maybe there is a value, maybe not.","null মানে কিছু নেই। ব্যবহার করলে crash। Optional পরিষ্কার বলে: মান থাকতে পারে, না-ও পারে।","A gift box that may be empty. Shake it first, and only then unpack it.","খালি হতে পারে এমন উপহারের বাক্স। আগে ঝাঁকান, তারপর খুলুন।",r`import java.util.*;

record Address(String city) {}
record Customer(String name, Address address) {}

Map<String, Customer> all = Map.of(
    "017", new Customer("Asha", new Address("Dhaka")),
    "018", new Customer("Rohan", null));

Optional<Customer> find(String phone) {
    return Optional.ofNullable(all.get(phone));
}

String city(String phone) {
    return find(phone)
        .map(Customer::address)
        .map(Address::city)
        .map(String::toUpperCase)
        .orElse("unknown");
}

void main() {
    for (String phone : List.of("017", "018", "019"))
        IO.println(phone + " -> " + city(phone));

    find("017").ifPresent(c -> IO.println("Hello " + c.name()));

    try {
        find("019").orElseThrow(() -> new NoSuchElementException("No customer 019"));
    } catch (NoSuchElementException e) {
        IO.println(e.getMessage());
    }

    try {
        IO.println(all.get("018").address().city());
    } catch (NullPointerException e) {
        IO.println(e.getMessage());
    }
}`,"Calling get() without checking. That is the same crash with another name.","যাচাই ছাড়া get()। অন্য নামে একই crash।","Should a field or a parameter be an Optional?","Field বা parameter কি Optional হবে?","Better not. Use it for what a method gives back.","না হওয়াই ভালো। Method যা ফেরত দেয় তাতে ব্যবহার করুন।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Files, dates and money · File, তারিখ ও টাকা","Files reads and writes files. LocalDate is a day, Instant a moment. BigDecimal counts money exactly.","Files file পড়ে-লেখে। LocalDate একটা দিন, Instant একটা মুহূর্ত। BigDecimal টাকা ঠিক গোনে।","Three things on every office desk: a folder, a calendar and a cash box.","সব office-এর টেবিলে তিন জিনিস: folder, ক্যালেন্ডার, টাকার বাক্স।",r`import java.math.*;
import java.nio.file.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

void main() throws Exception {
    Path file = Files.createTempFile("sales", ".csv");
    Files.writeString(file, "day,taka\n2026-12-01,450.50\n2026-12-15,320.25\n2027-01-02,80.00\n");

    var sum = BigDecimal.ZERO;
    try (var lines = Files.lines(file)) {                    // also good for huge files
        for (String line : (Iterable<String>) lines.skip(1)::iterator) {
            String[] p = line.split(",");
            LocalDate day = LocalDate.parse(p[0]);
            if (day.getMonth() == Month.DECEMBER) sum = sum.add(new BigDecimal(p[1]));
        }
    }
    IO.println("December: " + sum);
    IO.println("One third: " + sum.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP));
    Files.delete(file);

    LocalDate start = LocalDate.of(2026, 12, 24), end = start.plusMonths(3).withDayOfMonth(1);
    IO.println("Loan ends " + end.format(DateTimeFormatter.ofPattern("d MMMM uuuu"))
        + ", " + ChronoUnit.DAYS.between(start, end) + " days, a " + end.getDayOfWeek());

    Instant sent = Instant.parse("2026-12-24T04:30:00Z");
    for (String zone : new String[]{"Asia/Dhaka", "Europe/London"})
        IO.println(zone + ": " + sent.atZone(ZoneId.of(zone)).toLocalTime());
}`,"Saving a time without its zone. 10:00 in Dhaka is not 10:00 in London. Save an Instant.","Zone ছাড়া সময় রাখা। Dhaka-র 10:00 আর London-এর 10:00 এক নয়। Instant রাখুন।","How do you compare two BigDecimals?","দুই BigDecimal কীভাবে মেলাবেন?","With compareTo. equals says 2.0 and 2.00 are different.","compareTo দিয়ে। equals-এ 2.0 আর 2.00 আলাদা।",{"lang": "java", "check": "from java_lab import *\njava()"}],
  ],
  adv: [
["Sealed types and pattern matching · Sealed type ও pattern matching","A sealed interface lists all its children. Then a switch can look at the kind and take the values out in one step.","Sealed interface সব সন্তানের নাম বলে দেয়। তখন switch এক ধাপেই ধরন দেখে আর মান বের করে।","The post office knows only letter, parcel and money order. Each has its own window, and none is forgotten.","Post office শুধু চিঠি, parcel আর money order চেনে। প্রতিটার নিজের জানালা, কোনোটা বাদ যায় না।",r`import java.util.*;

sealed interface Event permits Deposit, Withdraw, Transfer {}
record Deposit(String to, long taka) implements Event {}
record Withdraw(String from, long taka) implements Event {}
record Transfer(String from, String to, long taka) implements Event {}

String tell(Event e) {
    return switch (e) {
        case Deposit(String to, long taka) when taka > 100_000 -> "CHECK: " + to + " got " + taka;
        case Deposit(String to, long taka) -> to + " got " + taka;
        case Withdraw(String from, long taka) -> from + " took " + taka;
        case Transfer(String from, String to, _) when from.equals(to) -> "nothing happens";
        case Transfer(String from, String to, long taka) -> from + " sent " + taka + " to " + to;
    };
}

String kind(Object o) {
    return switch (o) {
        case null -> "nothing";
        case Integer i when i < 0 -> "a negative number";
        case Integer _ -> "a number";
        case String s -> "text with " + s.length() + " letters";
        case int[] a -> "an array of " + a.length;
        default -> o.getClass().getSimpleName();
    };
}

void main() {
    for (Event e : List.of(new Deposit("Asha", 500), new Deposit("Rohan", 900_000), new Withdraw("Asha", 200),
                           new Transfer("Asha", "Mina", 50), new Transfer("Mina", "Mina", 50)))
        IO.println(tell(e));
    for (Object o : new Object[]{-5, "tea", new int[]{1, 2}, null, 2.5})
        IO.println(kind(o));

    Object x = "Dhaka";
    if (x instanceof String s && s.length() > 3) IO.println(s.toUpperCase());
}`,"Writing default in such a switch. Then the compiler can no longer tell you what you forgot.","এমন switch-এ default লেখা। তখন compiler আর বলতে পারে না কী ভুলেছেন।","When do you use sealed types?","Sealed type কখন ব্যবহার করবেন?","When the kinds are known and few: results, events, messages.","ধরন জানা আর অল্প হলে: ফল, event, message।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Threads and virtual threads · Thread ও virtual thread","A thread is a worker. Virtual threads are very light workers: you can have a hundred thousand of them.","Thread একজন কর্মী। Virtual thread খুব হালকা কর্মী: এক লাখ রাখা যায়।","One waiter for each table is expensive when most guests are only reading the menu. Light waiters cost nothing while they wait.","বেশির ভাগ অতিথি menu পড়লে প্রতি টেবিলে এক waiter দামি। হালকা waiter অপেক্ষায় কিছু খরচ করে না।",r`import java.time.*;
import java.util.concurrent.*;
import java.util.stream.*;

int askDatabase(int id) throws InterruptedException {
    Thread.sleep(200);                    // plays the slow database
    return id * 2;
}

long run(ExecutorService pool, int jobs) throws Exception {
    Instant start = Instant.now();
    long sum = 0;
    try (pool) {
        var answers = IntStream.range(0, jobs).mapToObj(i -> pool.submit(() -> askDatabase(i))).toList();
        for (Future<Integer> a : answers) sum += a.get();
    }                                     // waits here until all are done
    IO.println("   sum " + sum);
    return Duration.between(start, Instant.now()).toMillis();
}

void main() throws Exception {
    Thread t = Thread.ofVirtual().name("helper").start(() ->
        IO.println("Hello from " + Thread.currentThread().getName() + ", virtual: " + Thread.currentThread().isVirtual()));
    t.join();

    IO.println("200 jobs, 20 normal threads");
    long normal = run(Executors.newFixedThreadPool(20), 200);
    IO.println("   about " + Math.round(normal / 1000.0) + " s");

    IO.println("10,000 jobs, one virtual thread for each");
    long light = run(Executors.newVirtualThreadPerTaskExecutor(), 10_000);
    IO.println("   under 2 s: " + (light < 2000));
}`,"Putting virtual threads into a pool. They are cheap: make a new one for each job.","Virtual thread pool-এ রাখা। এগুলো সস্তা: প্রতি কাজে নতুন বানান।","Do virtual threads make heavy calculations faster?","Virtual thread কি ভারী হিসাব দ্রুত করে?","No. They help when the program waits: for a database, a file, a network.","না। Program অপেক্ষা করলে সাহায্য করে: database, file, network।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Shared data without mistakes · ভাগের data-য় ভুল নয়","Two threads that change the same number can lose changes. Use an atomic number, a lock, or safe collections.","দুই thread একই সংখ্যা বদলালে কিছু বদল হারায়। Atomic সংখ্যা, lock বা নিরাপদ collection নিন।","Two people write into the same notebook at once. One line goes over the other.","দুজন একসাথে একই খাতায় লেখে। এক লাইনের উপর আরেক লাইন।",r`import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

int plain = 0;
AtomicInteger atomic = new AtomicInteger();

class Account {
    final int id; long taka;
    final Lock lock = new ReentrantLock();
    Account(int id, long taka) { this.id = id; this.taka = taka; }
}

boolean move(Account from, Account to, long taka) {
    Account first = from.id < to.id ? from : to, second = first == from ? to : from;
    first.lock.lock();                       // always the smaller id first
    try {
        second.lock.lock();
        try {
            if (from.taka < taka) return false;
            from.taka -= taka;
            to.taka += taka;
            return true;
        } finally { second.lock.unlock(); }
    } finally { first.lock.unlock(); }
}

void main() throws Exception {
    try (var pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 8; i++) pool.submit(() -> {
            for (int n = 0; n < 200_000; n++) { plain++; atomic.incrementAndGet(); }
        });
    }
    IO.println("Atomic: " + atomic + ", plain lost some: " + (plain < 1_600_000));

    var a = new Account(1, 10_000); var b = new Account(2, 10_000);
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 5_000; i++) {
            pool.submit(() -> move(a, b, 7));
            pool.submit(() -> move(b, a, 5));
        }
    }
    IO.println("Together still " + (a.taka + b.taka) + ", nobody below 0: " + (a.taka >= 0 && b.taka >= 0));

    var visits = new ConcurrentHashMap<String, Integer>();
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 1000; i++) { String page = i % 4 == 0 ? "home" : "shop"; pool.submit(() -> visits.merge(page, 1, Integer::sum)); }
    }
    IO.println(new TreeMap<>(visits));
}`,"Testing once, seeing the right number and believing it is safe. Such mistakes come only sometimes.","একবার test করে ঠিক দেখে নিরাপদ ভাবা। এমন ভুল মাঝে মাঝেই আসে।","What is a deadlock?","Deadlock কী?","Two threads each hold a lock and wait for the other's. Nobody moves any more.","দুই thread একটা করে lock ধরে অন্যেরটার অপেক্ষায়। কেউ আর নড়ে না।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Call other systems with HttpClient · HttpClient দিয়ে অন্য system ডাকা","HttpClient sends a request to another system. CompletableFuture lets you ask several at once and join the answers.","HttpClient অন্য system-এ request পাঠায়। CompletableFuture দিয়ে একসাথে কয়েকজনকে জিজ্ঞেস করে উত্তর জোড়া যায়।","You phone three shops at the same time for the price, and take the best that answers within a minute.","একসাথে তিন দোকানে দামের phone, এক মিনিটে যে সেরা দাম দেয় তাকে নেওয়া।",r`import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build();

CompletableFuture<Integer> price(String shop) {
    var request = HttpRequest.newBuilder(URI.create("http://localhost:8099/" + shop))
        .timeout(Duration.ofMillis(500)).header("Accept", "text/plain").build();
    return client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
        .thenApply(r -> {
            if (r.statusCode() != 200) throw new IllegalStateException(shop + " says " + r.statusCode());
            return Integer.parseInt(r.body());
        })
        .exceptionally(e -> {
            Throwable why = e instanceof CompletionException ? e.getCause() : e;
            IO.println("  " + shop + " is out: " + why.getClass().getSimpleName());
            return Integer.MAX_VALUE;
        });
}

void main() throws Exception {
    var server = HttpServer.create(new InetSocketAddress(8099), 0);      // three pretend shops
    server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
    Map.of("karim", 72, "rahim", 68, "slow", 10, "broken", 0).forEach((name, taka) ->
        server.createContext("/" + name, x -> {
            try { if (name.equals("slow")) Thread.sleep(1500); } catch (InterruptedException e) { return; }
            byte[] text = ("" + taka).getBytes();
            x.sendResponseHeaders(name.equals("broken") ? 500 : 200, text.length);
            try (var out = x.getResponseBody()) { out.write(text); }
        }));
    server.start();

    IO.println("Best of two: " + price("karim").thenCombine(price("rahim"), Math::min).join());

    for (String s : List.of("broken", "slow")) price(s).join();

    long start = System.currentTimeMillis();
    var all = List.of("karim", "rahim", "karim", "rahim").stream().map(this::price).toList();
    int best = all.stream().map(CompletableFuture::join).min(Integer::compare).orElseThrow();
    IO.println("Best of all: " + best + ", quick: " + (System.currentTimeMillis() - start < 500));
    server.stop(0);
}`,"No timeout. If the other side hangs, your program hangs too.","Timeout না দেওয়া। ওপাশ আটকালে আপনার program-ও আটকায়।","What does thenCombine do?","thenCombine কী করে?","It waits for two answers and makes one out of them.","দুই উত্তরের অপেক্ষা করে একটা বানায়।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Talk to a database with JDBC · JDBC দিয়ে database","JDBC is the plain way from Java to a database: open a connection, send SQL, read the rows.","JDBC হলো Java থেকে database-এ যাওয়ার সাদামাটা পথ: connection খোলা, SQL পাঠানো, row পড়া।","A phone line to the store keeper. You say what you need, he reads the answer row by row.","ভাণ্ডারির সাথে phone লাইন। আপনি চান, সে এক সারি করে উত্তর পড়ে।",r`import java.sql.*;

void transfer(Connection db, int from, int to, int taka) throws SQLException {
    db.setAutoCommit(false);
    try (var take = db.prepareStatement("UPDATE account SET taka = taka - ? WHERE id = ? AND taka >= ?");
         var give = db.prepareStatement("UPDATE account SET taka = taka + ? WHERE id = ?")) {
        take.setInt(1, taka); take.setInt(2, from); take.setInt(3, taka);
        if (take.executeUpdate() != 1) throw new SQLException("Not enough money");
        give.setInt(1, taka); give.setInt(2, to);
        if (give.executeUpdate() != 1) throw new SQLException("No account " + to);
        db.commit();
        IO.println("Sent " + taka);
    } catch (SQLException e) {
        db.rollback();
        IO.println("Nothing changed: " + e.getMessage());
    } finally {
        db.setAutoCommit(true);
    }
}

void show(Connection db) throws SQLException {
    try (var s = db.prepareStatement("SELECT name, taka FROM account ORDER BY id"); var rows = s.executeQuery()) {
        while (rows.next()) IO.print("  " + rows.getString("name") + " " + rows.getInt("taka"));
        IO.println();
    }
}

void main() throws SQLException {
    try (var db = DriverManager.getConnection("jdbc:h2:mem:bank")) {
        try (var s = db.createStatement()) {
            s.execute("CREATE TABLE account(id INT PRIMARY KEY, name VARCHAR(50), taka INT)");
            s.execute("INSERT INTO account VALUES (1, 'Asha', 500), (2, 'Rohan', 100)");
        }
        transfer(db, 1, 2, 200); show(db);
        transfer(db, 1, 9, 100); show(db);           // account 9 does not exist
        transfer(db, 2, 1, 9000); show(db);

        String typed = "x' OR '1'='1";               // a bad visitor
        try (var s = db.prepareStatement("SELECT COUNT(*) FROM account WHERE name = ?")) {
            s.setString(1, typed);
            try (var r = s.executeQuery()) { r.next(); IO.println("Injection finds " + r.getInt(1) + " people"); }
        }
    }
}`,"Building SQL by joining text. A clever user can then change your command (SQL injection).","Text জুড়ে SQL বানানো। চালাক user তখন আপনার command বদলাতে পারে (SQL injection)।","What does rollback do?","rollback কী করে?","It undoes everything since the last commit.","শেষ commit-এর পরের সব ফেরত নেয়।",{"lang": "java", "check": "from java_lab import *\njava(options=\"-cp \" + libs(\"h2\"), shown=\"java -cp h2.jar Main.java\")"}],
["Inside the JVM: memory and speed · JVM-এর ভেতর: memory ও গতি","Objects live on the heap. The garbage collector removes the ones nobody needs. Hot code is turned into fast machine code while it runs.","Object থাকে heap-এ। Garbage collector অদরকারিগুলো সরায়। বেশি চলা code চলতে চলতেই দ্রুত machine code হয়।","A waiter clears the tables that nobody sits at. But he may not touch a table with a 'reserved' sign.","Waiter খালি টেবিল পরিষ্কার করে। কিন্তু 'reserved' লেখা টেবিল ছোঁয় না।",r`import java.lang.management.*;
import java.util.*;

final List<byte[]> forgotten = new ArrayList<>();          // the 'reserved' sign

long usedMb() {
    System.gc();
    var r = Runtime.getRuntime();
    return (r.totalMemory() - r.freeMemory()) / 1024 / 1024;
}

long work() {
    long sum = 0;
    for (int i = 0; i < 3_000_000; i++) sum += i % 7 * (long) i;
    return sum;
}

void main() {
    IO.println("Heap limit: " + Runtime.getRuntime().maxMemory() / 1024 / 1024 + " MB");

    long before = usedMb();
    for (int i = 0; i < 500; i++) { byte[] short_ = new byte[1024 * 1024]; short_[0] = 1; }
    IO.println("Made 500 MB of short-lived objects, grown by " + (usedMb() - before) + " MB");

    try {
        while (true) forgotten.add(new byte[1024 * 1024]);
    } catch (OutOfMemoryError e) {
        int many = forgotten.size();
        forgotten.clear();
        IO.println("Kept objects: full after fewer than 64 MB: " + (many < 64) + ", " + e.getMessage());
    }

    long first = System.nanoTime(); work(); first = System.nanoTime() - first;
    for (int i = 0; i < 30; i++) work();
    long later = System.nanoTime(); work(); later = System.nanoTime() - later;
    IO.println("The same work is faster when warm: " + (later < first));

    for (var g : ManagementFactory.getGarbageCollectorMXBeans()) IO.println("Collector: " + g.getName());
}

/* When a real server is slow or full:
   jcmd <pid> GC.heap_info                    how full is it?
   jcmd <pid> Thread.print                    who waits for whom?
   jcmd <pid> GC.heap_dump /tmp/app.hprof     a photo of the memory, open it in Eclipse MAT
   -XX:+HeapDumpOnOutOfMemoryError            take this photo by itself
   -XX:+UseZGC                                very short pauses for big heaps */`,"A static list or map that only grows. Nothing in it can ever be removed: a memory leak.","শুধু বাড়তে থাকা static list বা map। এর কিছুই সরানো যায় না: memory leak।","What does -Xmx512m do?","-Xmx512m কী করে?","The heap may grow to 512 MB, not more.","Heap সর্বোচ্চ 512 MB পর্যন্ত বাড়তে পারে।",{"lang": "java", "check": "from java_lab import *\njava(options=\"-Xmx64m\", shown=\"java -Xmx64m Main.java\")"}],
["What is new, Java 8 to 25 · Java 8 থেকে 25-এ নতুন কী","A new Java comes every six months. Companies mostly use the long-term versions: 17, 21 and 25.","ছয় মাস পরপর নতুন Java আসে। Company-রা বেশির ভাগ দীর্ঘমেয়াদি version নেয়: 17, 21, 25।","A phone gets updates each month, but you buy a new one only every few years.","Phone প্রতি মাসে update পায়, কিন্তু নতুন কেনেন কয়েক বছরে একবার।",r`import module java.base;                                    // 25: all of java.util, java.time ... at once

final ScopedValue<String> USER = ScopedValue.newInstance();  // 25: a value for one job and all it calls

void save(String what) { IO.println("  " + USER.get() + " saved " + what); }

class Account {
    final long taka;
    Account(long taka) { this.taka = taka; }
}
class Savings extends Account {
    Savings(long taka) {
        if (taka < 500) throw new IllegalArgumentException("Savings start at 500");   // 25: check before super()
        super(taka);
    }
}

void main() {
    var list = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7));
    IO.println("21  first " + list.getFirst() + ", last " + list.getLast() + ", turned " + list.reversed());

    IO.println("24  groups of 3: " + list.stream().gather(Gatherers.windowFixed(3)).toList());
    IO.println("24  running sum: " + list.stream().gather(Gatherers.scan(() -> 0, Integer::sum)).toList());

    IO.println("25  scoped value");
    ScopedValue.where(USER, "asha").run(() -> save("order 1"));

    try { new Savings(100); } catch (IllegalArgumentException e) { IO.println("25  " + e.getMessage()); }
}

/* By version (the long-term ones)
   8   lambdas, streams, Optional, java.time
   11  var, HttpClient, java Main.java without compiling first
   17  records, sealed types, text blocks, switch with ->, instanceof with a name
   21  virtual threads, patterns in switch, getFirst and getLast
   25  void main() without a class, module imports, scoped values, gatherers, faster start */`,"Learning only from a Java 8 course. You then write twice as much code as needed.","শুধু Java 8-এর course থেকে শেখা। তখন দ্বিগুণ code লেখেন।","Which features do you name first in an interview?","Interview-তে কোন feature আগে বলবেন?","Records, sealed types with switch patterns, text blocks and virtual threads.","Record, switch pattern-সহ sealed type, text block আর virtual thread।",{"lang": "java", "check": "from java_lab import *\njava()"}],
  ],
  job: [
["Maven and tests with JUnit · Maven ও JUnit test","Maven fetches libraries, builds and tests your program with one command. JUnit checks your code each time.","Maven এক command-এ library আনে, program build আর test করে। JUnit প্রতিবার code যাচাই করে।","A recipe card for the kitchen: which ingredients, in which order. Every cook gets the same dish.","রান্নাঘরের recipe card: কী কী লাগবে, কোন ক্রমে। সব রাঁধুনির একই রান্না হয়।",r`<!-- === pom.xml : the recipe card -->
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.asha</groupId>
  <artifactId>bank</artifactId>
  <version>1.0</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <finalName>bank</finalName>
    <plugins>
      <plugin><artifactId>maven-surefire-plugin</artifactId><version>3.6.1</version></plugin>
      <plugin>
        <artifactId>maven-jar-plugin</artifactId>
        <configuration><archive><manifest><mainClass>bank.App</mainClass></manifest></archive></configuration>
      </plugin>
    </plugins>
  </build>
</project>
// === src/main/java/bank/Fee.java
package bank;

public final class Fee {
    /** 1% of the amount, at least 5 and at most 100 taka. */
    public static long of(long taka) {
        if (taka <= 0) throw new IllegalArgumentException("Amount must be above 0");
        return Math.clamp(taka / 100, 5, 100);
    }
}
// === src/test/java/bank/FeeTest.java
package bank;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class FeeTest {
    @ParameterizedTest(name = "{0} taka costs {1}")
    @CsvSource({"1, 5", "500, 5", "501, 5", "2000, 20", "10000, 100", "999999, 100"})
    void fee(long taka, long expected) {
        assertEquals(expected, Fee.of(taka));
    }

    @Test
    @DisplayName("zero is refused")
    void zero() {
        var e = assertThrows(IllegalArgumentException.class, () -> Fee.of(0));
        assertTrue(e.getMessage().contains("above 0"));
    }
}`,"Testing by hand with println and then deleting it. Next month the mistake is back.","println দিয়ে হাতে test করে মুছে ফেলা। আগামী মাসে ভুল ফিরে আসে।","Where do tests live?","Test কোথায় থাকে?","In src/test/java. They are not packed into the finished program.","src/test/java-তে। তৈরি program-এ ঢোকে না।",{"lang": "java", "check": "from java_lab import *\nmaven(\"bank\", None, \"mvn test\")"}],
["Bank project 1: the heart · Bank project ১: মূল অংশ","A small core bank: accounts, transfers and a ledger. Many users at once, and no taka may get lost.","ছোট core bank: account, transfer আর ledger। একসাথে অনেক user, এক টাকাও হারানো যাবে না।","The old clerk never rubs anything out. He writes each movement as two lines: from here, to there.","পুরোনো কেরানি কখনো কিছু মোছেন না। প্রতি চলাচল দুই লাইনে লেখেন: এখান থেকে, ওখানে।",r`// === src/main/java/bank/Entry.java
package bank;

import java.time.Instant;

/** One line in the book. Every transfer makes lines whose sum is 0. */
public record Entry(String transferId, String account, long taka, Instant at) {}
// === src/main/java/bank/Result.java
package bank;

public sealed interface Result {
    record Done(long newBalance) implements Result {}
    record AlreadyDone(long newBalance) implements Result {}
    record Refused(String why) implements Result {}
}
// === src/main/java/bank/Bank.java
package bank;

import java.time.Clock;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.*;

public class Bank {
    private static final class Account {
        final String id;
        final Lock lock = new ReentrantLock();
        long taka;
        Account(String id) { this.id = id; }
    }

    public static final String CASH = "cash", FEES = "fees";      // the bank's own accounts
    private final Map<String, Account> accounts = new ConcurrentHashMap<>();
    private final Set<String> seen = ConcurrentHashMap.newKeySet();
    private final Queue<Entry> book = new ConcurrentLinkedQueue<>();
    private final Clock clock;

    public Bank(Clock clock) {
        this.clock = clock;
        open(CASH);
        open(FEES);
    }

    public void open(String id) {
        if (accounts.putIfAbsent(id, new Account(id)) != null) throw new IllegalArgumentException(id + " exists");
    }

    public Result deposit(String transferId, String to, long taka) { return move(transferId, CASH, to, taka, 0); }

    public Result transfer(String transferId, String from, String to, long taka) {
        if (taka <= 0) return new Result.Refused("Amount must be above 0");
        return move(transferId, from, to, taka, Fee.of(taka));
    }

    private Result move(String transferId, String from, String to, long taka, long fee) {
        if (taka <= 0) return new Result.Refused("Amount must be above 0");
        if (from.equals(to)) return new Result.Refused("Same account");
        var names = new TreeSet<>(List.of(from, to, FEES));                    // sorted: no deadlock
        if (!accounts.keySet().containsAll(names)) return new Result.Refused("No such account");
        var locked = names.stream().map(accounts::get).toList();
        locked.forEach(a -> a.lock.lock());
        try {
            Account a = accounts.get(from), b = accounts.get(to);
            if (seen.contains(transferId)) return new Result.AlreadyDone(a.taka);
            if (!from.equals(CASH) && a.taka < taka + fee) return new Result.Refused("Not enough money");
            write(transferId, a, -(taka + fee));
            write(transferId, b, taka);
            if (fee > 0) write(transferId, accounts.get(FEES), fee);
            seen.add(transferId);
            return new Result.Done(a.taka);
        } finally {
            locked.forEach(x -> x.lock.unlock());
        }
    }

    private void write(String transferId, Account a, long taka) {
        a.taka += taka;
        book.add(new Entry(transferId, a.id, taka, clock.instant()));
    }

    public long balance(String id) { return accounts.get(id).taka; }
    public List<Entry> book() { return List.copyOf(book); }

    /** The evening check: does the book give the same balances, and is the total 0? */
    public boolean isSound() {
        var sums = new HashMap<String, Long>();
        for (Entry e : book) sums.merge(e.account(), e.taka(), Long::sum);
        return accounts.values().stream().allMatch(a -> a.taka == sums.getOrDefault(a.id, 0L))
            && sums.values().stream().mapToLong(Long::longValue).sum() == 0;
    }
}`,"Storing only the balance. When it is wrong, nobody can find out why.","শুধু balance রাখা। ভুল হলে কেউ কারণ খুঁজে পায় না।","Why does each transfer carry its own id?","প্রতি transfer-এর নিজের id থাকে কেন?","If the phone sends it twice, the bank sees the same id and pays only once.","Phone দুইবার পাঠালে bank একই id দেখে একবারই দেয়।",{"lang": "java", "note": ["This lesson uses the pom.xml from the lesson before. The next lesson tests it.", "আগের পাঠের pom.xml লাগে। পরের পাঠে এর test।"], "check": "from java_lab import *\nmaven(\"bank\", \"add\", \"mvn compile\")"}],
["Bank project 2: tests under fire · Bank project ২: চাপের মধ্যে test","Good tests ask the hard questions: twice the same request, a thousand at once, one taka too little.","ভালো test কঠিন প্রশ্ন করে: একই request দুইবার, একসাথে হাজার, এক টাকা কম।","Before a bridge opens, heavy trucks drive on it. Not one bicycle.","সেতু খোলার আগে ভারী truck চালানো হয়। একটা সাইকেল নয়।",r`// === src/test/java/bank/BankTest.java
package bank;

import static org.junit.jupiter.api.Assertions.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;

class BankTest {
    Bank bank;

    @BeforeEach
    void start() {
        bank = new Bank(Clock.fixed(Instant.parse("2026-12-24T04:00:00Z"), ZoneOffset.UTC));
        bank.open("asha");
        bank.open("rohan");
        bank.deposit("d1", "asha", 10_000);
    }

    @AfterEach
    void theBookIsAlwaysRight() { assertTrue(bank.isSound()); }

    @Test @DisplayName("a transfer moves the money and takes the fee")
    void transfer() {
        assertEquals(new Result.Done(7_980), bank.transfer("t1", "asha", "rohan", 2_000));
        assertEquals(2_000, bank.balance("rohan"));
        assertEquals(20, bank.balance(Bank.FEES));
    }

    @Test @DisplayName("the same request twice pays once")
    void twice() {
        bank.transfer("t1", "asha", "rohan", 1_000);
        assertInstanceOf(Result.AlreadyDone.class, bank.transfer("t1", "asha", "rohan", 1_000));
        assertEquals(1_000, bank.balance("rohan"));
    }

    @Test @DisplayName("one taka too little is refused and changes nothing")
    void tooLittle() {
        assertEquals(new Result.Refused("Not enough money"), bank.transfer("t1", "asha", "rohan", 9_902));
        assertEquals(10_000, bank.balance("asha"));
        assertInstanceOf(Result.Done.class, bank.transfer("t2", "asha", "rohan", 9_901));
        assertEquals(0, bank.balance("asha"));
    }

    @Test @DisplayName("10,000 transfers in both directions lose nothing")
    void manyAtOnce() {
        bank.deposit("d2", "rohan", 10_000);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 5_000; i++) {
                String id = "x" + i;
                pool.submit(() -> bank.transfer(id + "a", "asha", "rohan", 20));
                pool.submit(() -> bank.transfer(id + "b", "rohan", "asha", 20));
            }
        }
        assertEquals(20_000, bank.balance("asha") + bank.balance("rohan") + bank.balance(Bank.FEES));
        assertTrue(bank.balance("asha") >= 0 && bank.balance("rohan") >= 0);
    }

    @Test @DisplayName("50 equal clicks at the same moment pay once")
    void fiftyClicks() throws Exception {
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var go = new CountDownLatch(1);
            var answers = new ArrayList<Future<Result>>();
            for (int i = 0; i < 50; i++)
                answers.add(pool.submit(() -> { go.await(); return bank.transfer("same", "asha", "rohan", 500); }));
            go.countDown();
            int done = 0;
            for (var a : answers) if (a.get() instanceof Result.Done) done++;
            assertEquals(1, done);
        }
        assertEquals(500, bank.balance("rohan"));
    }
}`,"Testing only the good case. The money is lost in the bad ones.","শুধু ভালো অবস্থা test। টাকা হারায় খারাপগুলোতে।","Why is the clock handed in from outside?","ঘড়ি বাইরে থেকে দেওয়া হয় কেন?","So a test can set the time as it likes.","যাতে test ইচ্ছামতো সময় ঠিক করতে পারে।",{"lang": "java", "note": ["This lesson tests the files of the two lessons before.", "আগের দুই পাঠের file-এর test।"], "check": "from java_lab import *\nmaven(\"bank\", \"add\", \"mvn test\")"}],
["Bank project 3: save, start, print · Bank project ৩: রাখা, চালানো, ছাপা","The bank writes each movement into a journal file. At the start it reads the file and is just as before.","Bank প্রতি চলাচল journal file-এ লেখে। শুরুতে file পড়ে, আর ঠিক আগের মতো হয়ে যায়।","A captain's logbook. Whoever reads it from the first page knows where the ship is now.","জাহাজের logbook। প্রথম পাতা থেকে পড়লে জানা যায় জাহাজ এখন কোথায়।",r`// === src/main/java/bank/Journal.java
package bank;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/** One line for each order: id;from;to;taka;ok  */
public class Journal implements AutoCloseable {
    public record Order(String id, String from, String to, long taka) {}
    private final FileChannel file;
    private final List<Order> old = new ArrayList<>();

    public Journal(Path path) throws IOException {
        long good = 0;
        if (Files.exists(path))
            for (String line : Files.readString(path).split("(?<=\n)")) {
                String[] p = line.strip().split(";");
                if (p.length != 5 || !line.endsWith("ok\n")) break;            // half a line: stop here
                old.add(new Order(p[0], p[1], p[2], Long.parseLong(p[3])));
                good += line.getBytes(StandardCharsets.UTF_8).length;
            }
        file = FileChannel.open(path, StandardOpenOption.CREATE, StandardOpenOption.WRITE);
        file.truncate(good).position(good);                                     // cut off what is broken
    }

    public List<Order> old() { return old; }

    public synchronized void add(Order o) throws IOException {
        String line = String.join(";", o.id(), o.from(), o.to(), "" + o.taka(), "ok") + "\n";
        file.write(ByteBuffer.wrap(line.getBytes(StandardCharsets.UTF_8)));
        file.force(false);                                                      // now it is really on the disk
    }

    public void close() throws IOException { file.close(); }
}
// === src/main/java/bank/App.java
package bank;

import java.nio.file.Path;
import java.time.Clock;
import java.util.List;
import java.util.stream.Collectors;

public class App {
    public static void main(String[] args) throws Exception {
        var bank = new Bank(Clock.systemUTC());
        List.of("asha", "rohan", "mina").forEach(bank::open);
        try (var journal = new Journal(Path.of(args[0]))) {
            journal.old().forEach(o -> run(bank, o));
            IO.println("Read %d old orders, asha has %,d".formatted(journal.old().size(), bank.balance("asha")));

            for (var o : List.of(
                    new Journal.Order("d1", Bank.CASH, "asha", 5_000),
                    new Journal.Order("t1", "asha", "rohan", 1_200),
                    new Journal.Order("t2", "rohan", "mina", 9_000),
                    new Journal.Order("t3", "rohan", "mina", 700))) {
                switch (run(bank, o)) {
                    case Result.Done d -> { journal.add(o); IO.println("  " + o.id() + " done"); }
                    case Result.AlreadyDone _ -> IO.println("  " + o.id() + " was done before");
                    case Result.Refused(String why) -> IO.println("  " + o.id() + " refused: " + why);
                }
            }
        }
        IO.println("Statement of rohan");
        long sum = 0;
        for (Entry e : bank.book()) if (e.account().equals("rohan")) {
            sum += e.taka();
            IO.println("  %-4s %+,7d  = %,6d".formatted(e.transferId(), e.taka(), sum));
        }
        IO.println("Balances " + List.of("asha", "rohan", "mina", Bank.FEES, Bank.CASH).stream()
            .map(n -> n + " " + bank.balance(n)).collect(Collectors.joining(", ")) + " | sound: " + bank.isSound());
    }

    static Result run(Bank bank, Journal.Order o) {
        return o.from().equals(Bank.CASH) ? bank.deposit(o.id(), o.to(), o.taka()) : bank.transfer(o.id(), o.from(), o.to(), o.taka());
    }
}`,"Trusting that a file is on the disk after write. Only force() makes sure of it.","write করলেই file disk-এ আছে ভাবা। force() করলেই নিশ্চিত।","What happens if the power fails in the middle of a line?","লাইনের মাঝে বিদ্যুৎ গেলে কী হয়?","The last line is not whole. The program sees that and leaves it out.","শেষ লাইন অসম্পূর্ণ। Program সেটা দেখে বাদ দেয়।",{"lang": "java", "note": ["This lesson adds two files to the project. The same command is started twice: the second time the bank remembers everything.", "Project-এ দুইটা file যোগ হয়। একই command দুইবার: দ্বিতীয়বার bank সব মনে রাখে।"], "check": "from java_lab import *\nmaven(\"bank\", \"add\", \"mvn package\", \"rm -f bank.log #! rm -f bank.log\", \"java -jar target/bank.jar bank.log\", \"java -jar target/bank.jar bank.log\", \"printf 't9;asha;ro' >> bank.log    # the power fails\", \"java -jar target/bank.jar bank.log | head -2\")"}],
["Read an error like a professional · Error পড়ুন পেশাদারের মতো","A stack trace is no punishment. It names the error, the reason and the exact line.","Stack trace শাস্তি নয়। এটা error, কারণ আর ঠিক লাইন বলে দেয়।","Footprints in the snow: they lead you back to the place where it began.","বরফে পায়ের ছাপ: যেখানে শুরু সেখানে নিয়ে যায়।",r`import java.util.*;

record Item(String name, Integer price) {}

class Shop {
    static final Map<String, Item> items = Map.of("tea", new Item("tea", 80), "oil", new Item("oil", null));

    static int price(String name) {
        return items.get(name).price();                 // two possible mistakes in one line
    }

    static int total(String text) {
        try {
            int sum = 0;
            for (String name : text.split(",")) sum += price(name);
            return sum;
        } catch (RuntimeException e) {
            throw new IllegalStateException("Cannot add up '" + text + "'", e);     // keep the reason
        }
    }
}

void main() {
    for (String text : List.of("tea,tea", "tea,rice", "tea,oil")) {
        try {
            IO.println(text + " = " + Shop.total(text));
        } catch (IllegalStateException e) {
            IO.println(e.getMessage());
            Throwable root = e.getCause();
            IO.println("  Caused by: " + root.getClass().getSimpleName() + ": " + root.getMessage());
            for (var line : root.getStackTrace())
                if (line.getClassName().contains("Shop")) { IO.println("  at " + line.getMethodName() + ", line " + line.getLineNumber()); break; }
        }
    }
}

/* The usual suspects
   NullPointerException              read the message: it says what was null
   ClassCastException                a wrong type, often a List without <...>
   ConcurrentModificationException   you remove from a list while walking over it
   NoSuchMethodError                 two versions of one library:  mvn dependency:tree
   ClassNotFoundException            the library is missing when it runs
   UnsupportedClassVersionError      built with a newer Java than the one that runs it
   StackOverflowError                a method calls itself without an end */`,"Reading only the first line and then changing something at random.","শুধু প্রথম লাইন পড়ে এলোমেলো কিছু বদলানো।","Where do you look first in a long trace?","লম্বা trace-এ আগে কোথায় দেখবেন?","At the last 'Caused by', and there at the first line with your own package.","শেষ 'Caused by'-এ, আর সেখানে নিজের package-এর প্রথম লাইনে।",{"lang": "java", "check": "from java_lab import *\njava()"}],
["Java interview practice · Java interview অনুশীলন","Interviews ask for the why. Answer in two sentences and then give an example from your project.","Interview-তে কেন জিজ্ঞেস করে। দুই বাক্যে উত্তর দিন, তারপর নিজের project-এর উদাহরণ।","A driving test: nobody wants the rules by heart only, they want to see you drive.","গাড়ি চালানোর পরীক্ষা: শুধু নিয়ম মুখস্থ নয়, চালিয়ে দেখাতে হয়।",r`import java.util.*;
import java.util.stream.*;

// 1. Give the first letter that comes only once
Optional<Character> firstOnce(String s) {
    var count = new LinkedHashMap<Character, Integer>();
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
    return count.entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();
}

// 2. Are the brackets right?
boolean closed(String s) {
    var open = new ArrayDeque<Character>();
    for (char c : s.toCharArray())
        switch (c) {
            case '(' -> open.push(')');
            case '[' -> open.push(']');
            case ')', ']' -> { if (open.isEmpty() || open.pop() != c) return false; }
            default -> {}
        }
    return open.isEmpty();
}

// 3. equals and hashCode belong together
class Phone {
    final String number;
    Phone(String number) { this.number = number; }
    @Override public boolean equals(Object o) { return o instanceof Phone p && p.number.equals(number); }
    @Override public int hashCode() { return number.hashCode(); }        // without this line: false
}

void main() {
    IO.println(firstOnce("swiss").get() + " " + firstOnce("aabb").isPresent());
    IO.println(closed("([a])(b)") + " " + closed("(]"));
    IO.println(new HashSet<>(Set.of(new Phone("017"))).contains(new Phone("017")));

    Integer a = 127, b = 127, c = 1000, d = 1000;
    IO.println((a == b) + " " + (c == d) + " " + c.equals(d));
}

/* Short answers
   HashMap inside?           Rows of boxes. hashCode chooses the box, equals finds the key in it
   ArrayList or LinkedList?  Nearly always ArrayList: neighbours in memory are read fast
   String pool?              Equal texts in the code are stored once, possible because they never change
   Checked or unchecked?     Checked: the caller can do something. Unchecked: a bug
   volatile?                 Every thread sees the newest value. It does not make ++ safe
   Virtual threads?          For waiting, not for calculating. Do not pool them
   Why records?              No setters, equals for free, safe between threads
   Interface or abstract?    Interface for abilities, abstract class for shared fields */`,"Learning a hundred answers by heart. The second question 'and why?' then ends it.","একশ উত্তর মুখস্থ। 'আর কেন?' প্রশ্নেই শেষ।","How do you say that you do not know something?","কিছু না জানলে কীভাবে বলবেন?","'I have not used it. I would look here first ...' That is a good answer.","'ব্যবহার করিনি। আগে এখানে দেখতাম ...' এটা ভালো উত্তর।",{"lang": "java", "check": "from java_lab import *\njava()"}],
  ],
};
