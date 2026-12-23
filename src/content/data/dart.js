const r = String.raw;
export default {
  basic: [
["Your first Dart program · প্রথম Dart program","Dart is the language of Flutter. A program starts at main, and print shows a line.","Dart হলো Flutter-এর ভাষা। Program main থেকে শুরু, print এক লাইন দেখায়।","main is the front door of a house. Whoever comes in goes through it.","main হলো বাড়ির সদর দরজা। যে-ই ঢোকে, এখান দিয়েই ঢোকে।",r`void main() {
  final name = 'Rahim';
  var cups = 2;
  const price = 15;

  print('Welcome, $name!');
  print('$cups cups cost ${"$"}{cups * price} taka');

  cups = cups + 1;
  print('One more: ${"$"}{cups * price} taka');
}`,"Forgetting the semicolon at the end of a line.","লাইনের শেষে semicolon ভুলে যাওয়া।","What does $name do inside a text?","লেখার ভেতরে $name কী করে?","It puts the value there. For a calculation write ${price * 2}.","সেখানে মান বসায়। হিসাবের জন্য লিখুন ${price * 2}।",{"lang": "dart", "note": ["Install Flutter from docs.flutter.dev, Dart comes with it. Without installing: dartpad.dev in the browser.", "docs.flutter.dev থেকে Flutter install করুন, Dart সাথেই আসে। Install ছাড়া: browser-এ dartpad.dev।"], "check": "from flutter_lab import *\ndart()"}],
["Types and calculating · Type ও হিসাব","Each value has a type: int, double, String, bool. Dart finds it out by itself and then watches over it.","প্রতি মানের type আছে: int, double, String, bool। Dart নিজে বোঝে, তারপর পাহারা দেয়।","Labels on spice jars. Nobody puts salt into the sugar jar any more.","মসলার বয়ামে label। কেউ আর চিনির বয়ামে লবণ দেয় না।",r`void main() {
  int apples = 7;
  double weight = 1.5;
  bool fresh = true;
  String shop = 'New Market';

  print('${"$"}{apples / 2}  ${"$"}{apples ~/ 2}  ${"$"}{apples % 2}');
  print('$shop, ${"$"}{weight * 80} taka, fresh: $fresh');
  print(0.1 + 0.2);

  final typed = '250';
  final money = int.parse(typed);
  print(money + 1);
  print(int.tryParse('12o'));          // a letter o, not a zero

  print('taka: ' + 99.5.toStringAsFixed(2));
  print('  Dhaka '.trim().toUpperCase());
}`,"7 / 2 is 3.5 in Dart. For whole numbers write 7 ~/ 2.","Dart-এ 7 / 2 হলো 3.5। পূর্ণসংখ্যার জন্য লিখুন 7 ~/ 2।","Why do we store money as whole numbers?","টাকা পূর্ণসংখ্যায় রাখি কেন?","0.1 + 0.2 is not exactly 0.3. Count in poisha or in full taka.","0.1 + 0.2 ঠিক 0.3 নয়। পয়সায় বা পুরো টাকায় গুনুন।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Null safety: nothing is also something · Null safety: কিছু না থাকাও কিছু","A value can only be empty (null) if its type has a question mark. Dart checks this before the program runs.","Type-এ প্রশ্নচিহ্ন থাকলেই মান খালি (null) হতে পারে। Program চলার আগেই Dart এটা দেখে।","A form with a star at some fields. Fields without a star may stay empty.","Form-এর কিছু ঘরে তারা চিহ্ন। তারা ছাড়া ঘর খালি রাখা যায়।",r`String? findPhone(String name) => name == 'Asha' ? '01711111111' : null;

void main() {
  for (final name in ['Asha', 'Babul']) {
    final phone = findPhone(name);

    print('$name: ${"$"}{phone ?? 'no phone'}');
    print('  letters: ${"$"}{phone?.length}');

    if (phone != null) {
      print('  starts with ${"$"}{phone.substring(0, 3)}');
    }
  }

  String? city;
  city ??= 'Dhaka';
  print(city.length);

  print(findPhone('Babul')!.length);       // a broken promise
}`,"Writing ! everywhere until the red lines are gone. Each ! is a promise that can crash.","লাল দাগ না যাওয়া পর্যন্ত সবখানে ! দেওয়া। প্রতি ! একটা কথা দেওয়া, যা crash করতে পারে।","What does phone ?? 'none' mean?","phone ?? 'none' মানে কী?","Take phone, but if it is null, take 'none'.","phone নাও, null হলে 'none' নাও।",{"lang": "dart", "check": "from flutter_lab import *\ndart(ok=False)"}],
["Decisions and loops · সিদ্ধান্ত ও loop","if chooses a way, for repeats, switch gives back a value for each case.","if পথ বাছে, for বারবার করে, switch প্রতি অবস্থার জন্য মান দেয়।","A traffic light: red stop, green go, yellow slow down.","Traffic light: লাল থামুন, সবুজ যান, হলুদ আস্তে।",r`String grade(int marks) => switch (marks) {
  >= 80 => 'A+',
  >= 70 => 'A',
  >= 33 => 'pass',
  _ => 'try again',
};

void main() {
  for (final m in [91, 74, 40, 12]) {
    print('$m -> ${"$"}{grade(m)}');
  }

  var sum = 0;
  for (var i = 1; i <= 5; i++) {
    if (i == 3) continue;
    sum += i;
  }
  print('sum without 3: $sum');

  var money = 100, days = 0;
  while (money >= 30) {
    money -= 30;
    days++;
  }
  print('lunch for $days days, $money taka left');
}`,"Counting to <= length in a list. The last place is length - 1.","List-এ <= length পর্যন্ত গোনা। শেষ ঘর length - 1।","When do you take switch instead of if?","কখন if-এর বদলে switch?","When one value has many possible cases.","এক মানের অনেক অবস্থা হলে।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Functions · Function","A function gives a name to some work. Named parameters make each call readable like a sentence.","Function কাজকে নাম দেয়। Named parameter প্রতি call-কে বাক্যের মতো পড়ার যোগ্য করে।","A recipe: you say \"tea, two sugar\", and need not explain how to boil water.","রেসিপি: বলেন \"চা, দুই চিনি\", পানি ফোটানো বোঝাতে হয় না।",r`int total({required int cups, int price = 15, bool student = false}) {
  final sum = cups * price;
  return student ? sum ~/ 2 : sum;
}

String hello(String name, [String? title]) => title == null ? 'Hi $name' : 'Hi $title $name';

/// A function that makes functions.
int Function(int) times(int n) => (x) => x * n;

void main() {
  print(total(cups: 2));
  print(total(cups: 2, student: true));
  print(total(price: 20, cups: 3));

  print(hello('Karim'));
  print(hello('Karim', 'Dr.'));

  final double_ = times(2);
  print(double_(21));

  [3, 1, 2].forEach((x) => print('no. $x'));
}`,"order(2, 5, true): after a week nobody knows what 5 and true mean.","order(2, 5, true): এক সপ্তাহ পরে কেউ জানে না 5 আর true কী।","What is the difference between required and a default value?","required আর default value-র পার্থক্য?","required must be given at each call. With a default you can leave it out.","required প্রতি call-এ দিতেই হয়। Default থাকলে বাদ দেওয়া যায়।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
  ],
  mid: [
["List, Set and Map · List, Set ও Map","A list has an order, a set has nothing twice, a map finds a value by its key.","List-এ ক্রম আছে, set-এ কিছু দুইবার নেই, map key দিয়ে মান খোঁজে।","A queue, a guest list, and a phone book.","লাইন, অতিথির তালিকা, আর phone book।",r`void main() {
  final prices = [120, 45, 300, 45];

  print(prices.where((p) => p < 200).map((p) => p + 5).toList());
  print(prices.fold<int>(0, (sum, p) => sum + p));
  print(prices.toSet());
  print([...prices]..sort());

  final stock = {'rice': 12, 'oil': 0};
  stock['egg'] = 30;
  print(stock['salt'] ?? 'no salt here');
  for (final MapEntry(key: name, value: n) in stock.entries) {
    print('$name ${"$"}{n == 0 ? 'is empty' : n}');
  }

  final admin = true;
  final menu = ['Home', 'Orders', if (admin) 'Users', for (final n in stock.keys) 'Buy $n'];
  print(menu);
}`,"Changing a list while a loop runs over it. Dart stops with an error.","Loop চলার সময় সেই list বদলানো। Dart error দিয়ে থামে।","What does ... do in [...a, 4]?","[...a, 4]-এ ... কী করে?","It unpacks a, so that its things lie directly in the new list.","a-কে খোলে, তার জিনিসগুলো সরাসরি নতুন list-এ আসে।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Classes, the short modern way · Class, নতুন ছোট নিয়মে","A class describes a thing: what it has and what it can do. Since Dart 3.13 one line is often enough.","Class একটা জিনিস বর্ণনা করে: কী আছে, কী পারে। Dart 3.13 থেকে প্রায়ই এক লাইনই যথেষ্ট।","The plan of a house, and the houses built from it.","বাড়ির নকশা, আর তা থেকে বানানো বাড়িগুলো।",r`/// New: the constructor stands in the first line.
class const Product(final String name, final int price, {final int stock = 0}) {
  bool get canBuy => stock > 0;

  Product copyWith({int? price, int? stock}) => Product(name, price ?? this.price, stock: stock ?? this.stock);

  @override
  String toString() => '$name $price taka ($stock)';

  @override
  bool operator ==(Object o) => o is Product && o.name == name && o.price == price && o.stock == stock;
  @override
  int get hashCode => Object.hash(name, price, stock);
}

/// The long way. You will still see it in most code.
class Account {
  Account(this.owner, {int start = 0}) : _taka = start;
  final String owner;
  int _taka;

  int get taka => _taka;
  void pay(int amount) {
    if (amount > _taka) throw StateError('Not enough money');
    _taka -= amount;
  }
}

void main() {
  const rice = Product('Rice', 80, stock: 5);
  final cheaper = rice.copyWith(price: 70);
  print('$rice  ->  $cheaper');
  print(rice == Product('Rice', 80, stock: 5));
  print(cheaper.canBuy);

  final a = Account('Asha', start: 100)..pay(30);
  print('${"$"}{a.owner} has ${"$"}{a.taka}');
}`,"Thinking that two objects with the same content are equal. Dart compares the address, until you define ==.","একই জিনিসের দুই object সমান ভাবা। == না লিখলে Dart ঠিকানা মেলায়।","How do you change a value that is final?","final মান কীভাবে বদলাবেন?","You make a new object with copyWith. The old one stays.","copyWith দিয়ে নতুন object। পুরোনোটা থাকে।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Enum, sealed and patterns · Enum, sealed ও pattern","An enum is a fixed list of names. A sealed class says: these are all cases, and Dart checks that you have forgotten none.","Enum হলো নামের স্থির তালিকা। Sealed class বলে: এগুলোই সব অবস্থা, আর কোনোটা ভুললে Dart ধরে।","A parcel can be on the way, delivered or lost. There is no fourth.","Parcel পথে, পৌঁছেছে, বা হারিয়েছে। চতুর্থ নেই।",r`enum Size(final int taka) { small(10), large(20) }

sealed class const Load();
class const Loading() extends Load;
class const Failed(final String why) extends Load;
class const Loaded(final List<String> names) extends Load;

String show(Load state) => switch (state) {
  Loading() => 'please wait...',
  Failed(:final why) => 'Sorry: $why',
  Loaded(names: []) => 'nothing here yet',
  Loaded(names: [final only]) => 'only $only',
  Loaded(names: [final first, ...]) => '$first and ${"$"}{state.names.length - 1} more',
};

/// A record: two values at once, without a class.
({int min, int max}) range(List<int> xs) => (min: xs.reduce((a, b) => a < b ? a : b), max: xs.reduce((a, b) => a > b ? a : b));

void main() {
  Size cup = .large;                        // short for Size.large
  print('${"$"}{cup.name}: ${"$"}{cup.taka} taka');

  for (final s in const [Loading(), Failed('no internet'), Loaded([]), Loaded(['Asha']), Loaded(['Asha', 'Babul', 'Chan'])]) {
    print(show(s));
  }

  final (:min, :max) = range([7, 3, 9]);
  print('$min to $max');
}`,"Three bools: loading, hasError, hasData. Then \"loading and error\" is possible too. Take sealed.","তিন bool: loading, hasError, hasData। তখন \"loading আর error\" একসাথে সম্ভব। sealed নিন।","What happens if you add a new case to a sealed class?","Sealed class-এ নতুন অবস্থা যোগ করলে?","Each switch that does not know it turns red, before the program runs.","যে switch চেনে না, সেগুলো লাল হয়, program চলার আগেই।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["When something goes wrong · কিছু ভুল হলে","throw reports a problem, try/catch handles it, finally always tidies up.","throw সমস্যা জানায়, try/catch সামলায়, finally সব সময় গোছায়।","A fuse at home: only the one room gets dark, not the whole house.","ঘরের fuse: শুধু এক ঘর অন্ধকার, পুরো বাড়ি নয়।",r`class const NoMoney(final int missing) implements Exception {
  @override
  String toString() => '$missing taka are missing';
}

int buy(int wallet, String price) {
  final p = int.parse(price);
  if (p > wallet) throw NoMoney(p - wallet);
  return wallet - p;
}

void main() {
  for (final price in ['60', '250', 'free']) {
    try {
      print('left: ${"$"}{buy(100, price)}');
    } on NoMoney catch (e) {
      print('Please top up, $e');
    } on FormatException {
      print('"$price" is not a number');
    } finally {
      print('-- next');
    }
  }

  try {
    <int>[].first;
  } catch (e, where) {
    print('$e');
    print(where.toString().split('\n').any((l) => l.contains('main')) ? 'the trace shows the way to main' : '');
  }
}`,"catch (e) {} with nothing inside. The error is gone and so is every hint.","catch (e) {} ভেতরে খালি। Error উধাও, সব সূত্রও উধাও।","What is the difference between Exception and Error in Dart?","Dart-এ Exception আর Error-এর পার্থক্য?","An Exception can happen in life, so handle it. An Error is a mistake in the code, so repair it.","Exception জীবনে ঘটে, সামলান। Error হলো code-এর ভুল, ঠিক করুন।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Waiting: Future, async, await · অপেক্ষা: Future, async, await","A Future is a promise: the value comes later. await waits for it, and meanwhile the app stays awake.","Future হলো কথা দেওয়া: মান পরে আসবে। await অপেক্ষা করে, এর মধ্যে app জেগে থাকে।","You get a token at the burger shop. You can sit down until your number is called.","Burger দোকানে token পান। Number ডাকা পর্যন্ত বসতে পারেন।",r`import 'dart:async';

Future<String> cook(String dish, int ms) async {
  await Future.delayed(Duration(milliseconds: ms));
  if (dish == 'fish') throw Exception('no fish today');
  return dish;
}

Future<void> main() async {
  final watch = Stopwatch()..start();
  String time() => '${"$"}{(watch.elapsedMilliseconds / 100).floor() / 10} s';

  final a = await cook('rice', 300);
  final b = await cook('dal', 300);
  print('$a, $b one after the other: ${"$"}{time()}');

  watch.reset();
  final (c, d) = await (cook('rice', 300), cook('dal', 300)).wait;
  print('$c, $d together: ${"$"}{time()}');

  try {
    await cook('fish', 100);
  } on Exception catch (e) {
    print(e);
  }

  try {
    await cook('biryani', 5000).timeout(Duration(milliseconds: 200));
  } on TimeoutException {
    print('too slow, we go somewhere else');
  }
}`,"Three awaits one after the other, though the things do not need each other. Start them together.","তিন await পরপর, অথচ একে অন্যকে লাগে না। একসাথে শুরু করুন।","Does await stop the whole program?","await কি পুরো program থামায়?","No, only this function. Others go on.","না, শুধু এই function। অন্যরা চলে।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Stream: many values over time · Stream: সময়ের সাথে অনেক মান","A Future gives one value, a Stream gives again and again. listen or await for receives them.","Future এক মান দেয়, Stream বারবার দেয়। listen বা await for দিয়ে নিন।","A Future is one parcel. A Stream is the daily newspaper.","Future এক parcel। Stream রোজকার খবরের কাগজ।",r`import 'dart:async';

/// async* and yield: a function that delivers bit by bit.
Stream<int> riderDistance() async* {
  for (var km = 5; km >= 0; km--) {
    await Future.delayed(Duration(milliseconds: 30));
    yield km;
  }
}

Future<void> main() async {
  await for (final km in riderDistance().where((k) => k.isOdd)) {
    print('$km km away');
  }
  print(await riderDistance().map((k) => k * 1000).toList());

  // Your own source: you put something in, others hear it.
  final chat = StreamController<String>.broadcast();
  final asha = chat.stream.listen((m) => print('Asha reads: $m'));
  chat.stream.listen((m) => print('Babul reads: $m'));

  chat.add('Hello');
  await Future.delayed(Duration.zero);
  await asha.cancel();
  chat.add('Is anybody here?');
  await chat.close();
}`,"Never cancelling a listener. It goes on working after the screen is closed.","Listener কখনো cancel না করা। Screen বন্ধের পরেও চলে।","Where do you meet streams in a phone app?","Phone app-এ stream কোথায় পান?","GPS places, chat messages, each letter in a search field, the internet going on and off.","GPS-এর জায়গা, chat, search-এর প্রতি অক্ষর, internet আসা-যাওয়া।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
  ],
  adv: [
["JSON to objects and back · JSON থেকে object, আর উল্টো","Servers talk in JSON. fromJson makes safe objects of it, at one single place.","Server JSON-এ কথা বলে। fromJson তা থেকে নিরাপদ object বানায়, একটাই জায়গায়।","At the border the passport is checked once. After that you move freely.","সীমান্তে passport একবার দেখে। তারপর অবাধে ঘোরেন।",r`import 'dart:convert';

class const Item(final String name, final double kg, final DateTime? sold) {
  factory fromJson(Map<String, dynamic> j) => switch (j) {
    {'name': String name, 'kg': num kg} => Item(name, kg.toDouble(), DateTime.tryParse(j['sold'] as String? ?? '')),
    _ => throw FormatException('This is no item: $j'),
  };

  Map<String, dynamic> toJson() => {'name': name, 'kg': kg, if (sold != null) 'sold': sold!.toIso8601String()};
}

void main() {
  final answer = '[{"name":"Rice","kg":5,"sold":"2026-12-24T10:30:00Z"},{"name":"Dal","kg":1.5,"extra":true}]';

  final items = [for (final j in jsonDecode(answer)) Item.fromJson(j)];
  for (final i in items) {
    print('${"$"}{i.name}: ${"$"}{i.kg} kg, sold ${"$"}{i.sold?.toLocal().year ?? 'not yet'}');
  }
  print(jsonEncode(items));

  try {
    Item.fromJson({'name': 'Salt', 'kg': 'two'});
  } on FormatException catch (e) {
    print(e.message);
  }
}`,"Carrying data['user']['name'] through the whole app. One typing mistake, and it crashes at the customer's.","পুরো app-এ data['user']['name'] নিয়ে ঘোরা। এক বানান ভুল, আর customer-এর কাছে crash।","The server sends 5 one time and 5.0 the next. What now?","Server একবার 5, আরেকবার 5.0 পাঠায়। এখন?","Read it as num and then call toDouble().","num হিসেবে পড়ে toDouble() করুন।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Interfaces and mixins · Interface ও mixin","An interface says what something can do, not how. In a test you put something else behind it.","Interface বলে কী পারে, কীভাবে তা নয়। Test-এ পেছনে অন্য কিছু বসানো যায়।","A power socket: lamp, fan and charger all fit.","Socket: বাতি, পাখা, charger সবই লাগে।",r`abstract interface class Payment {
  Future<String> pay(int taka);
}

mixin Log {
  final lines = <String>[];
  void log(String s) => lines.add('[$runtimeType] $s');
}

class Bkash with Log implements Payment {
  @override
  Future<String> pay(int taka) async {
    log('sending $taka');
    return 'TX$taka';
  }
}

class Cash implements Payment {
  @override
  Future<String> pay(int taka) async => 'paper';
}

/// The shop does not know which payment it has.
class Shop(final Payment payment) {
  Future<String> sell(String what, int taka) async => '$what sold, receipt ${"$"}{await payment.pay(taka)}';
}

extension Money on int {
  String get taka => '৳$this';
}

Future<void> main() async {
  final bkash = Bkash();
  for (final p in <Payment>[bkash, Cash()]) {
    print(await Shop(p).sell('Shirt', 900));
  }
  print(bkash.lines);
  print(900.taka);
}`,"Inheriting only to save three lines. Better give the object as a part of yours.","তিন লাইন বাঁচাতে inherit করা। বরং object-টাকে নিজের অংশ হিসেবে নিন।","What is a mixin good for?","Mixin কী কাজে লাগে?","It gives several classes the same small ability, for example logging.","কয়েক class-কে একই ছোট ক্ষমতা দেয়, যেমন log।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Generics: one code for many types · Generics: অনেক type-এর এক code","<T> is a place holder for a type. The same cache works for users, products and texts, and Dart still checks everything.","<T> হলো type-এর জায়গা ধরা। একই cache user, product, text-এ চলে, আর Dart তবু সব যাচাই করে।","A lunch box. It does not matter what is in it, but the label says it.","Tiffin box। ভেতরে যা-ই থাক, label বলে দেয়।",r`class Cache<T>(final Duration keep) {
  final _box = <String, ({T value, DateTime until})>{};

  Future<T> get(String key, Future<T> Function() load) async {
    final hit = _box[key];
    if (hit != null && hit.until.isAfter(DateTime.now())) return hit.value;
    final value = await load();
    _box[key] = (value: value, until: DateTime.now().add(keep));
    return value;
  }
}

T biggest<T extends Comparable<T>>(Iterable<T> xs) => xs.reduce((a, b) => a.compareTo(b) >= 0 ? a : b);

extension Groups<T> on Iterable<T> {
  Map<K, List<T>> groupBy<K>(K Function(T) key) {
    final out = <K, List<T>>{};
    for (final x in this) {
      (out[key(x)] ??= []).add(x);
    }
    return out;
  }
}

Future<void> main() async {
  var asked = 0;
  final cache = Cache<int>(Duration(milliseconds: 100));
  Future<int> price() => cache.get('rice', () async => 80 + asked++);

  print([await price(), await price(), await price()]);
  await Future.delayed(Duration(milliseconds: 120));
  print('later: ${"$"}{await price()}, the server was asked $asked times');

  print(biggest(['Asha', 'Zara', 'Mina']));
  print(biggest<num>([3, 9.5, 7]));
  print(['tea', 'milk', 'toast', 'mango'].groupBy((w) => w[0]));
}`,"Using dynamic instead. Then nobody checks any more, and the mistake appears only in use.","বদলে dynamic। তখন কেউ যাচাই করে না, ভুল ব্যবহারের সময় ধরা পড়ে।","What does <T extends Comparable<T>> mean?","<T extends Comparable<T>> মানে?","Only types that can be compared with each other are allowed.","শুধু সেই type যা একে অন্যের সাথে তুলনা করা যায়।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Isolates: heavy work beside · Isolate: ভারী কাজ পাশে","Dart does one thing at a time. An isolate is a second worker with its own memory, for heavy calculations.","Dart একবারে এক কাজ করে। Isolate হলো নিজের memory-সহ দ্বিতীয় কর্মী, ভারী হিসাবের জন্য।","A second cook in a second kitchen. You send him the order and get the finished dish back.","দ্বিতীয় রান্নাঘরে দ্বিতীয় বাবুর্চি। Order পাঠান, তৈরি খাবার ফেরত পান।",r`import 'dart:async';
import 'dart:isolate';

int primesBelow(int n) {
  var count = 0;
  for (var i = 2; i < n; i++) {
    var prime = true;
    for (var d = 2; d * d <= i; d++) {
      if (i % d == 0) { prime = false; break; }
    }
    if (prime) count++;
  }
  return count;
}

/// Counts how often the "screen" can draw while the work is running.
Future<(int, int)> framesDuring(FutureOr<int> Function() work) async {
  var frames = 0;
  final screen = Timer.periodic(Duration(milliseconds: 16), (_) => frames++);
  await Future.delayed(Duration(milliseconds: 1));
  final result = await work();
  screen.cancel();
  return (result, frames);
}

Future<void> main() async {
  final (a, f1) = await framesDuring(() => primesBelow(1500000));
  print('$a primes, here:       the screen stood still: ${"$"}{f1 == 0}');

  final (b, f2) = await framesDuring(() => Isolate.run(() => primesBelow(1500000)));
  print('$b primes, in isolate: the screen stood still: ${"$"}{f2 == 0}');
}`,"Thinking that async makes heavy work quick. async only waits. Calculating still blocks.","async ভারী কাজ দ্রুত করে ভাবা। async শুধু অপেক্ষা করে। হিসাব তবু আটকায়।","When is an isolate worth it?","Isolate কখন লাভজনক?","From about 16 ms of calculation: big JSON, pictures, encryption. A screen draws a picture each 16 ms.","প্রায় 16 ms-এর বেশি হিসাবে: বড় JSON, ছবি, encryption। Screen প্রতি 16 ms-এ একবার আঁকে।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
["Talk to a server, and be one · Server-এর সাথে কথা, আর নিজেই server","package:http asks servers. With package:shelf you write a server in Dart, so the whole team uses one language.","package:http server-কে জিজ্ঞেস করে। package:shelf দিয়ে Dart-এই server লেখেন, পুরো team এক ভাষা।","Guest and waiter speak the same dialect.","অতিথি আর waiter একই আঞ্চলিক ভাষায় কথা বলে।",r`import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as io;
import 'package:shelf_router/shelf_router.dart';

Response json(Object body, [int status = 200]) =>
    Response(status, body: jsonEncode(body), headers: {'content-type': 'application/json'});

Middleware needsKey(String key) => (next) => (req) =>
    req.headers['x-key'] == key ? next(req) : json({'error': 'Who are you?'}, 401);

Handler makeApi() {
  final notes = <int, String>{1: 'buy milk'};
  final router = Router()
    ..get('/notes', (Request r) => json([for (final e in notes.entries) {'id': e.key, 'text': e.value}]))
    ..post('/notes', (Request r) async {
      final {'text': String text} = jsonDecode(await r.readAsString()) as Map;
      notes[notes.length + 1] = text;
      return json({'id': notes.length}, 201);
    })
    ..get('/notes/<id|[0-9]+>', (Request r, String id) {
      final text = notes[int.parse(id)];
      return text == null ? json({'error': 'not found'}, 404) : json({'text': text});
    });
  return Pipeline().addMiddleware(needsKey('secret')).addHandler(router.call);
}

Future<void> main() async {
  final server = await io.serve(makeApi(), 'localhost', 8085);
  final base = Uri.parse('http://localhost:8085');
  const me = {'x-key': 'secret'};

  Future<void> show(String what, Future<http.Response> call) async {
    final r = await call.timeout(Duration(seconds: 5));
    print('$what -> ${"$"}{r.statusCode} ${"$"}{r.body}');
  }

  await show('no key      ', http.get(base.resolve('/notes')));
  await show('list        ', http.get(base.resolve('/notes'), headers: me));
  await show('new         ', http.post(base.resolve('/notes'), headers: me, body: jsonEncode({'text': 'call Asha'})));
  await show('number 2    ', http.get(base.resolve('/notes/2'), headers: me));
  await show('number 99   ', http.get(base.resolve('/notes/99'), headers: me));
  await server.close();
}`,"Not looking at statusCode. A 404 is no exception for http, only an answer.","statusCode না দেখা। http-র কাছে 404 exception নয়, শুধু উত্তর।","What is a Pipeline in shelf?","shelf-এ Pipeline কী?","Middleware: each request passes through it before it reaches the router.","Middleware: router-এ যাওয়ার আগে প্রতি request এর ভেতর দিয়ে যায়।",{"lang": "dart", "note": ["Get the packages: dart pub add http shelf shelf_router", "Package আনুন: dart pub add http shelf shelf_router"], "check": "from flutter_lab import *\ndart()"}],
  ],
  job: [
["Tests in Dart · Dart-এ test","A test runs your code with a known question and compares the answer. dart test runs all of them.","Test জানা প্রশ্ন দিয়ে code চালিয়ে উত্তর মেলায়। dart test সব চালায়।","Tasting the soup before the guests come.","অতিথি আসার আগে স্যুপ চেখে দেখা।",r`// === lib/cart.dart
class Cart({final DateTime Function() now = DateTime.now}) {
  final _lines = <String, ({int price, int n})>{};

  void add(String name, int price, {int n = 1}) {
    if (n < 1) throw ArgumentError.value(n, 'n', 'at least one');
    _lines[name] = (price: price, n: (_lines[name]?.n ?? 0) + n);
  }

  int get total {
    final sum = _lines.values.fold(0, (s, l) => s + l.price * l.n);
    return now().weekday == DateTime.friday ? sum * 90 ~/ 100 : sum;      // 10% less on Friday
  }
}

// === test/cart_test.dart
import 'package:dart_lab/cart.dart';
import 'package:test/test.dart';

void main() {
  late Cart cart;
  var today = DateTime(2026, 12, 24);                 // a Thursday
  setUp(() => cart = Cart(now: () => today));

  test('an empty cart costs nothing', () => expect(cart.total, 0));

  group('add', () {
    test('the same thing twice is one line', () {
      cart..add('Tea', 15)..add('Tea', 15, n: 2);
      expect(cart.total, 45);
    });
    for (final n in [0, -1]) {
      test('$n pieces are refused', () => expect(() => cart.add('Tea', 15, n: n), throwsArgumentError));
    }
  });

  test('10% less on Friday', () {
    today = DateTime(2026, 12, 25);
    cart.add('Shirt', 1000);
    expect(cart.total, 900);
  });
}`,"Testing only the good case. Bugs live at the edges: 0, empty, too much.","শুধু ভালো অবস্থা test করা। Bug থাকে কিনারায়: 0, খালি, বেশি।","How do you test code that uses the time?","সময় ব্যবহার করা code কীভাবে test?","Hand the clock in from outside. The test sets it to any day it likes.","ঘড়ি বাইরে থেকে দিন। Test ইচ্ছামতো দিন বসায়।",{"lang": "dart", "check": "from flutter_lab import *\ndart(\"test -r expanded\", first=\"lib/cart.dart\")"}],
["Tools that find mistakes for you · যে tool আপনার ভুল ধরে","dart format makes all code look the same, dart analyze finds mistakes without running it, dart fix repairs many of them.","dart format সব code এক রকম করে, dart analyze না চালিয়েই ভুল ধরে, dart fix অনেকগুলো নিজেই ঠিক করে।","A friend who reads the letter before you send it.","চিঠি পাঠানোর আগে যে বন্ধু পড়ে দেয়।",r`// === analysis_options.yaml
include: package:lints/recommended.yaml
linter:
  rules: [unawaited_futures, avoid_print, prefer_final_locals]

// === bin/main.dart
import 'dart:math';

Future<void> save(String s) async {}

Future<void> main() async {
  var name = "Asha";
  String? city;
  save(name);
  if (name == 5) print('five');
  print('Hello ' + name + ', ${"$"}{city?.length}');
}

// === .github/workflows/check.yml
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: dart-lang/setup-dart@v1
      - run: dart pub get
      - run: dart format --output=none --set-exit-if-changed .
      - run: dart analyze --fatal-infos
      - run: dart test`,"Living with 200 yellow warnings. The one that matters drowns in them. Keep it at zero.","200 হলুদ warning নিয়ে চলা। জরুরিটা ডুবে যায়। শূন্যে রাখুন।","Where do these three belong in a team?","Team-এ এই তিনটা কোথায় থাকে?","In GitHub Actions. Then no mistake comes into main, even when somebody forgets to look.","GitHub Actions-এ। তখন কেউ দেখতে ভুললেও ভুল main-এ আসে না।",{"lang": "dart", "check": "from flutter_lab import *\nquality()"}],
["Project: a money book in the terminal · Project: terminal-এ টাকার খাতা","A small complete tool: commands, a file as memory, a report, clean errors, and one program file at the end.","ছোট সম্পূর্ণ tool: command, স্মৃতি হিসেবে file, report, পরিষ্কার error, শেষে এক program file।","Grandmother's notebook in the kitchen, only that it adds up by itself.","রান্নাঘরে দাদির খাতা, শুধু যোগটা নিজেই করে।",r`import 'dart:convert';
import 'dart:io';

class const Entry(final int taka, final String kind, final String note) {
  factory fromJson(Map<String, dynamic> j) => Entry(j['taka'], j['kind'], j['note']);
  Map<String, dynamic> toJson() => {'taka': taka, 'kind': kind, 'note': note};
}

class Book(final File file) {
  late final entries = [if (file.existsSync()) for (final j in jsonDecode(file.readAsStringSync())) Entry.fromJson(j)];

  void save() {
    final fresh = File('${"$"}{file.path}.new')..writeAsStringSync(jsonEncode(entries));
    fresh.renameSync(file.path);                       // all or nothing
  }

  Iterable<String> report() sync* {
    final sums = <String, int>{};
    for (final e in entries) {
      sums.update(e.kind, (s) => s + e.taka, ifAbsent: () => e.taka);
    }
    final all = sums.values.fold(0, (a, b) => a + b);
    final sorted = sums.entries.toList()..sort((a, b) => b.value - a.value);
    for (final MapEntry(:key, :value) in sorted) {
      yield '${"$"}{key.padRight(8)}${"$"}{'$value'.padLeft(6)}  ${"$"}{'#' * (value * 20 ~/ all)}';
    }
    yield '${"$"}{'all'.padRight(8)}${"$"}{'$all'.padLeft(6)}';
  }
}

void main(List<String> args) {
  final book = Book(File('khata.json'));
  switch (args) {
    case ['add', final taka, final kind, ...final note] when int.tryParse(taka) != null:
      book.entries.add(Entry(int.parse(taka), kind, note.join(' ')));
      book.save();
      print('ok, ${"$"}{book.entries.length} entries');
    case ['undo'] when book.entries.isNotEmpty:
      final e = book.entries.removeLast();
      book.save();
      print('removed: ${"$"}{e.taka} ${"$"}{e.kind} ${"$"}{e.note}');
    case ['report']:
      book.report().forEach(print);
    default:
      print('Use: add <taka> <kind> [note]  |  undo  |  report');
      exitCode = 64;
  }
}`,"Writing directly over the old file. If the power goes off, everything is lost. First write a new one, then rename it.","পুরোনো file-এর উপরে সরাসরি লেখা। বিদ্যুৎ গেলে সব শেষ। আগে নতুন লিখুন, তারপর নাম বদলান।","What does dart compile exe give you?","dart compile exe কী দেয়?","One file that runs without Dart being installed.","এক file, Dart install ছাড়াই চলে।",{"lang": "dart", "check": "from flutter_lab import *\ndart(\"compile exe bin/main.dart -o /tmp/flutter-lab/khata\", shown=\"dart compile exe bin/main.dart -o khata\"); import subprocess, os; os.path.exists(\"/tmp/flutter-lab/khata.json\") and os.remove(\"/tmp/flutter-lab/khata.json\"); [print(\"$ ./khata \" + c + chr(10) + subprocess.run(\"./khata \" + c, shell=True, cwd=\"/tmp/flutter-lab\", capture_output=True, text=True).stdout.rstrip()) for c in (\"add 120 food rice and dal\", \"add 60 bus\", \"add 300 food Friday biryani\", \"report\", \"add much food\", \"undo\", \"report\", \"\")]"}],
["Interview: Dart in ten questions · Interview: দশ প্রশ্নে Dart","Short questions, short answers. First say your own answer aloud, then look.","ছোট প্রশ্ন, ছোট উত্তর। আগে নিজের উত্তর জোরে বলুন, পরে দেখুন।","A mirror before the wedding, not the wedding itself.","বিয়ের আগে আয়না, বিয়ে নয়।",r`import 'dart:async';

// 1 final or const?         final: set once while running. const: known when compiling
// 2 What is late?           "I will fill it before anybody reads it." If not: error
// 3 == or identical?        == compares as you define it, identical asks for the same object
// 4 Future or Stream?       one value, or many
// 5 Is Dart multithreaded?  one thread for each isolate, no common memory
// 6 extends, implements, with?  inherit, promise, mix in
// 7 What is sealed for?     switch checks all cases
// 8 What does .. do?        call something and keep the object
// 9 JIT or AOT?             JIT: hot reload while developing. AOT: quick start in the shop version

class Lazy {
  late final int slow = _calculate();
  int _calculate() {
    print('calculating');
    return 42;
  }
}

// 10 The event loop
void main() {
  print('A');
  Timer.run(() => print('timer: last'));
  scheduleMicrotask(() => print('microtask: before every timer'));
  Future(() => 1).then((_) => print('future: behind the timer'));
  print('C');

  final l = Lazy();
  print('nothing has happened yet');
  print(l.slow + l.slow);
}`,"Reciting definitions. Name one example from your own code for each.","সংজ্ঞা মুখস্থ বলা। প্রতিটার জন্য নিজের code থেকে এক উদাহরণ দিন।","What does this program print first: A, B or C?","এই program আগে কী print করে: A, B না C?","A, C, then the microtask, then the timer. Look at the result.","A, C, তারপর microtask, তারপর timer। ফল দেখুন।",{"lang": "dart", "check": "from flutter_lab import *\ndart()"}],
  ],
};
