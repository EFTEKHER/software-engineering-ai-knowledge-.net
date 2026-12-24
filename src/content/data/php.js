const r = String.raw;
export default {
  basic: [
["Your first PHP page · প্রথম PHP পাতা","PHP runs on the server and writes HTML. The visitor only sees the finished page, never the code.","PHP server-এ চলে আর HTML লেখে। Visitor শুধু তৈরি পাতা দেখে, code কখনো নয়।","A kitchen behind a wall. The guest gets the plate and does not see how it was cooked.","দেয়ালের পেছনে রান্নাঘর। অতিথি থালা পান, রান্না দেখেন না।",r`<?php
$name = $_GET['name'] ?? 'guest';
$hour = 10;                                   // in real life: (int) date('H')
$prices = ['Tea' => 15, 'Coffee' => 40];
?>
<!doctype html>
<meta name="viewport" content="width=device-width">
<style>body { font: 18px system-ui; padding: 16px }</style>

<h1><?= $hour < 12 ? 'Good morning' : 'Good day' ?></h1>
<p>Hello <?= htmlspecialchars($name) ?></p>
<ul>
<?php foreach ($prices as $drink => $taka): ?>
  <li><?= $drink ?>: <?= $taka ?> taka</li>
<?php endforeach ?>
</ul>`,"Opening the .php file with a double click. The browser cannot run PHP. You need a server.","Double click করে .php file খোলা। Browser PHP চালাতে পারে না। Server লাগে।","Is PHP still worth learning?","PHP শেখা কি এখনো লাভজনক?","Yes. A very large part of all websites runs on it, WordPress and Laravel first of all.","হ্যাঁ। সব website-এর বড় অংশ এতে চলে, সবার আগে WordPress আর Laravel।",{"lang": "php", "note": ["Install PHP 8.5 from php.net, on Windows also with Laravel Herd or XAMPP. Start in your folder: php -S localhost:5000 -t public", "php.net থেকে PHP 8.5 install করুন, Windows-এ Laravel Herd বা XAMPP-ও চলে। নিজের folder-এ চালু: php -S localhost:5000 -t public"], "check": "from php_lab import *\nserve(\"curl localhost:5000/?name=Asha #! curl -s \\\"$B/?name=Asha\\\"\", \"curl 'localhost:5000/?name=<b>Eve</b>' #! curl -s -G --data-urlencode 'name=<b>Eve</b>' $B/ | grep Hello\", pages=[(\"in the browser\", \"/?name=Asha\", \"\")], size=(420, 300))"}],
["Values and types · মান ও type","Variables begin with $. With strict_types PHP no longer guesses but says when a type is wrong.","Variable $ দিয়ে শুরু। strict_types দিলে PHP আর আন্দাজ করে না, type ভুল হলে বলে।","Labelled boxes. Without strict the helper puts salt into the sugar box and says nothing.","Label-ওয়ালা বাক্স। strict ছাড়া সহকারী চিনির বাক্সে লবণ রাখে, কিছু বলে না।",r`<?php
declare(strict_types=1);

$name = 'Asha';
$cups = 3;
$price = 15.5;
$open = true;
const VAT = 0.15;

echo "$name pays " . $cups * $price * (1 + VAT) . " taka\n";
echo 'no $name here', "\n";
var_dump($open, 7 / 2, intdiv(7, 2), 7 % 2, 2 ** 10);

var_dump('1' == '01', '1' === '01');
echo number_format(1234567.891, 2), ' ', round(2.5), ' ', PHP_VERSION_ID >= 80500 ? 'PHP 8.5' : 'older', "\n";

function half(int $n): int { return intdiv($n, 2); }
try {
    echo half('10');
} catch (TypeError $e) {
    echo substr($e->getMessage(), 0, 62), "\n";
}

$city = null;
echo $city?->name ?? 'no city', ' ', mb_strlen('ঢাকা'), ' ', strlen('ঢাকা'), "\n";`,"Comparing with ==. \"1\" == \"01\" is true, \"abc\" == 0 was once true. Always take ===.","== দিয়ে তুলনা। \"1\" == \"01\" সত্যি, \"abc\" == 0 একসময় সত্যি ছিল। সব সময় === নিন।","Single or double quotes?","Single, না double quote?","In double quotes variables are filled in, in single quotes they are not.","Double quote-এ variable বসে, single-এ বসে না।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
["Decisions, loops, functions · সিদ্ধান্ত, loop, function","match gives a value for each case. Functions have typed parameters, default values and names at the call.","match প্রতি অবস্থার জন্য মান দেয়। Function-এ type-সহ parameter, default মান, আর call-এ নাম আছে।","A vending machine: number in, drink out. The same number always gives the same drink.","Vending machine: number দিন, পানীয় পান। একই number-এ সব সময় একই পানীয়।",r`<?php
declare(strict_types=1);

function grade(int $marks): string
{
    return match (true) {
        $marks >= 80 => 'A+',
        $marks >= 60 => 'A',
        $marks >= 33 => 'pass',
        default => 'try again',
    };
}

function bill(int $taka, int $count = 1, bool $gift = false): string
{
    return $taka * $count . ' taka' . ($gift ? ' in gift paper' : '');
}

foreach ([91, 64, 20] as $i => $m) {
    echo $i + 1, ": $m -> ", grade($m), "\n";
}

echo bill(80, gift: true), ' | ', bill(count: 3, taka: 15), "\n";

for ($i = 0, $sum = 0; $i < 10; $i++) {
    if ($i % 2) continue;
    $sum += $i;
}
echo "even sum: $sum\n";

$rate = 1.15;
$withVat = fn(float $x): float => $x * $rate;
function total(int ...$n): int { return array_sum($n); }
echo $withVat(100), ' ', total(1, 2, 3), "\n";

try {
    echo match ('sunday') { 'friday' => 'closed' };
} catch (\UnhandledMatchError $e) {
    echo $e->getMessage(), "\n";
}`,"Forgetting break in switch. match does not need it and compares strictly.","switch-এ break ভুলে যাওয়া। match-এ লাগে না, আর কড়া তুলনা করে।","What does fn($x) => $x * 2 mean?","fn($x) => $x * 2 মানে কী?","A small function in one line. It can see the variables around it.","এক লাইনের ছোট function। চারপাশের variable দেখতে পায়।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
["Arrays, and the new pipe · Array, আর নতুন pipe","One array type does everything: list, dictionary, table. With |> you read a chain from top to bottom.","এক array-ই সব: list, dictionary, table। |> দিয়ে ধাপ উপর থেকে নিচে পড়া যায়।","An assembly line: wash, cut, cook, serve.","Assembly line: ধোয়া, কাটা, রান্না, পরিবেশন।",r`<?php
$orders = [
    ['name' => 'Asha', 'taka' => 120, 'city' => 'Dhaka'],
    ['name' => 'Babul', 'taka' => 40, 'city' => 'Sylhet'],
    ['name' => 'Chan', 'taka' => 300, 'city' => 'Dhaka'],
];

$orders[] = ['name' => 'Dina', 'taka' => 90, 'city' => 'Khulna'];
echo count($orders), ' ', $orders[0]['name'], ' ', array_sum(array_column($orders, 'taka')), "\n";

// PHP 8.5: the result of each line goes into the next one
$big = $orders
    |> (fn($o) => array_filter($o, fn($x) => $x['taka'] >= 90))
    |> (fn($o) => array_column($o, 'taka', 'name'))
    |> (function ($o) { arsort($o); return $o; });
print_r($big);

$perCity = [];
foreach ($orders as ['city' => $city, 'taka' => $taka]) {
    $perCity[$city] = ($perCity[$city] ?? 0) + $taka;
}
echo json_encode($perCity), "\n";

echo array_find($orders, fn($o) => $o['city'] === 'Sylhet')['name'], ' ', array_last($orders)['name'], "\n";
usort($orders, fn($a, $b) => $b['taka'] <=> $a['taka']);
echo implode(', ', array_map(fn($o) => $o['name'], $orders)), "\n";
[$first, , $third] = [10, 20, 30];
echo json_encode([...[1, 2], ...[$first, $third]]), ' ', in_array(30, [10, 30], true) ? 'yes' : 'no', "\n";`,"array_filter keeps the old keys. Afterwards JSON becomes an object instead of a list. Use array_values.","array_filter পুরোনো key রাখে। তখন JSON list না হয়ে object হয়। array_values দিন।","Is an array copied when I hand it over?","Array দিলে কি copy হয়?","It behaves like a copy. PHP really copies only when somebody changes it.","Copy-র মতোই আচরণ করে। কেউ বদলালে তবেই PHP সত্যি copy করে।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
  ],
  mid: [
["Classes in modern PHP · আধুনিক PHP-তে class","Constructor and fields in one line, values that never change, and hooks that check when something is set.","এক লাইনে constructor আর ঘর, না বদলানো মান, আর বসানোর সময় যাচাই করা hook।","A passport: made once, readable by all, and nobody writes in it later.","Passport: একবার বানানো, সবাই পড়ে, পরে কেউ লেখে না।",r`<?php
declare(strict_types=1);

final readonly class Money
{
    public function __construct(public int $taka)
    {
        if ($taka < 0) throw new InvalidArgumentException('Money cannot be negative');
    }

    public function plus(Money $m): static { return new static($this->taka + $m->taka); }
    public function __toString(): string { return number_format($this->taka) . ' taka'; }
}

class Account
{
    public private(set) Money $balance;                       // read: all, write: only here

    public string $owner {
        set(string $v) => trim($v) !== '' ? ucwords(trim($v)) : throw new InvalidArgumentException('A name, please');
    }

    public bool $rich { get => $this->balance->taka > 10_000; }  // calculated, not stored

    public function __construct(string $owner, int $start = 0)
    {
        $this->owner = $owner;
        $this->balance = new Money($start);
    }

    public function pay(Money $m): self
    {
        $this->balance = $this->balance->plus($m);
        return $this;
    }
}

$a = new Account('  asha rahman ', 9_500);
echo $a->owner, ': ', $a->pay(new Money(700))->balance, ', rich: ', var_export($a->rich, true), "\n";

foreach ([fn() => $a->balance = new Money(1), fn() => new Money(-5), fn() => $a->owner = ' '] as $try) {
    try { $try(); } catch (Throwable $e) { echo get_class($e), ': ', $e->getMessage(), "\n"; }
}`,"Making everything public and writable. Then no one knows who has changed the price.","সব public আর লেখার যোগ্য করা। তখন কেউ জানে না দাম কে বদলাল।","What does private(set) mean?","private(set) মানে কী?","Everybody may read it, only the class itself may write.","সবাই পড়তে পারে, লিখতে পারে শুধু class নিজে।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
["Interfaces, enums, traits · Interface, enum, trait","An interface promises, an enum lists all allowed values, a trait lends the same code to several classes.","Interface কথা দেয়, enum সব অনুমোদিত মান বলে, trait একই code কয়েক class-কে ধার দেয়।","A socket, a traffic light, and a recipe card that several cooks share.","Socket, traffic light, আর কয়েক বাবুর্চির ভাগ করা রেসিপি কার্ড।",r`<?php
declare(strict_types=1);

enum State: string
{
    case New = 'new';
    case Paid = 'paid';
    case Sent = 'sent';

    public function next(): ?self
    {
        return match ($this) { self::New => self::Paid, self::Paid => self::Sent, self::Sent => null };
    }
}

interface Sender { public function send(string $to, string $text): void; }

trait Counts
{
    private int $n = 0;
    protected function count(): int { return ++$this->n; }
}

final class Sms implements Sender
{
    use Counts;
    public function send(string $to, string $text): void { echo "SMS {$this->count()} to $to: $text\n"; }
}

final class Mail implements Sender
{
    public function send(string $to, string $text): void { echo "Mail to $to: $text\n"; }
}

final class Order
{
    public private(set) State $state = State::New;
    /** @param Sender[] $senders */
    public function __construct(private string $customer, private array $senders) {}

    public function forward(): void
    {
        $this->state = $this->state->next() ?? throw new LogicException('Already sent');
        foreach ($this->senders as $s) $s->send($this->customer, "Your order is {$this->state->value}");
    }
}

$o = new Order('asha', [new Sms, new Mail]);
$o->forward();
$o->forward();
try { $o->forward(); } catch (LogicException $e) { echo $e->getMessage(), "\n"; }

var_dump(State::from('paid'), State::tryFrom('payed'));
echo implode(' ', array_column(State::cases(), 'value')), "\n";`,"Status as a free text: \"paid\", \"Paid\", \"payed\". An enum allows only the real ones.","Status খোলা লেখা হিসেবে: \"paid\", \"Paid\", \"payed\"। Enum শুধু আসলগুলোই ছাড়ে।","Interface or abstract class?","Interface, না abstract class?","Interface if only the promise is shared. Abstract class if there is also common code.","শুধু কথা এক হলে interface। সাধারণ code-ও থাকলে abstract class।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
["Composer, namespaces, own files · Composer, namespace, নিজের file","Composer fetches packages and finds your classes by themselves. One class, one file, no more require lists.","Composer package আনে আর আপনার class নিজেই খুঁজে নেয়। এক class এক file, require-এর তালিকা আর নয়।","A library with a catalogue. You name the book, somebody brings it.","Catalogue-ওয়ালা library। বইয়ের নাম বলেন, কেউ এনে দেয়।",r`// === composer.json
{
  "autoload": { "psr-4": { "Shop\\": "src/" }, "files": ["src/helpers.php"] },
  "require": { "php": "^8.4" },
  "require-dev": { "phpunit/phpunit": "^13" },
  "scripts": { "check": ["php -l src/Cart/Cart.php", "@php main.php"] }
}
// === src/Cart/Cart.php
<?php
declare(strict_types=1);

namespace Shop\Cart;

use Countable;
use function Shop\taka;

final class Cart implements Countable
{
    /** @var array<string, array{int, int}> */
    private array $lines = [];

    public function add(string $name, int $price, int $n = 1): self
    {
        $this->lines[$name] = [$price, ($this->lines[$name][1] ?? 0) + $n];
        return $this;
    }

    public function count(): int { return count($this->lines); }
    public function total(): string { return taka(array_sum(array_map(fn($l) => $l[0] * $l[1], $this->lines))); }
}
// === src/helpers.php
<?php
namespace Shop;

function taka(int $n): string { return number_format($n) . ' taka'; }
// === main.php
<?php
require __DIR__ . '/vendor/autoload.php';

use Shop\Cart\Cart;

$cart = (new Cart)->add('Rice', 80, 5)->add('Tea', 60)->add('Tea', 60);
echo count($cart), ' lines, ', $cart->total(), PHP_EOL;`,"Putting the folder vendor into Git. composer.lock is enough, everybody gets the same versions from it.","vendor folder Git-এ রাখা। composer.lock-ই যথেষ্ট, সবাই তা থেকে একই version পায়।","composer install or composer update?","composer install, না composer update?","install takes exactly the versions of the lock file. update looks for newer ones.","install ঠিক lock file-এর version নেয়। update নতুন খোঁজে।",{"lang": "php", "check": "from php_lab import *\ncomposer_lesson()"}],
["A database with PDO · PDO দিয়ে database","PDO talks to MySQL, PostgreSQL and SQLite in the same way. Values go separately from the SQL, always.","PDO একইভাবে MySQL, PostgreSQL আর SQLite-এর সাথে কথা বলে। মান সব সময় SQL থেকে আলাদা যায়।","A form at the bank: you write into the boxes, not on the printed text.","Bank-এর form: ঘরে লেখেন, ছাপা লেখার উপরে নয়।",r`<?php
declare(strict_types=1);

$db = new PDO('sqlite::memory:', options: [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
// MySQL: new PDO('mysql:host=localhost;dbname=shop;charset=utf8mb4', $user, $password)
$db->exec('CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT UNIQUE, taka INTEGER CHECK (taka >= 0))');

$add = $db->prepare('INSERT INTO accounts (owner, taka) VALUES (:owner, :taka)');
foreach (['Asha' => 1000, "O'Brien" => 50] as $owner => $taka) {
    $add->execute(['owner' => $owner, 'taka' => $taka]);
}

final class Account
{
    public int $id;
    public string $owner;
    public int $taka;
}

function find(PDO $db, string $owner): ?Account
{
    $q = $db->prepare('SELECT * FROM accounts WHERE owner = ?');
    $q->execute([$owner]);
    return $q->fetchObject(Account::class) ?: null;
}

function send(PDO $db, string $from, string $to, int $taka): string
{
    $db->beginTransaction();
    try {
        $move = $db->prepare('UPDATE accounts SET taka = taka + ? WHERE owner = ?');
        $move->execute([$taka, $to]);
        $move->execute([-$taka, $from]);
        $db->commit();
        return 'sent';
    } catch (PDOException $e) {
        $db->rollBack();
        return 'taken back';
    }
}

var_dump(find($db, "x' OR '1'='1"));
echo find($db, "O'Brien")->taka, "\n";
echo send($db, 'Asha', "O'Brien", 300), ', ', send($db, "O'Brien", 'Asha', 9999), "\n";
echo json_encode($db->query('SELECT owner, taka FROM accounts')->fetchAll()), "\n";`,"\"SELECT ... WHERE name = '$name'\". The visitor then writes your SQL for you.","\"SELECT ... WHERE name = '$name'\"। Visitor তখন আপনার SQL লিখে দেয়।","What is the attribute ERRMODE_EXCEPTION for?","ERRMODE_EXCEPTION কেন?","Errors fly out as exceptions. Since PHP 8 this is the normal setting.","Error exception হয়ে আসে। PHP 8 থেকে এটাই স্বাভাবিক।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
["Forms, sessions, login · Form, session, login","A session remembers a visitor. password_hash protects passwords, and a token protects forms.","Session visitor-কে মনে রাখে। password_hash password বাঁচায়, আর token form বাঁচায়।","The wristband at the pool, the locker, and the stamp that only this pool has.","Pool-এর band, locker, আর শুধু এই pool-এর ছাপ।",r`<?php
declare(strict_types=1);
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax', 'use_strict_mode' => true]);

const USERS = ['017' => 'Asha'];                                 // in real life: a table with phone, name, hash
$hash = password_hash('long-enough', PASSWORD_DEFAULT);          // is made once, when somebody registers

function e(?string $s): string { return htmlspecialchars($s ?? '', ENT_QUOTES); }
function token(): string { return $_SESSION['token'] ??= bin2hex(random_bytes(32)); }
function go(string $to): never { header("Location: $to", true, 303); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals(token(), $_POST['token'] ?? '')) {
        http_response_code(419);
        exit('Please open the form again');
    }
    if (isset($_POST['out'])) {
        session_destroy();
        go('/');
    }
    $user = USERS[$_POST['phone'] ?? ''] ?? null;
    if (password_verify($_POST['password'] ?? '', $hash) && $user) {
        session_regenerate_id(true);
        $_SESSION['user'] = $user;
        go('/');
    }
    $_SESSION['message'] = 'Phone or password is wrong';
    $_SESSION['phone'] = $_POST['phone'] ?? '';
    go('/');
}
$message = $_SESSION['message'] ?? null;
unset($_SESSION['message']);
?>
<!doctype html><meta name="viewport" content="width=device-width">
<style>body { font: 18px system-ui; padding: 16px } input, button { font: inherit; padding: 8px; display: block; margin: 8px 0 } .bad { color: #b00 }</style>
<form method="post">
  <input type="hidden" name="token" value="<?= token() ?>">
<?php if ($name = $_SESSION['user'] ?? null): ?>
  <h1>Welcome, <?= e($name) ?></h1>
  <button name="out" value="1">Log out</button>
<?php else: ?>
  <h1>Log in</h1>
  <?php if ($message): ?><p class="bad"><?= e($message) ?></p><?php endif ?>
  <input name="phone" placeholder="Phone" value="<?= e($_SESSION['phone'] ?? '') ?>">
  <input name="password" type="password" placeholder="Password">
  <button>Log in</button>
<?php endif ?>
</form>`,"Forgetting session_regenerate_id after the login. An old session number could be known to somebody.","Login-এর পরে session_regenerate_id ভুলে যাওয়া। পুরোনো session number কেউ জেনে থাকতে পারে।","Why exit after header('Location: ...')?","header('Location: ...')-এর পরে exit কেন?","Otherwise the rest of the page still runs and may show secrets.","না হলে পাতার বাকিটা চলে আর গোপন কিছু দেখাতে পারে।",{"lang": "php", "check": "from php_lab import *\nserve(\"login without token #! curl -s -w ' %{http_code}' -d 'phone=017&password=long-enough' $B/\", pages=[(\"wrong\", \"/\", 'await p.fill(\"[name=phone]\", \"017\"); await p.fill(\"[name=password]\", \"guess\"); await p.click(\"button\");'), (\"inside\", None, 'await p.fill(\"[name=password]\", \"long-enough\"); await p.click(\"button\");')], size=(400, 380))"}],
  ],
  adv: [
["Middleware and a router, built by hand · Middleware ও router, হাতে বানানো","Every framework has these two: a table of addresses, and layers around the page. Built once by hand, they lose their magic.","প্রতি framework-এ এ দুটো থাকে: ঠিকানার table, আর পাতার চারপাশে স্তর। একবার হাতে বানালে আর জাদু লাগে না।","The reception of an office: \"third floor, second door\", and on the way there are two guards.","অফিসের reception: \"তিন তলা, দ্বিতীয় দরজা\", আর পথে দুই পাহারাদার।",r`<?php
declare(strict_types=1);

final readonly class Request
{
    public function __construct(public string $method, public string $path, public array $headers) {}
    public static function now(): self
    {
        return new self($_SERVER['REQUEST_METHOD'], parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), array_change_key_case(getallheaders()));
    }
}

final readonly class Response
{
    public function __construct(public mixed $body, public int $status = 200) {}
    public function send(): void
    {
        http_response_code($this->status);
        header('Content-Type: application/json');
        echo json_encode($this->body);
    }
}

final class App
{
    private array $routes = [];
    private array $layers = [];

    public function on(string $method, string $path, callable $do): self
    {
        $this->routes[] = [$method, '#^' . preg_replace('/\{(\w+)\}/', '(?<$1>[^/]+)', $path) . '$#', $do];
        return $this;
    }

    public function with(callable $layer): self { $this->layers[] = $layer; return $this; }

    public function handle(Request $r): Response
    {
        $inner = function (Request $r): Response {
            foreach ($this->routes as [$method, $pattern, $do]) {
                if ($method === $r->method && preg_match($pattern, $r->path, $m)) {
                    return $do(...array_filter($m, is_string(...), ARRAY_FILTER_USE_KEY));
                }
            }
            return new Response(['error' => 'not found'], 404);
        };
        $all = array_reduce(array_reverse($this->layers), fn($next, $layer) => fn($r) => $layer($r, $next), $inner);
        return $all($r);
    }
}

$products = ['1' => 'Rice', '2' => 'Tea'];
(new App)
    ->with(function (Request $r, callable $next) {                       // clock
        $start = hrtime(true);
        $answer = $next($r);
        $fast = hrtime(true) - $start < 100_000_000;                     // 0.1 seconds
        error_log("$r->method $r->path $answer->status " . ($fast ? 'fast' : 'SLOW'));
        return $answer;
    })
    ->with(fn(Request $r, callable $next) => $r->method === 'GET' || ($r->headers['x-key'] ?? '') === 'secret'
        ? $next($r) : new Response(['error' => 'who are you?'], 401))
    ->on('GET', '/products/{id}', fn(string $id) => isset($products[$id]) ? new Response(['name' => $products[$id]]) : new Response(['error' => 'no such product'], 404))
    ->on('POST', '/products', fn() => new Response(['ok' => true], 201))
    ->handle(Request::now())
    ->send();`,"Using this small router for a real product. It is for understanding. Take Laravel or Slim for work.","আসল product-এ এই ছোট router। এটা বোঝার জন্য। কাজে Laravel বা Slim নিন।","Why does one file, index.php, get all requests?","সব request এক file index.php পায় কেন?","Then there is only one entrance to guard.","তখন পাহারা দেওয়ার দরজা একটাই।",{"lang": "php", "check": "from php_lab import *\nserve(\"curl localhost:5000/products/2 #! curl -s $B/products/2\", \"curl localhost:5000/products/99 #! curl -s -w ' %{http_code}' $B/products/99\", \"curl -X POST localhost:5000/products #! curl -s -w ' %{http_code}' -X POST $B/products\", \"curl -X POST -H 'x-key: secret' localhost:5000/products #! curl -s -w ' %{http_code}' -X POST -H 'x-key: secret' $B/products\", log=r\"(fast|SLOW)$\")"}],
["Testing with PHPUnit · PHPUnit দিয়ে test","A test calls your code with known values and compares. Data providers run the same test with many values.","Test জানা মান দিয়ে code ডাকে আর মেলায়। Data provider একই test অনেক মান দিয়ে চালায়।","A scale in the shop: you lay a known weight on it before you trust it.","দোকানের দাঁড়িপাল্লা: বিশ্বাসের আগে জানা ওজন রাখেন।",r`// === src/Delivery.php
<?php
declare(strict_types=1);

namespace App;

interface Distance { public function km(string $city): float; }

final class Delivery
{
    public function __construct(private Distance $distance) {}

    public function price(string $city, int $taka): int
    {
        if ($taka < 1) throw new \InvalidArgumentException('Empty order');
        if ($taka >= 2000) return 0;
        return 40 + (int) ceil(min($this->distance->km($city), 100) * 1.5);
    }
}

// === tests/DeliveryTest.php
<?php
declare(strict_types=1);

use App\{Delivery, Distance};
use PHPUnit\Framework\Attributes\{DataProvider, TestDox};
use PHPUnit\Framework\TestCase;

final class DeliveryTest extends TestCase
{
    private function delivery(float $km): Delivery
    {
        $d = $this->createStub(Distance::class);
        $d->method('km')->willReturn($km);
        return new Delivery($d);
    }

    public static function prices(): array
    {
        return ['next door' => [0.0, 500, 40], 'in town' => [10.0, 500, 55], 'half km counts' => [0.5, 500, 41], 'far away has a limit' => [400.0, 500, 190], 'free from 2000' => [400.0, 2000, 0], 'one taka less' => [10.0, 1999, 55]];
    }

    #[DataProvider('prices')]
    #[TestDox('Price: $_dataName')]
    public function test_price(float $km, int $taka, int $expected): void
    {
        $this->assertSame($expected, $this->delivery($km)->price('Dhaka', $taka));
    }

    public function test_empty_order_is_refused(): void
    {
        $this->expectExceptionMessage('Empty order');
        $this->delivery(1)->price('Dhaka', 0);
    }

    public function test_does_not_ask_the_map_when_it_is_free(): void
    {
        $map = $this->createMock(Distance::class);
        $map->expects($this->never())->method('km');
        (new Delivery($map))->price('Dhaka', 5000);
    }
}`,"Testing private methods. Test what goes in and comes out, then you may change the inside freely.","Private method test করা। যা ঢোকে আর বেরোয় তা test করুন, তাহলে ভেতরটা অবাধে বদলানো যায়।","Stub or mock?","Stub, না mock?","A stub gives answers. A mock also checks that it was called in the right way.","Stub উত্তর দেয়। Mock ঠিকভাবে ডাকা হয়েছে কি না তাও দেখে।",{"lang": "php", "note": ["composer require --dev phpunit/phpunit, then vendor/bin/phpunit tests", "composer require --dev phpunit/phpunit, তারপর vendor/bin/phpunit tests"], "check": "from php_lab import *\nphpunit()"}],
["Fast and safe in real life · আসল জীবনে দ্রুত ও নিরাপদ","OPcache keeps the translated code, FPM runs many PHP workers, and a few settings hide your secrets.","OPcache অনুবাদ করা code রাখে, FPM অনেক PHP worker চালায়, আর কয়েক setting গোপন কথা লুকায়।","A restaurant kitchen prepares in the morning. In the evening it only has to cook.","Restaurant-এর রান্নাঘর সকালে গোছায়। সন্ধ্যায় শুধু রান্না।",r`<?php
declare(strict_types=1);

/* php.ini on the server
     display_errors = Off      log_errors = On      expose_php = Off
     opcache.enable = 1        opcache.validate_timestamps = 0   (then restart after each release)
     session.cookie_secure = 1 session.cookie_httponly = 1       */

set_exception_handler(function (Throwable $e): void {
    $id = bin2hex(random_bytes(3));
    error_log("[$id] " . get_class($e) . ': ' . $e->getMessage());
    echo "Something went wrong. Please tell us this number: <id>\n";
});

// Read a big file in small bites: a generator keeps only one line in memory
function lines(string $file): Generator
{
    $f = fopen($file, 'r');
    try {
        while (($l = fgets($f)) !== false) yield rtrim($l);
    } finally {
        fclose($f);
    }
}

$file = tempnam(sys_get_temp_dir(), 'big');
file_put_contents($file, implode("\n", array_map(fn($i) => "order $i," . $i % 500, range(1, 200_000))));

$before = memory_get_peak_usage();
$sum = 0;
foreach (lines($file) as $line) $sum += (int) explode(',', $line)[1];
echo number_format($sum), ' taka, extra memory below 1 MB: ', var_export(memory_get_peak_usage() - $before < 1_000_000, true), "\n";

$cache = new ArrayObject;                                            // in real life: Redis or APCu
$slow = fn(int $n) => $cache[$n] ??= (function () use ($n) { usleep(50_000); return $n * 2; })();
$t = hrtime(true);
for ($i = 0; $i < 20; $i++) $slow(7);
echo '20 calls in about ', round((hrtime(true) - $t) / 1e8) * 100, " ms instead of 1000\n";

unlink($file);
throw new RuntimeException('database password is wrong: hunter2');`,"display_errors = On on the internet. The visitor then reads paths, queries and sometimes passwords.","Internet-এ display_errors = On। Visitor তখন path, query, কখনো password-ও পড়ে।","What must never lie in the folder public?","public folder-এ কী কখনো থাকবে না?","Everything but index.php, CSS and pictures: no .env, no composer.json, no backups.","index.php, CSS আর ছবি ছাড়া সব: .env নয়, composer.json নয়, backup নয়।",{"lang": "php", "note": ["For a server: php.ini-production as a base, PHP-FPM behind Nginx, or FrankenPHP, one program with web server and PHP together.", "Server-এ: ভিত্তি php.ini-production, Nginx-এর পেছনে PHP-FPM, বা FrankenPHP, web server আর PHP একসাথে এক program।"], "check": "from php_lab import *\nphp(\"-d display_errors=0 -d log_errors=1 -d error_log=errors.txt main.php\", then=[\"what is in the log? #! sed -E 's/^\\\\[[^]]*\\\\] //' errors.txt | head -1 | cut -c1-90\"])"}],
["The usual holes, and how to close them · সাধারণ ফাঁক, আর বন্ধ করার উপায়","Five mistakes cause most break-ins into PHP sites. Each has one simple, fixed answer.","PHP site-এ বেশিরভাগ ঢোকার কারণ পাঁচ ভুল। প্রতিটার একটা সহজ, নির্দিষ্ট উত্তর।","A house: lock the door, close the window, do not leave the key under the mat.","বাড়ি: দরজায় তালা, জানালা বন্ধ, চাবি পাপোশের নিচে নয়।",r`<?php
declare(strict_types=1);

// 1 Text in HTML: always escape while printing
$comment = '<script>steal()</script>';
echo htmlspecialchars($comment, ENT_QUOTES), "\n";

// 2 Values in SQL: always prepare
$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE orders (id INTEGER, owner TEXT); INSERT INTO orders VALUES (1, 'asha'), (2, 'babul')");
$q = $db->prepare('SELECT count(*) FROM orders WHERE owner = ?');
$q->execute(["asha' OR '1'='1"]);
echo 'found: ', $q->fetchColumn(), "\n";

// 3 Whose is it? Ask for the owner in the query
function order(PDO $db, int $id, string $me): string
{
    $q = $db->prepare('SELECT id FROM orders WHERE id = ? AND owner = ?');
    $q->execute([$id, $me]);
    return $q->fetchColumn() ? "order $id" : 'not found';
}
echo order($db, 1, 'asha'), ', ', order($db, 2, 'asha'), "\n";

// 4 Files: choose from a list, never build the path from the input
$pages = ['home' => 'home.php', 'help' => 'help.php'];
foreach (['help', '../../etc/passwd'] as $wish) echo $pages[$wish] ?? '404', ' ';
echo "\n";

// 5 Fetch only from addresses that you know (PHP 8.5 brings a real URL class)
function allowed(string $url): bool
{
    $u = Uri\WhatWg\Url::parse($url);
    return $u && $u->getScheme() === 'https' && in_array($u->getAsciiHost(), ['api.bank.example', 'cdn.example'], true);
}
foreach (['https://api.bank.example/x', 'http://169.254.169.254/', 'https://api.bank.example@evil.example/'] as $url) {
    echo allowed($url) ? 'ok ' : 'no ';
}
echo "\n";`,"Filtering out \"bad words\". There is always one more trick. Separate data from commands instead.","\"খারাপ শব্দ\" ছেঁকে ফেলা। সব সময় আরেকটা কৌশল থাকে। বরং data আর command আলাদা করুন।","Is a framework safe by itself?","Framework কি নিজে থেকেই নিরাপদ?","It gives you safe tools. The question \"is this really his order?\" you have to ask yourself.","নিরাপদ tool দেয়। \"এটা কি সত্যি তার order?\" আপনাকেই জিজ্ঞেস করতে হয়।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
  ],
  job: [
["Project: a library, the rules · Project: library, নিয়মগুলো","Books are lent and brought back, late ones cost money, and nobody lends the last copy twice. All in plain PHP.","বই ধার যায় আর ফেরে, দেরি হলে জরিমানা, শেষ কপি দুইবার যায় না। সব সাধারণ PHP-তে।","The librarian with her card box: a card for each book, a card for each reader.","কার্ডের বাক্সসহ librarian: প্রতি বইয়ের কার্ড, প্রতি পাঠকের কার্ড।",r`-- === src/schema.sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY, phone TEXT NOT NULL UNIQUE, name TEXT NOT NULL, hash TEXT NOT NULL,
  staff INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE books (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
  copies INTEGER NOT NULL CHECK (copies > 0)
);
CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book INTEGER NOT NULL REFERENCES books, reader INTEGER NOT NULL REFERENCES users,
  until TEXT NOT NULL,                             -- 2026-12-24
  returned TEXT, fine INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX one_open_loan ON loans (book, reader) WHERE returned IS NULL;
CREATE INDEX loans_of_reader ON loans (reader);
// === src/Library.php
<?php
declare(strict_types=1);

namespace Library;

use DateTimeImmutable;
use PDO;

/** A rule says no. The text is meant for the reader. */
final class Refused extends \RuntimeException {}

/** The rules of the library. No HTML in here, and the time comes from outside. */
final class Library
{
    public const int DAYS = 14, MOST = 3, FINE = 5;                  // 5 taka for each late day

    public function __construct(private PDO $db) {}

    public static function open(string $file): self
    {
        $db = new PDO("sqlite:$file", options: [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 10]);
        $db->exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON');
        if (!$db->query("SELECT 1 FROM sqlite_master WHERE name = 'users'")->fetchColumn()) {
            $db->exec(file_get_contents(__DIR__ . '/schema.sql'));
        }
        return new self($db);
    }

    public function query(string $sql, array $values = []): \PDOStatement
    {
        $q = $this->db->prepare($sql);
        $q->execute($values);
        return $q;
    }

    /** @return list<array{id: int, title: string, author: string, free: int, mine: int}> */
    public function books(string $word, int $reader): array
    {
        return $this->query(
            'SELECT b.id, title, author, copies - count(l.id) AS free, coalesce(sum(l.reader = ?), 0) AS mine
             FROM books b LEFT JOIN loans l ON l.book = b.id AND l.returned IS NULL
             WHERE title LIKE ? OR author LIKE ? GROUP BY b.id ORDER BY title LIMIT 50',
            [$reader, "%$word%", "%$word%"],
        )->fetchAll();
    }

    public function lend(int $book, int $reader, DateTimeImmutable $today): DateTimeImmutable
    {
        $open = $this->loans($reader, $today);
        if (array_any($open, fn($l) => $l['fine'] > 0)) throw new Refused('Please bring back your late book first');
        if (count($open) >= self::MOST) throw new Refused('You already have ' . self::MOST . ' books');

        $until = $today->modify('+' . self::DAYS . ' days');
        try {
            // asks and writes in one step: nobody can slip in between
            $done = $this->query(
                'INSERT INTO loans (book, reader, until) SELECT :book, :reader, :until
                 WHERE (SELECT copies FROM books WHERE id = :book) > (SELECT count(*) FROM loans WHERE book = :book AND returned IS NULL)',
                ['book' => $book, 'reader' => $reader, 'until' => $until->format('Y-m-d')],
            )->rowCount();
        } catch (\PDOException $e) {
            throw str_contains($e->getMessage(), 'UNIQUE') ? new Refused('You already have this book') : $e;
        }
        return $done ? $until : throw new Refused('No copy is free at the moment');
    }

    public function giveBack(int $loan, DateTimeImmutable $today): int
    {
        $l = $this->query('SELECT until FROM loans WHERE id = ? AND returned IS NULL', [$loan])->fetch() ?: throw new Refused('This loan is closed');
        $fine = self::fine($l['until'], $today);
        $this->query('UPDATE loans SET returned = ?, fine = ? WHERE id = ? AND returned IS NULL', [$today->format('Y-m-d'), $fine, $loan]);
        return $fine;
    }

    public function loans(?int $reader, DateTimeImmutable $today): array
    {
        $rows = $this->query(
            'SELECT l.id, b.title, u.name, l.until FROM loans l JOIN books b ON b.id = l.book JOIN users u ON u.id = l.reader
             WHERE returned IS NULL AND (:r IS NULL OR reader = :r) ORDER BY until', ['r' => $reader])->fetchAll();
        return array_map(fn($l) => [...$l, 'fine' => self::fine($l['until'], $today)], $rows);
    }

    private static function fine(string $until, DateTimeImmutable $today): int
    {
        $late = (int) (new DateTimeImmutable($until))->diff($today->setTime(0, 0))->format('%r%a');
        return max(0, $late) * self::FINE;
    }
}`,"Calculating with the present time inside the rules. Hand the time in, then \"14 days later\" can be tested.","নিয়মের ভেতরে এখনকার সময় দিয়ে হিসাব। সময় বাইরে থেকে দিন, তাহলে \"14 দিন পরে\" test করা যায়।","Why do we count the free copies and not store the number?","খালি কপি গুনি কেন, সংখ্যাটা রাখি না?","Two truths can contradict each other. The list of loans is the only truth.","দুই সত্য একে অন্যের উল্টো হতে পারে। ধারের তালিকাই একমাত্র সত্য।",{"lang": "php", "note": ["The full project is on GitHub in samples/library-php.", "পুরো project GitHub-এ samples/library-php-তে।"], "check": "from php_lab import *\nlibrary_rules()"}],
["Project: pages without a framework · Project: framework ছাড়া পাতা","One entrance, a small router, templates, login and tokens. The same order as in Laravel, only small enough to read in one evening.","এক দরজা, ছোট router, template, login আর token। Laravel-এর মতোই সাজানো, শুধু এক সন্ধ্যায় পড়ার মতো ছোট।","A model of a big ship. Everything is there, only smaller.","বড় জাহাজের model। সব আছে, শুধু ছোট।",r`// === public/index.php
<?php
declare(strict_types=1);

use Library\{Library, Refused};

require __DIR__ . '/../src/Library.php';
require __DIR__ . '/../src/web.php';

session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax', 'use_strict_mode' => true, 'cookie_secure' => isset($_SERVER['HTTPS'])]);
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'");
header('X-Content-Type-Options: nosniff');

$lib = Library::open(getenv('LIBRARY_DB') ?: __DIR__ . '/../library.db');
$today = new DateTimeImmutable('now', new DateTimeZone('Asia/Dhaka'));
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$form = $_SERVER['REQUEST_METHOD'] === 'POST';
$user = $_SESSION['user'] ?? null;

if ($form && !hash_equals(token(), $_POST['token'] ?? '')) {
    http_response_code(419);
    exit('Please open the page again');
}

try {
    match (true) {
        $form && $path === '/login' => login($lib, $_POST['phone'] ?? '', $_POST['password'] ?? ''),
        $form && $path === '/logout' => [session_destroy(), go()],
        !$user => view('login'),
        $form && $path === '/lend' => [say('Please bring it back by ' . $lib->lend((int) $_POST['book'], $user['id'], $today)->format('j F')), go()],
        $form && $path === '/back' && $user['staff'] => [say(($fine = $lib->giveBack((int) $_POST['loan'], $today)) ? "Late: $fine taka, please" : 'Thank you'), go('/desk')],
        $path === '/desk' && $user['staff'] => view('desk', ['loans' => $lib->loans(null, $today)]),
        $path === '/' => view('books', ['books' => $lib->books($_GET['q'] ?? '', $user['id']), 'loans' => $lib->loans($user['id'], $today), 'user' => $user]),
        default => [http_response_code(404), view('missing')],
    };
} catch (Refused $e) {
    say($e->getMessage());
    go($path === '/back' ? '/desk' : '/');
}
// === src/web.php
<?php
declare(strict_types=1);

/** The small helpers around the pages: escaping, token, session, templates. */

function e(string|int|null $s): string { return htmlspecialchars((string) $s, ENT_QUOTES); }
function token(): string { return $_SESSION['token'] ??= bin2hex(random_bytes(32)); }
function field(): string { return '<input type="hidden" name="token" value="' . token() . '">'; }
function say(string $text): void { $_SESSION['say'] = $text; }
function go(string $to = '/'): never { header("Location: $to", true, 303); exit; }

function view(string $name, array $data = []): void
{
    extract($data);
    ob_start();
    require __DIR__ . "/../views/$name.php";                        // $name is always written by us
    $main = ob_get_clean();
    $said = $_SESSION['say'] ?? null;
    unset($_SESSION['say']);
    require __DIR__ . '/../views/layout.php';
}

function login(Library\Library $lib, string $phone, string $password): void
{
    static $nobody = '$2y$12$usesomesillystringforexaO0yFFB6gKXzN1yG9xpS5M1Vl3GqVq9rS';
    $u = $lib->query('SELECT * FROM users WHERE phone = ?', [$phone])->fetch();
    if (!password_verify($password, $u['hash'] ?? $nobody) || !$u) {
        say('Phone or password is wrong');
        go();
    }
    session_regenerate_id(true);
    $_SESSION['user'] = ['id' => $u['id'], 'name' => $u['name'], 'staff' => (bool) $u['staff']];
    go();
}
// === views/books.php
<?php if ($loans): ?><h2>With you</h2>
<?php foreach ($loans as $l): ?>
  <div class="card"><b><?= e($l['title']) ?></b><small class="<?= $l['fine'] ? 'late' : '' ?>">until <?= e($l['until']) ?><?= $l['fine'] ? ", {$l['fine']} taka" : '' ?></small></div>
<?php endforeach ?><?php endif ?>
<h2>Our books</h2>
<form><input name="q" value="<?= e($_GET['q'] ?? '') ?>" placeholder="Title or author" aria-label="Search"></form>
<?php foreach ($books as $b): ?>
  <div class="card"><span><b><?= e($b['title']) ?></b><br><small><?= e($b['author']) ?>, <?= $b['free'] ?> free</small></span>
  <?php if ($b['free'] && !$b['mine']): ?><form method="post" action="/lend"><?= field() ?><button name="book" value="<?= $b['id'] ?>">Borrow</button></form><?php endif ?></div>
<?php endforeach ?>
<?php if (!$books): ?><p>Nothing found.</p><?php endif ?>`,"Printing HTML inside the rules. Rules decide, pages show.","নিয়মের ভেতরে HTML print। নিয়ম ঠিক করে, পাতা দেখায়।","Would you build a customer project like this?","Customer-এর project এভাবে বানাবেন?","No, with Laravel. But after this project you understand what Laravel does for you.","না, Laravel দিয়ে। কিন্তু এর পরে বুঝবেন Laravel আপনার জন্য কী করে।",{"lang": "php", "check": "from php_lab import *\nlibrary_pages()"}],
["Project: tests and Docker · Project: test ও Docker","PHPUnit plays readers, late returns and a crowd. FrankenPHP serves the site as one container.","PHPUnit পাঠক, দেরি আর ভিড় সাজায়। FrankenPHP site-টা এক container হিসেবে দেয়।","Before the library opens, the staff plays \"customer\" for a day.","Library খোলার আগে কর্মীরা একদিন \"পাঠক\" সাজেন।",r`// === tests/LibraryTest.php
<?php
declare(strict_types=1);

use Library\{Library, Refused};
use PHPUnit\Framework\TestCase;

require_once __DIR__ . '/../src/Library.php';

final class LibraryTest extends TestCase
{
    private Library $lib;
    private DateTimeImmutable $today;

    protected function setUp(): void
    {
        $this->lib = self::library(':memory:');
        $this->today = new DateTimeImmutable('2026-12-01 15:00');
    }

    private static function library(string $file): Library
    {
        $lib = Library::open($file);
        foreach (range(1, 30) as $i) $lib->query('INSERT INTO users (phone, name, hash) VALUES (?, ?, ?)', ["017$i", "Reader $i", 'x']);
        foreach ([1, 3, 1, 1, 1] as $i => $n) $lib->query('INSERT INTO books (title, author, copies) VALUES (?, ?, ?)', ["Book $i", 'A', $n]);
        return $lib;
    }

    private function refused(string $why, callable $try): void
    {
        try { $try(); } catch (Refused $e) { $this->assertStringContainsString($why, $e->getMessage()); return; }
        $this->fail("Nobody said: $why");
    }

    public function test_lend_and_bring_back_in_time(): void
    {
        $this->assertSame('2026-12-15', $this->lib->lend(1, 1, $this->today)->format('Y-m-d'));
        $this->refused('No copy', fn() => $this->lib->lend(1, 2, $this->today));
        $this->assertSame(0, $this->lib->giveBack(1, $this->today->modify('+14 days')));
        $this->lib->lend(1, 2, $this->today);
        $this->refused('closed', fn() => $this->lib->giveBack(1, $this->today));
    }

    public function test_late_costs_five_taka_a_day(): void
    {
        $this->lib->lend(1, 1, $this->today);
        $this->assertSame(5, $this->lib->giveBack(1, $this->today->modify('+15 days')));
    }

    public function test_limits(): void
    {
        $this->lib->lend(2, 1, $this->today);
        $this->refused('already have this book', fn() => $this->lib->lend(2, 1, $this->today));
        $this->lib->lend(1, 1, $this->today);
        $this->lib->lend(3, 1, $this->today);
        $this->refused('already have 3', fn() => $this->lib->lend(4, 1, $this->today));
        $this->refused('late book', fn() => $this->lib->lend(4, 1, $this->today->modify('+20 days')));
    }

    public function test_20_processes_want_a_book_with_3_copies(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'lib');
        self::library($file);
        $all = array_map(fn($i) => popen(PHP_BINARY . ' ' . __DIR__ . "/crowd.php $file $i", 'r'), range(1, 20));
        $given = array_sum(array_map(fn($p) => (int) stream_get_contents($p), $all));
        array_map(pclose(...), $all);
        $this->assertSame(3, $given);
    }
}
// === tests/crowd.php
<?php
// One reader of the crowd: php crowd.php file reader
require __DIR__ . '/../src/Library.php';
[, $file, $reader] = $argv;
$lib = Library\Library::open($file);
time_sleep_until(ceil(microtime(true) / 0.5) * 0.5);                // all start at the same moment
try {
    $lib->lend(2, (int) $reader, new DateTimeImmutable('2026-12-01'));
    echo 1;
} catch (Library\Refused) {
    echo 0;
}
# === Dockerfile
FROM dunglas/frankenphp:php8.5-alpine
ENV SERVER_NAME=:8080 LIBRARY_DB=/data/library.db
WORKDIR /app
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && mkdir -p /data && chown -R www-data /data /config
COPY public public
COPY src src
COPY views views
COPY seed.php .
USER www-data
VOLUME /data
EXPOSE 8080`,"Testing only on a quiet afternoon. The interesting bugs come at the rush hour.","শুধু শান্ত বিকেলে test। মজার bug আসে ভিড়ের সময়।","How do we test a crowd in PHP, which does one thing at a time?","PHP একবারে এক কাজ করে, ভিড় test করি কীভাবে?","We start many PHP processes at once, all with the same database file.","একসাথে অনেক PHP process চালাই, সবার database file এক।",{"lang": "php", "check": "from php_lab import *\nlibrary_tests()"}],
["Interview: PHP · Interview: PHP","The questions that nearly every company asks, and a small live task.","প্রায় সব company যা জিজ্ঞেস করে, আর ছোট live কাজ।","A driving lesson with the examiner: calm, signs, mirror.","পরীক্ষকের সাথে গাড়ি চালানো: শান্ত, সংকেত, আয়না।",r`<?php
//  1 == or ===?                    loose with guessing / value and type
//  2 include, require, _once?      warning / fatal error / only one time
//  3 abstract class or interface?  common code / only a promise
//  4 self, static, $this?          class where written / class that was called / the object
//  5 How does PHP-FPM work?        a pool of processes, each one does one request and forgets everything
//  6 Session and cookie?           data on the server / small text in the browser, holds the session number
//  7 What is Composer's autoload?  loads the file of a class when it is first used (PSR-4)
//  8 How do you store passwords?   password_hash, password_verify, never md5
//  9 Dependency injection?         hand the helpers in through the constructor
// 10 N+1?                          one query for each row instead of one for all

// 11 self or static: what is printed?
class A { public static function a() { return new self; } public static function b() { return new static; } }
class B extends A {}
echo get_class(B::a()), ' ', get_class(B::b()), "\n";

// 12 References: what is in $xs?
$xs = [1, 2, 3];
foreach ($xs as &$x) $x *= 2;
foreach ($xs as $x);
echo json_encode($xs), "\n";

// New in 8.5
final readonly class Point
{
    public function __construct(public int $x, public int $y) {}
    public function atY(int $y): self { return clone($this, ['y' => $y]); }
}
$p = (new Point(1, 2))->atY(9);
echo "$p->x $p->y ", array_first([7, 8]), "\n";

// Live task: the most frequent words
$text = 'the cat and the dog and the bird';
$words = array_count_values(explode(' ', $text));
arsort($words);
echo json_encode(array_slice($words, 0, 2)), "\n";`,"Showing code from old tutorials with mysql_query. It has been gone since 2015.","পুরোনো tutorial-এর mysql_query-ওয়ালা code দেখানো। 2015 থেকে এটা নেই।","What is new in PHP 8.5?","PHP 8.5-এ নতুন কী?","The pipe |>, clone with new values, array_first and array_last, real URL classes, #[\\NoDiscard].","Pipe |>, নতুন মানসহ clone, array_first আর array_last, আসল URL class, #[\\NoDiscard]।",{"lang": "php", "check": "from php_lab import *\nphp()"}],
  ],
};
