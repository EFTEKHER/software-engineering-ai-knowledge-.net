const r = String.raw;
export default {
  basic: [
["The task and the plan · কাজ ও plan","One app for two people: the customer sends a parcel and watches, the rider gets it and brings it. Behind it is our Node server.","এক app, দুই মানুষ: customer parcel পাঠায় আর দেখে, rider পায় আর পৌঁছায়। পেছনে আমাদের Node server।","One theatre with two doors: guests in front, actors at the back.","এক থিয়েটার, দুই দরজা: সামনে দর্শক, পেছনে অভিনেতা।",r`Pages
  /login            log in, or a new account: "I send" or "I am a rider"
  /parcels          customer: my parcels
  /parcels/new      two taps on the map, a price, send
  /parcels/:id      live: state, code, the rider on the map
  /rider            rider: online or not, his parcels, the next step

What is hard                             Our answer
  the line breaks in the tunnel          keep the last picture, say so, try again
  two people click at once               the server decides, the app shows its words
  the rider's place is private           GPS only while he is online
  battery                                news only after 10 metres, every 3 seconds at most
  a new server, an old app               unknown states do not crash

lib/
  main.dart, app.dart           start, look, router: who belongs where
  core/
    api.dart                    the only place with http
    session.dart                who is logged in
    parcel.dart, gps.dart       what a parcel is, where the phone is
    widgets.dart                button, four faces, map
  features/
    login/  customer/  rider/   state and pages
test/                           a pretended server, pages, and the real server
tool/two_people.mjs             two browsers play customer and rider`,"Beginning with colours and icons. First ask which pages there are, and what happens without internet.","রং আর icon দিয়ে শুরু। আগে ঠিক করুন কোন কোন পাতা, আর internet ছাড়া কী হবে।","Why one app and not two?","দুই app নয়, এক app কেন?","Login, map and server are the same. Later you can still make two apps from the same parts.","Login, মানচিত্র, server একই। পরে একই অংশ থেকে দুই app বানানো যায়।",{"lang": "text", "note": ["The full project is on GitHub in samples/parcel: app (Flutter) and server (Node, explained in the section Node Project).", "পুরো project GitHub-এ samples/parcel-এ: app (Flutter) আর server (Node, Node Project section-এ বোঝানো)।"]}],
["What is a parcel? The model · Parcel কী? Model","fromJson turns the answer of the server into a safe object. From there on nobody touches JSON any more.","fromJson server-এর উত্তরকে নিরাপদ object বানায়। এরপর কেউ আর JSON ছোঁয় না।","Goods arrive at the back door, are checked and unpacked. Only then do they go onto the shelf.","মাল পেছনের দরজায় আসে, যাচাই হয়, খোলা হয়। তারপরই তাকে ওঠে।",r`// === lib/core/parcel.dart
/// A point on the map. The server wants [longitude, latitude].
class const Place(final double lng, final double lat) {
  factory fromJson(List<dynamic> j) => Place((j[0] as num).toDouble(), (j[1] as num).toDouble());
  List<double> toJson() => [lng, lat];
}

/// The same states as on the server, each with words for people.
enum ParcelState(final String words) {
  placed('We are looking for a rider'),
  asked('A rider is being asked'),
  assigned('The rider is on the way to you'),
  picked('Your parcel is on the way'),
  delivered('Delivered'),
  cancelled('Cancelled'),
  unknown('Please update the app'); // a newer server may know more than we do

  factory of(Object? name) => values.asNameMap()[name] ?? .unknown;

  bool get canCancel => const {placed, asked, assigned}.contains(this);
  bool get isOver => this == delivered || this == cancelled;
}

class const Step(final ParcelState state, final String by, final DateTime at) {
  factory fromJson(Map<String, dynamic> j) => Step(.of(j['state']), j['by'] as String, DateTime.parse(j['at'] as String).toLocal());
}

class const Parcel({
  required final String id,
  required final ParcelState state,
  required final ({String text, Place at}) from,
  required final ({String text, Place at, String phone}) to,
  required final int price,
  required final int collect,
  required final List<Step> history,
  final String? riderName,
  final String? code,
}) {
  factory fromJson(Map<String, dynamic> j) => switch (j) {
    {
      'id': String id,
      'state': final state,
      'from': {'text': String fromText, 'at': List<dynamic> fromAt},
      'to': {'text': String toText, 'at': List<dynamic> toAt, 'phone': String phone},
      'price': num price,
      'history': List<dynamic> history,
    } =>
      Parcel(
        id: id,
        state: .of(state),
        from: (text: fromText, at: .fromJson(fromAt)),
        to: (text: toText, at: .fromJson(toAt), phone: phone),
        price: price.toInt(),
        collect: (j['collect'] as num? ?? 0).toInt(),
        history: [for (final h in history) .fromJson(h as Map<String, dynamic>)],
        riderName: j['riderName'] as String?,
        code: j['code'] as String?,
      ),
    _ => throw FormatException('This is no parcel', j),
  };

  /// The live line sends only what has changed.
  Parcel changed(Map<String, dynamic> j) => Parcel(
    id: id,
    from: from,
    to: to,
    price: price,
    collect: collect,
    code: code,
    state: .of(j['state']),
    riderName: j['rider'] as String?,
    history: [for (final h in j['history'] as List) .fromJson(h as Map<String, dynamic>)],
  );
}`,"Strings like 'picked' all over the app. An enum gives them a home, and their words for people too.","পুরো app-এ 'picked' ধরনের string। Enum এদের ঘর দেয়, মানুষের জন্য কথাও।","What does the app show if the server invents the state 'at_hub'?","Server 'at_hub' নামে নতুন অবস্থা বানালে app কী দেখায়?","Please update the app. It does not crash, everything else goes on.","Please update the app। Crash হয় না, বাকি সব চলে।",{"lang": "dart", "check": "from flutter_lab import *\napp_tests(\"--exclude-tags server --plain-name 'state from the future'\")"}],
["One place for the server: Api · Server-এর এক জায়গা: Api","Address, token, time limit and error words stand in one class. Pages only see: an answer, or a Problem with a sentence.","ঠিকানা, token, সময়সীমা, error-এর কথা এক class-এ। পাতা শুধু দেখে: উত্তর, না হয় এক বাক্যসহ Problem।","The secretary: you say what you want, she knows the numbers, the opening hours and the polite words.","Secretary: আপনি বলেন কী চান, তিনি number, সময় আর ভদ্র কথা জানেন।",r`// === lib/core/api.dart
import 'dart:async';
import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import 'session.dart';

/// Set it while building: --dart-define=API_URL=http://10.0.2.2:3000/api/
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://localhost:3000/api/');

/// What went wrong, in words that we can show.
class const Problem(final int status, final String message) implements Exception {
  @override
  String toString() => message;
}

typedef News = ({String kind, Map<String, dynamic> data});

/// The only place in the app that knows http.
class Api(final http.Client web, {required final String? Function() token, required final void Function() onLoggedOut}) {
  Future<dynamic> get(String path) => _send(http.Request('GET', _uri(path)));
  Future<dynamic> post(String path, [Object body = const {}]) => _send(http.Request('POST', _uri(path))..body = jsonEncode(body));

  Uri _uri(String path) => Uri.base.resolve(apiUrl).resolve(path);
  Map<String, String> get _headers => {'Content-Type': 'application/json', if (token() case final t?) 'Authorization': 'Bearer $t'};

  Future<dynamic> _send(http.Request request) async {
    request.headers.addAll(_headers);
    final http.Response r;
    try {
      r = await http.Response.fromStream(await web.send(request)).timeout(const Duration(seconds: 15));
    } on TimeoutException {
      throw const Problem(0, 'The server is slow. Please try again');
    } on http.ClientException {
      throw const Problem(0, 'No connection');
    }
    if (r.statusCode < 300) return r.body.isEmpty ? null : jsonDecode(r.body);
    if (r.statusCode == 401 && token() != null) onLoggedOut(); // the 12 hours are over
    throw Problem(r.statusCode, _words(r));
  }

  static String _words(http.Response r) {
    try {
      final j = jsonDecode(r.body) as Map<String, dynamic>;
      final fields = (j['fields'] as Map<String, dynamic>?)?.values.join(', ');
      return fields ?? j['error'] as String;
    } on Object {
      return 'Something went wrong (${"$"}{r.statusCode})'; // for example an HTML page of a proxy
    }
  }

  /// The live line: "event: state" and "data: {...}", and an empty line after each piece of news.
  Stream<News> live(String path) async* {
    final r = await web.send(http.Request('GET', _uri(path))..headers.addAll(_headers));
    if (r.statusCode != 200) throw Problem(r.statusCode, 'The live line is closed');
    var kind = '';
    await for (final line in r.stream.transform(utf8.decoder).transform(const LineSplitter())) {
      if (line.startsWith('event: ')) kind = line.substring(7);
      if (line.startsWith('data: ')) yield (kind: kind, data: jsonDecode(line.substring(6)) as Map<String, dynamic>);
    }
  }
}

final webProvider = Provider((ref) {
  final client = http.Client();
  ref.onDispose(client.close);
  return client;
});

final apiProvider = Provider(
  (ref) => Api(ref.watch(webProvider), token: () => ref.read(sessionProvider).value?.token, onLoggedOut: () => ref.read(sessionProvider.notifier).logout()),
);`,"Showing 'SocketException: errno 110' to a customer. Say 'No connection'.","Customer-কে 'SocketException: errno 110' দেখানো। বলুন 'No connection'।","Why does a wrong password not log out?","ভুল password-এ logout হয় না কেন?","Because nobody is logged in then. Only a 401 with a token means: your time is over.","কারণ তখন কেউ login নেই। Token-সহ 401 মানেই: সময় শেষ।",{"lang": "dart", "check": "from flutter_lab import *\napp_tests(\"test/api_test.dart\")"}],
["Log in and stay logged in · Login, আর login থাকা","The token lies in the safe of the phone. After a restart the app reads it and knows who you are.","Token phone-এর সিন্দুকে। Restart-এর পরে app পড়ে আর জানে আপনি কে।","A wristband at the fair: shown once at the gate, valid until the evening.","মেলার হাতের band: gate-এ একবার, সন্ধ্যা পর্যন্ত চলে।",r`// === lib/core/session.dart
import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'api.dart';

enum Role { customer, rider }

class const User(final String token, final String name, final Role role) {
  /// Name and role stand in the token. We only read it, the server checks the signature.
  static User? fromToken(String? token) {
    if (token == null) return null;
    try {
      final j = jsonDecode(utf8.decode(base64Url.decode(base64Url.normalize(token.split('.')[1])))) as Map<String, dynamic>;
      final ends = DateTime.fromMillisecondsSinceEpoch((j['exp'] as int) * 1000);
      return ends.isBefore(DateTime.now()) ? null : User(token, j['name'] as String, Role.values.byName(j['role'] as String));
    } on Object {
      return null; // broken or an admin: please log in here
    }
  }
}

/// Who is using the app? Remembered in the safe of the phone.
class Session extends AsyncNotifier<User?> {
  static const _safe = FlutterSecureStorage();

  @override
  Future<User?> build() async => User.fromToken(await _safe.read(key: 'token'));

  Future<void> login(String phone, String password) => _enter('login', {'phone': phone, 'password': password});
  Future<void> register(String phone, String password, String name, Role role) => _enter('register', {'phone': phone, 'password': password, 'name': name, 'role': role.name});

  Future<void> _enter(String path, Map<String, Object> body) async {
    final answer = await ref.read(apiProvider).post(path, body) as Map<String, dynamic>;
    final user = User.fromToken(answer['token'] as String);
    if (user == null) throw const Problem(0, 'This account does not work in the app');
    await _safe.write(key: 'token', value: user.token);
    state = AsyncData(user);
  }

  Future<void> logout() async {
    state = const AsyncData(null);
    await _safe.delete(key: 'token');
  }
}

final sessionProvider = AsyncNotifierProvider<Session, User?>(Session.new);
// === lib/app.dart   (a part)
/// Where does this person belong? The only place that decides it.
String? wayFor(AsyncValue<User?> session, String wanted) {
  if (session.isLoading && !session.hasValue) return wanted == '/' ? null : '/';
  final home = switch (session.value?.role) {
    null => '/login',
    .customer => '/parcels',
    .rider => '/rider',
  };
  return wanted.startsWith(home) ? null : home;
}

final routerProvider = Provider((ref) {
  final changed = ValueNotifier(0);
  ref.listen(sessionProvider, (_, _) => changed.value++);
  final router = GoRouter(
// === lib/features/login/login_page.dart   (a part)
Future<void> send() async {
  if (!form.currentState!.validate()) return;
  final session = ref.read(sessionProvider.notifier);
  await (isNew ? session.register(phone.text, password.text, name.text.trim(), role) : session.login(phone.text, password.text));
} // no push here: the router sees that somebody is logged in`,"Going to the next page after login by push. Then the back button leads to the login page again.","Login-এর পরে push দিয়ে পরের পাতা। তখন back চাপলে আবার login পাতা।","Is it safe to read the role from the token?","Token থেকে role পড়া কি নিরাপদ?","For showing the right page, yes. What somebody may do is decided by the server alone.","ঠিক পাতা দেখাতে, হ্যাঁ। কে কী পারে, ঠিক করে শুধু server।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"await open(); await tap('Log in'); await shot('empty'); await t.enterText(find.byType(TextFormField).first, '01711111111'); await t.enterText(find.byType(TextFormField).last, 'wrong-password'); await tap('Log in'); await shot('wrong'); await t.enterText(find.byType(TextFormField).last, 'long-enough'); await tap('Log in'); await shot('inside');\", h=560)"}],
  ],
  mid: [
["Building blocks: button and four faces · গাঁথুনি: button আর চার চেহারা","Each button that asks the server needs the same: a ring, no double click, words on failure. So we build it once.","Server-কে জিজ্ঞেস করা প্রতি button-এর একই জিনিস লাগে: ring, double click নয়, ব্যর্থ হলে কথা। তাই একবারই বানাই।","A good socket: built once, and each lamp fits.","ভালো socket: একবার বানানো, সব বাতি লাগে।",r`// === lib/core/widgets.dart   (a part)
/// Runs a request for a button: a ring while waiting, words when it fails.
class const ActionButton({super.key, required final String text, required final Future<void> Function() onPressed, final bool quiet = false}) extends StatefulWidget {
  @override
  State<ActionButton> createState() => _ActionButtonState();
}

class _ActionButtonState extends State<ActionButton> {
  var busy = false;

  Future<void> _run() async {
    final messenger = ScaffoldMessenger.of(context)..hideCurrentSnackBar(); // the old complaint is over
    setState(() => busy = true);
    try {
      await widget.onPressed();
    } on Exception catch (e) {
      messenger.showSnackBar(SnackBar(content: Text('$e')));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final child = busy ? const SizedBox.square(dimension: 20, child: CircularProgressIndicator(strokeWidth: 2)) : Text(widget.text);
    return widget.quiet ? OutlinedButton(onPressed: busy ? null : _run, child: child) : FilledButton(onPressed: busy ? null : _run, child: child);
  }
}

/// The four faces of a page: loading, error, empty, full.
class const Faces<T>({super.key, required final AsyncValue<T> value, required final Widget Function(T) full, required final VoidCallback again}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => switch (value) {
    AsyncValue(:final value?) => full(value), // also an older value while loading
    AsyncError(:final error) => Center(
      child: Column(
        mainAxisSize: .min,
        spacing: 12,
        children: [
          Text('$error'),
          FilledButton(onPressed: again, child: const Text('Try again')),
        ],
      ),
    ),
    _ => const Center(child: CircularProgressIndicator()),
  };
}

typedef Pin = ({Place at, String label, Color color});
// === lib/features/customer/customer_pages.dart   (a part)
class const ParcelsPage({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(
      title: const Text('My parcels'),
      actions: [IconButton(tooltip: 'Log out', onPressed: ref.read(sessionProvider.notifier).logout, icon: const Icon(Icons.logout))],
    ),
    floatingActionButton: FloatingActionButton.extended(onPressed: () => context.go('/parcels/new'), icon: const Icon(Icons.add), label: const Text('Send a parcel')),
    body: Faces(
      value: ref.watch(myParcelsProvider),
      again: () => ref.invalidate(myParcelsProvider),
      full: (parcels) => parcels.isEmpty
          ? const Center(child: Text('Nothing sent yet'))
          : RefreshIndicator(
              onRefresh: ref.read(myParcelsProvider.notifier).refresh,
              child: ListView.builder(
                itemCount: parcels.length,
                itemBuilder: (context, i) => ListTile(
                  leading: Icon(parcels[i].state == .delivered ? Icons.check_circle : Icons.local_shipping),
                  title: Text('To ${"$"}{parcels[i].to.phone}'),
                  subtitle: Text(parcels[i].state.words),
                  trailing: Text('${"$"}{parcels[i].price} taka'),
                  onTap: () => context.go('/parcels/${"$"}{parcels[i].id}'),
                ),
              ),
            ),
    ),
  );
}

class const NewParcelPage({super.key}) extends ConsumerStatefulWidget {`,"Copying try/catch into ten buttons. In the eleventh it is missing.","দশ button-এ try/catch copy। এগারোতমটায় থাকে না।","Why is the messenger fetched before the await?","await-এর আগে messenger নেওয়া কেন?","After waiting the button may be gone, and with it its context.","অপেক্ষার পরে button হয়তো নেই, তার context-ও নেই।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"server.broken = true; await open(who: 'Asha'); await shot('no internet'); server.broken = false; await tap('Try again'); await shot('and again');\", h=420)"}],
["A small map · ছোট মানচিত্র","Two formulas are enough: from the place on the globe to the point on the screen, and back.","দুই সূত্রই যথেষ্ট: পৃথিবীর জায়গা থেকে screen-এর বিন্দু, আর উল্টো।","Squared paper over a picture.","ছবির উপরে ঘর কাটা কাগজ।",r`// === lib/core/widgets.dart   (a part)
typedef Pin = ({Place at, String label, Color color});

/// A small map of Dhaka, drawn by ourselves. In a real app: package flutter_map with OpenStreetMap.
class const DhakaMap({super.key, required final List<Pin> pins, final void Function(Place)? onTap}) extends StatelessWidget {
  static const west = 90.33, east = 90.45, south = 23.70, north = 23.90;
  static const _areas = {
    'Uttara': Place(90.40, 23.875),
    'Mirpur': Place(90.366, 23.815),
    'Gulshan': Place(90.415, 23.79),
    'Dhanmondi': Place(90.375, 23.746),
    'Motijheel': Place(90.418, 23.732),
  };

  @override
  Widget build(BuildContext context) => AspectRatio(
    aspectRatio: 1.1,
    child: LayoutBuilder(
      builder: (context, box) {
        Offset toXY(Place p) => Offset((p.lng - west) / (east - west) * box.maxWidth, (north - p.lat) / (north - south) * box.maxHeight);
        Place toPlace(Offset o) => Place(west + o.dx / box.maxWidth * (east - west), north - o.dy / box.maxHeight * (north - south));
        final colors = Theme.of(context).colorScheme;
        return GestureDetector(
          excludeFromSemantics: true, // a tap without a place is of no use to a screen reader
          onTapUp: (d) => onTap?.call(toPlace(d.localPosition)),
          child: Semantics(
            label: 'Map of Dhaka with ${"$"}{pins.isEmpty ? 'no point' : pins.map((p) => p.label).join(', ')}',
            excludeSemantics: true,
            child: Container(
              key: const Key('map'),
              clipBehavior: .antiAlias,
              decoration: BoxDecoration(color: colors.surfaceContainerHigh, borderRadius: .circular(16)),
              child: Stack(
                children: [
                  for (final MapEntry(:key, :value) in _areas.entries)
                    Positioned(
                      left: toXY(value).dx - 24,
                      top: toXY(value).dy,
                      child: Text(key, style: TextStyle(color: colors.outline, fontSize: 12)),
                    ),
                  for (final p in pins)
                    AnimatedPositioned(
// === lib/features/customer/customer_pages.dart   (a part)
/// First tap: from. Second tap: to. Third tap: begin again.
void tapped(Place p) =>
    setState(() => draft = draft.from == null || draft.to != null ? Draft(from: p, phone: draft.phone, kg: draft.kg, collect: draft.collect) : draft.copyWith(to: p));
// === lib/features/customer/customer_state.dart   (a part)
/// The server calculates the price. A new request for each new way or weight.
final priceProvider = FutureProvider.autoDispose.family<int, ({Place from, Place to, double kg})>((ref, w) async {
  final j = await ref.read(apiProvider).post('price', {'from': w.from, 'to': w.to, 'kg': w.kg}) as Map<String, dynamic>;
  return (j['price'] as num).toInt();
});`,"Forgetting that north is up but y grows downwards. Then Uttara lies in the south.","উত্তর উপরে অথচ y নিচে বাড়ে, ভুলে যাওয়া। তখন উত্তরা দক্ষিণে।","What about people who cannot see the map?","যারা মানচিত্র দেখতে পান না?","For them the map has a sentence. To send without seeing, a real app also needs a field for the address. That is still missing here.","তাদের জন্য মানচিত্রের একটা বাক্য আছে। না দেখে পাঠাতে আসল app-এ ঠিকানার ঘরও লাগে। এখানে সেটা এখনো নেই।",{"lang": "dart", "note": ["For a real map take the package flutter_map: the pins become Markers, and the pictures come from OpenStreetMap or another service.", "আসল মানচিত্রের জন্য flutter_map package নিন: pin হয় Marker, ছবি আসে OpenStreetMap বা অন্য service থেকে।"], "check": "from flutter_lab import *\napp(\"await open(who: 'Asha'); await tap('Send a parcel'); final m = t.getRect(find.byKey(const Key('map'))); await t.tapAt(m.topLeft + Offset(m.width * .3, m.height * .45)); await settle(); await shot('first tap'); await t.tapAt(m.topLeft + Offset(m.width * .7, m.height * .62)); await settle(); await shot('second tap'); print(server.calls.last);\", h=560)"}],
["Send and see it in the list · পাঠানো, আর list-এ দেখা","The draft is one object that is copied with each change. When it is sent, the new parcel stands on top of the list at once.","Draft একটাই object, প্রতি বদলে copy হয়। পাঠালেই নতুন parcel সাথে সাথে list-এর উপরে।","A form with carbon paper: one sheet goes off, the copy stays with you.","Carbon কাগজের form: একটা যায়, copy আপনার কাছে।",r`// === lib/features/customer/customer_state.dart   (a part)
/// My parcels, newest first.
class MyParcels extends AsyncNotifier<List<Parcel>> {
  @override
  Future<List<Parcel>> build() async {
    ref.watch(sessionProvider); // another person, another list
    return _load();
  }

  Future<List<Parcel>> _load() async => [for (final j in await ref.read(apiProvider).get('parcels') as List) .fromJson(j as Map<String, dynamic>)];

  Future<void> refresh() async => state = await AsyncValue.guard(_load);

  Future<Parcel> send(Draft d) async {
    final j = await ref.read(apiProvider).post('parcels', d.toJson()) as Map<String, dynamic>;
    final parcel = Parcel.fromJson(j);
    state = AsyncData([parcel, ...?state.value]);
    return parcel;
  }
}

final myParcelsProvider = AsyncNotifierProvider<MyParcels, List<Parcel>>(MyParcels.new);
// === lib/features/customer/customer_state.dart   (a part)
/// What the customer is filling in.
class const Draft({final Place? from, final Place? to, final String phone = '', final double kg = 1, final int collect = 0}) {
  Draft copyWith({Place? from, Place? to, String? phone, double? kg, int? collect}) =>
      Draft(from: from ?? this.from, to: to ?? this.to, phone: phone ?? this.phone, kg: kg ?? this.kg, collect: collect ?? this.collect);

  Map<String, Object?> toJson() => {
    'from': {'text': 'Point on the map', 'at': from},
    'to': {'text': 'Point on the map', 'at': to, 'phone': phone},
    'kg': kg,
    'collect': collect,
// === lib/features/customer/customer_pages.dart   (a part)
Future<void> send() async {
  if (!form.currentState!.validate()) return;
  final router = GoRouter.of(context);
  final parcel = await ref.read(myParcelsProvider.notifier).send(draft);
  router.go('/parcels/${"$"}{parcel.id}');`,"Loading the whole list again after each change. The server has just told us everything.","প্রতি বদলে পুরো list আবার আনা। Server তো এইমাত্র সব বলেছে।","What if sending fails?","পাঠানো ব্যর্থ হলে?","The draft stays as it is, the button shows the words, and one more tap tries again.","Draft যেমন ছিল থাকে, button কথা দেখায়, আরেক চাপে আবার চেষ্টা।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"await open(who: 'Asha'); await tap('Send a parcel'); final m = t.getRect(find.byKey(const Key('map'))); await t.tapAt(m.topLeft + Offset(m.width * .3, m.height * .45)); await settle(); await t.tapAt(m.topLeft + Offset(m.width * .7, m.height * .62)); await settle(); await t.enterText(find.byType(TextFormField), '01911111111'); await t.drag(find.byType(Slider), const Offset(60, 0)); await settle(); await tap('Send for 125 taka'); for (final c in server.calls) { print(c); } await shot('sent, and at once live');\", h=640)"}],
["The parcel, live · Parcel, live","First load everything, then listen. If the line breaks, the last picture stays, and we try again after 1, 2, 4 seconds.","আগে সব আনো, তারপর শোনো। লাইন ছিঁড়লে শেষ ছবি থাকে, আর 1, 2, 4 সেকেন্ড পরে আবার চেষ্টা।","A phone call in the train. The line breaks, you call again and first ask: \"What have I missed?\"","Train-এ phone call। লাইন কাটে, আবার call করেন আর আগে জিজ্ঞেস করেন: \"কী মিস করলাম?\"",r`// === lib/features/customer/customer_state.dart   (a part)
typedef Live = ({Parcel parcel, ({String name, Place at})? rider, bool online});

/// One parcel, live: first everything, then only the changes. If the line breaks we begin again.
final liveParcelProvider = StreamProvider.autoDispose.family<Live, String>((ref, id) async* {
  final api = ref.watch(apiProvider);
  Live? last;
  for (var attempt = 0; ref.mounted; attempt++) {
    try {
      var parcel = Parcel.fromJson(await api.get('parcels/$id') as Map<String, dynamic>);
      yield last = (parcel: parcel, rider: last?.rider, online: true);
      if (parcel.state.isOver) return;
      await for (final (:kind, :data) in api.live('parcels/$id/live')) {
        attempt = 0;
        if (kind == 'state') parcel = parcel.changed(data);
        final rider = kind == 'rider' ? (name: data['name'] as String, at: Place.fromJson(data['at'] as List)) : last?.rider;
        yield last = (parcel: parcel, rider: rider, online: true);
        if (parcel.state.isOver) return;
      }
    } on Problem catch (e) {
      if (last == null || e.status == 401 || e.status == 404) rethrow;
    } on Exception {
      if (last == null) rethrow;
    }
    yield (parcel: last!.parcel, rider: last.rider, online: false);
    await Future<void>.delayed(Duration(seconds: 1 << attempt.clamp(0, 5)));
// === lib/features/customer/customer_pages.dart   (a part)
class const ParcelPage({super.key, required final String id}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: Text(id)),
    body: Faces(
      value: ref.watch(liveParcelProvider(id)),
      again: () => ref.invalidate(liveParcelProvider(id)),
      full: (live) {
        final (:parcel, :rider, :online) = live;
        return ListView(
          padding: const .all(16),
          children: [
            if (!online) const LinearProgressIndicator(semanticsLabel: 'No connection, trying again'),
            DhakaMap(
              pins: [
                (at: parcel.from.at, label: 'from', color: Colors.deepOrange),
                (at: parcel.to.at, label: 'to', color: Colors.green),
                if (rider != null && !parcel.state.isOver) (at: rider.at, label: rider.name, color: Colors.blue),
              ],
            ),
            const SizedBox(height: 16),
            Semantics(liveRegion: true, child: Text(parcel.state.words, style: Theme.of(context).textTheme.titleLarge)),
            if (parcel.code case final code? when !parcel.state.isOver) Text('Code for the receiver: $code'),
            for (final s in parcel.history) Text('${"$"}{s.at.hour.toString().padLeft(2, '0')}:${"$"}{s.at.minute.toString().padLeft(2, '0')}  ${"$"}{s.state.name}, ${"$"}{s.by}'),
            if (parcel.state.canCancel) ActionButton(text: 'Cancel', quiet: true, onPressed: () => ref.read(apiProvider).post('parcels/$id/cancel')),
          ],
        );`,"Only listening again after a break. What happened in between is lost. So load first.","ছেঁড়ার পরে শুধু আবার শোনা। মাঝের ঘটনা হারায়। তাই আগে load।","When does the loop end?","Loop কখন শেষ?","When the parcel has arrived or is cancelled, or when you leave the page.","Parcel পৌঁছালে বা বাতিল হলে, বা পাতা ছাড়লে।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"await open(who: 'Asha'); await tap('To 01911111111'); server.news('state', {'state': 'picked', 'rider': 'Babul', 'history': <Object>[]}); server.news('rider', {'name': 'Babul', 'at': [90.38, 23.8]}); await settle(1500); server.news('rider', {'name': 'Babul', 'at': [90.4, 23.795]}); await settle(1500); await shot('he is riding'); server.broken = true; unawaited(server.line!.close()); await settle(1500); await shot('in the tunnel'); server..broken = false..state = 'delivered'; await settle(9000); await shot('arrived');\", h=560)"}],
  ],
  adv: [
["Where am I? GPS with manners · আমি কোথায়? ভদ্র GPS","Ask for permission only when it is needed, and say why. News only after 10 metres, and only while the rider is working.","দরকারের সময়ই permission চান, কেন চান বলুন। 10 মিটার পরপর খবর, আর শুধু rider কাজ করার সময়।","A guest who knocks and says what he wants. Not one who already stands in the bedroom.","যে অতিথি দরজায় টোকা দিয়ে বলে কী চায়। শোবার ঘরে দাঁড়িয়ে থাকা কেউ নয়।",r`// === lib/core/gps.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';

import 'api.dart';
import 'parcel.dart';

/// Where is this phone? Asks for permission only now, when the rider goes online.
Stream<Place> phonePlaces() async* {
  if (!await Geolocator.isLocationServiceEnabled()) throw const Problem(0, 'Please switch on the location of your phone');
  var may = await Geolocator.checkPermission();
  if (may == .denied) may = await Geolocator.requestPermission();
  if (may == .denied || may == .deniedForever) throw const Problem(0, 'Without your location we cannot give you parcels');
  yield* Geolocator.getPositionStream(locationSettings: const LocationSettings(accuracy: .high, distanceFilter: 10))
      .map((p) => Place(p.longitude, p.latitude)); // news only after 10 metres: saves battery
}

final gpsProvider = Provider<Stream<Place> Function()>((ref) => phonePlaces);
// === lib/features/rider/rider_state.dart   (a part)
void goOnline() {
  state = state.copyWith(online: true, problem: () => null);
  _gps = ref
      .read(gpsProvider)()
      .listen(
        (p) => state = state.copyWith(here: p),
        onError: (Object e) {
          if (e is! Problem) return; // the signal is gone for a moment, for example in a tunnel: stay online
          _stop();
          state = state.copyWith(online: false, problem: () => '$e');
        },
      );
  _clock = Timer.periodic(pause, (_) => _beat());
// === test/pages_test.dart   (a part)
testWidgets('rider without permission stays offline and reads why', (t) async {
  await t.open(FakeServer()..state = 'delivered', as: token('Babul', 'rider'), gps: Stream.error(const Problem(0, 'Without your location we cannot give you parcels')));
  await t.touch(find.byType(Switch));
  expect(find.text('Offline'), findsOne);
  expect(find.textContaining('Without your location'), findsOne);
});`,"Treating each GPS error as the end. In a tunnel the signal is gone for a moment, and the rider would be offline.","GPS-এর প্রতি error-কে শেষ ভাবা। Tunnel-এ একটু signal যায়, আর rider offline হয়ে যেত।","How do you test GPS without walking?","না হেঁটে GPS কীভাবে test?","gpsProvider is replaced by a stream of our own. The test decides where the rider is.","gpsProvider-এর জায়গায় নিজের stream। Rider কোথায়, test ঠিক করে।",{"lang": "dart", "note": ["On the phone two entries are needed. Android, AndroidManifest.xml: uses-permission ACCESS_FINE_LOCATION. iPhone, Info.plist: NSLocationWhenInUseUsageDescription with your reason.", "Phone-এ দুইটা লেখা লাগে। Android, AndroidManifest.xml: uses-permission ACCESS_FINE_LOCATION। iPhone, Info.plist: NSLocationWhenInUseUsageDescription, কারণসহ।"], "check": "from flutter_lab import *\napp_tests(\"test/pages_test.dart --plain-name rider\")"}],
["The working day of the rider · Rider-এর কাজের দিন","Every 3 seconds one beat: send my place, fetch my parcels. An error only shows a sentence, the next beat tries again.","প্রতি 3 সেকেন্ডে এক beat: আমার জায়গা পাঠাও, parcel আনো। Error শুধু বাক্য দেখায়, পরের beat আবার চেষ্টা করে।","The night watchman on his round. If one door is stuck, he comes again on the next round.","রাতের পাহারাদারের চক্কর। এক দরজা আটকালে পরের চক্করে আবার আসে।",r`// === lib/features/rider/rider_state.dart
import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api.dart';
import '../../core/gps.dart';
import '../../core/parcel.dart';

class const Work({final bool online = false, final Place? here, final List<Parcel> parcels = const [], final String? problem}) {
  Work copyWith({bool? online, Place? here, List<Parcel>? parcels, String? Function()? problem}) =>
      Work(online: online ?? this.online, here: here ?? this.here, parcels: parcels ?? this.parcels, problem: problem == null ? this.problem : problem());

  /// Only what still has to be done, the question first.
  List<Parcel> get todo => [...parcels.where((p) => !p.state.isOver)]..sort((a, b) => (a.state == .asked ? 0 : 1) - (b.state == .asked ? 0 : 1));
}

/// The working day of a rider: tells where he is, and looks for new parcels.
class RiderWork extends Notifier<Work> {
  static const pause = Duration(seconds: 3);
  StreamSubscription<Place>? _gps;
  Timer? _clock;
  Place? _sent;

  Api get _api => ref.read(apiProvider);

  @override
  Work build() {
    ref.onDispose(_stop);
    unawaited(Future.microtask(_beat)); // parcels from before the restart
    return const Work();
  }

  void goOnline() {
    state = state.copyWith(online: true, problem: () => null);
    _gps = ref
        .read(gpsProvider)()
        .listen(
          (p) => state = state.copyWith(here: p),
          onError: (Object e) {
            if (e is! Problem) return; // the signal is gone for a moment, for example in a tunnel: stay online
            _stop();
            state = state.copyWith(online: false, problem: () => '$e');
          },
        );
    _clock = Timer.periodic(pause, (_) => _beat());
  }

  Future<void> goOffline() async {
    _stop();
    state = state.copyWith(online: false);
    await _api.post('rider/offline');
  }

  /// Every 3 seconds: my place if it has changed, then the list.
  Future<void> _beat() async {
    try {
      final here = state.here;
      if (state.online && here != null && !identical(here, _sent)) {
        await _api.post('rider/here', {'at': here});
        _sent = here;
      }
      await refresh();
    } on Problem catch (e) {
      if (ref.mounted) state = state.copyWith(problem: () => '$e'); // stays online, the next beat tries again
    }
  }

  Future<void> refresh() async {
    final list = [for (final j in await _api.get('parcels') as List) Parcel.fromJson(j as Map<String, dynamic>)];
    if (ref.mounted) state = state.copyWith(parcels: list, problem: () => null);
  }

  Future<void> move(Parcel p, String name, [String? code]) async {
    try {
      await _api.post('parcels/${"$"}{p.id}/$name', {'code': ?code});
    } finally {
      await refresh(); // also after an error: somebody was quicker
    }
  }

  void _stop() {
    unawaited(_gps?.cancel());
    _clock?.cancel();
    _sent = null;
  }
}

final riderWorkProvider = NotifierProvider.autoDispose<RiderWork, Work>(RiderWork.new);`,"Forgetting to stop the timer at logout. The phone goes on reporting where the person is.","Logout-এ timer না থামানো। Phone মানুষটার জায়গা জানাতেই থাকে।","Why does the rider ask every 3 seconds, while the customer listens live?","Customer live শোনে, rider প্রতি 3 সেকেন্ডে জিজ্ঞেস করে কেন?","He talks to the server anyway because of his place. Simple is enough. For 10,000 riders you would send push messages.","জায়গার জন্য সে এমনিতেই server-এ যায়। সহজটাই যথেষ্ট। 10,000 rider হলে push message পাঠাতেন।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"server.collect = 1000; await open(who: 'Babul', role: 'rider'); await tap(Switch); gps.add(const Place(90.37, 23.82)); await settle(3500); await shot('a question'); await tap('Accept'); await tap('I have the parcel'); await shot('on the way'); await tap(Switch); server.calls.clear(); await settle(9000); print('9 seconds offline, requests: ${server.calls.length}');\", h=560)"}],
["One card, always the next step · এক card, সব সময় পরের ধাপ","The rider is on a motorbike. Each card shows only one question or one button: what comes next?","Rider motorbike-এ। প্রতি card-এ শুধু এক প্রশ্ন বা এক button: এরপর কী?","A traffic sign, not a book of rules.","Traffic sign, নিয়মের বই নয়।",r`// === lib/features/rider/rider_page.dart   (a part)
class const _ParcelCard(final Parcel p, {super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final move = ref.read(riderWorkProvider.notifier).move;
    return Card(
      child: Padding(
        padding: const .all(16),
        child: Column(
          crossAxisAlignment: .start,
          spacing: 8,
          children: [
            Text('${"$"}{p.id.substring(8)}: you earn ${"$"}{(p.price * 0.7).round()} taka', style: Theme.of(context).textTheme.titleMedium),
            if (p.collect > 0) Text('Take ${"$"}{p.collect} taka from the receiver'),
            if (p.state != .asked) Text('Receiver: ${"$"}{p.to.phone}'),
            Row(
              spacing: 12,
              children: switch (p.state) {
                .asked => [ActionButton(text: 'Accept', onPressed: () => move(p, 'accept')), ActionButton(text: 'No', quiet: true, onPressed: () => move(p, 'reject'))],
                .assigned => [ActionButton(text: 'I have the parcel', onPressed: () => move(p, 'pick'))],
                .picked => [
                  ActionButton(
                    text: 'Deliver',
                    onPressed: () async {
                      final code = await showDialog<String>(context: context, builder: (_) => const _CodeDialog());
                      if (code != null) await move(p, 'deliver', code);
                    },
                  ),
                ],
                _ => const [],
              },
            ),
          ],
        ),
      ),
    );
  }
}

class const _CodeDialog() extends StatelessWidget {
  @override
  Widget build(BuildContext context) => AlertDialog(
    title: const Text('Code of the receiver'),
    content: TextField(
      autofocus: true,
      keyboardType: .number,
      maxLength: 4,
      textAlign: .center,
      style: Theme.of(context).textTheme.headlineMedium,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      onChanged: (v) => v.length == 4 ? Navigator.pop(context, v) : null, // the fourth digit sends`,"Showing all buttons and greying them out. In the sun and with gloves nobody understands that.","সব button দেখিয়ে ধূসর করা। রোদে, gloves পরে কেউ বোঝে না।","Why does the dialog close with the fourth digit?","চতুর্থ অঙ্কে dialog বন্ধ কেন?","One tap less at each door. That is a hundred taps a day.","প্রতি দরজায় এক চাপ কম। দিনে একশো চাপ।",{"lang": "dart", "check": "from flutter_lab import *\napp(\"server..state = 'picked'..collect = 1000; await open(who: 'Babul', role: 'rider'); await tap('Deliver'); await shot('at the door'); await t.enterText(find.byType(TextField), '0000'); await settle(); await shot('wrong code'); await settle(5000); await tap('Deliver'); await t.enterText(find.byType(TextField), '4711'); await settle(); await shot('done');\", h=560)"}],
["A pretended server for tests · Test-এর নকল server","FakeServer knows one parcel and the same rules. With it the tests play customer, rider, tunnel and wrong code.","FakeServer এক parcel আর একই নিয়ম জানে। এটা দিয়ে test customer, rider, tunnel আর ভুল code সাজায়।","A flight simulator: here you may practise the storm.","Flight simulator: এখানে ঝড়ের মহড়া চলে।",r`// === test/fake_server.dart   (a part)
/// Plays the server: one parcel, the same states, the same answers.
class FakeServer {
  final calls = <String>[];
  var state = 'asked', collect = 0, broken = false;
  StreamController<List<int>>? line;

  Map<String, Object?> get parcel => {
    'id': 'MJABCDEF1234',
    'state': state,
    'price': 125,
    'collect': collect,
    'riderName': 'Babul',
    'code': '4711',
    'from': {
      'text': 'A',
      'at': [90.366, 23.805],
    },
    'to': {
      'text': 'B',
      'at': [90.415, 23.79],
      'phone': '01911111111',
    },
    'history': [
      {'state': state, 'by': 'Babul', 'at': '2026-12-24T04:00:00Z'},
    ],
  };

  late final client = MockClient.streaming((request, body) async {
    final path = request.url.path.replaceFirst('/api/', ''), sent = await body.bytesToString();
    calls.add('${"$"}{request.method} $path${"$"}{sent.isEmpty || sent == '{}' ? '' : ' $sent'}');
    if (broken) throw http.ClientException('no internet');
    http.StreamedResponse say(int status, [Object? o]) => http.StreamedResponse(Stream.value(utf8.encode(o == null ? '' : jsonEncode(o))), status);
    if (path.endsWith('/live')) {
      line = StreamController();
      return http.StreamedResponse(line!.stream, 200);
    }
    if (path.endsWith('/deliver') && !sent.contains('4711')) return say(409, {'error': 'Wrong code'});
    state = switch (path.split('/').last) {
      'accept' => 'assigned',
      'pick' => 'picked',
      'deliver' => 'delivered',
      'cancel' => 'cancelled',
      _ => state,
    };
    return switch (path) {
      'login' when sent.contains('long-enough') => say(200, {'token': token('Asha', 'customer')}),
      'login' => say(401, {'error': 'Phone or password is wrong'}),
      'price' => say(200, {'price': 125}),
      'parcels' when request.method == 'GET' => say(200, [parcel]),
      'rider/here' || 'rider/offline' => say(204),
      _ => say(200, parcel),
    };
  });

  void news(String kind, Object data) => line!.add(utf8.encode('event: $kind\ndata: ${"$"}{jsonEncode(data)}\n\n'));
// === test/pages_test.dart   (a part)
testWidgets('customer: two taps on the map, a price, and the parcel is live', (t) async {
  final server = FakeServer();
  await t.open(server, as: token('Asha', 'customer'));
  await t.touch('Send a parcel');
  final map = t.getRect(find.byKey(const Key('map')));
  await t.tapAt(map.topLeft + map.size.center(Offset.zero) * 0.6);
  await t.wait();
  await t.tapAt(map.center + const Offset(40, 30));
  await t.wait();
  await t.enterText(find.byType(TextFormField), '01911111111');
  await t.touch('Send for 125 taka');
  expect(find.text('Code for the receiver: 4711'), findsOne);

  server.news('state', {'state': 'picked', 'rider': 'Babul', 'history': <Object>[]});
  server.news('rider', {
    'name': 'Babul',
    'at': [90.39, 23.8],
  });
  await t.wait();
  expect(find.text('Your parcel is on the way'), findsOne);
  expect(find.text('Babul'), findsOne);
  expect(find.text('Cancel'), findsNothing);

  server.broken = true; // into the tunnel
  unawaited(server.line!.close());
  await t.wait();
  expect(find.byType(LinearProgressIndicator), findsOne);
  expect(find.text('Babul'), findsOne); // the last place stays

  server
    ..broken = false
    ..state = 'delivered'; // and out again
  await t.wait(9000);
  expect(find.text('Delivered'), findsOne);`,"A fake that says yes to everything. It has to be able to refuse, or the tests prove nothing.","সব কিছুতে হ্যাঁ বলা নকল। না বলতেও পারতে হবে, না হলে test কিছু প্রমাণ করে না।","Where is the fake put in?","নকলটা কোথায় বসে?","At webProvider, the lowest place. Everything above it is the real code of the app.","webProvider-এ, সবচেয়ে নিচে। তার উপরের সব app-এর আসল code।",{"lang": "dart", "check": "from flutter_lab import *\napp_tests()"}],
  ],
  job: [
["Do app and server still understand each other? · App আর server এখনো বোঝে তো?","The fake can be wrong. So one test speaks with the real server, and at the end two browsers play the whole thing.","নকল ভুল হতে পারে। তাই এক test আসল server-এর সাথে কথা বলে, শেষে দুই browser পুরোটা খেলে।","Before the wedding both families meet once, not only their photos.","বিয়ের আগে দুই পরিবার একবার দেখা করে, শুধু ছবি নয়।",r`// === test/real_server_test.dart
@Tags(['server'])
library;

import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:parcel_app/core/api.dart';
import 'package:parcel_app/core/parcel.dart';
import 'package:parcel_app/core/session.dart';
import 'package:parcel_app/features/customer/customer_state.dart';

/// Do app and server still speak the same language? Needs a running server: flutter test --tags server
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  HttpOverrides.global = null; // tests normally may not use the network, here they shall
  test('the whole way of a parcel, with the real server', () async {
    FlutterSecureStorage.setMockInitialValues({});
    final phone = DateTime.now().millisecondsSinceEpoch.toString().substring(5);
    ProviderContainer person() => ProviderContainer.test(retry: (_, _) => null);
    final asha = person(), babul = person();
    await asha.read(sessionProvider.future);
    await babul.read(sessionProvider.future);
    await asha.read(sessionProvider.notifier).register('017$phone', 'long-enough', 'Asha', .customer);
    await babul.read(sessionProvider.notifier).register('018$phone', 'long-enough', 'Babul', .rider);
    final rider = babul.read(apiProvider);
    await rider.post('rider/here', {'at': const Place(90.37, 23.806)});

    const draft = Draft(from: Place(90.366, 23.805), to: Place(90.415, 23.79), phone: '01911111111');
    final sent = await asha.read(myParcelsProvider.notifier).send(draft);
    final seen = <String>[];
    asha.listen(liveParcelProvider(sent.id), (_, now) {
      final words = '${"$"}{now.value?.parcel.state.name}${"$"}{now.value?.rider == null ? '' : ' at ${"$"}{now.value!.rider!.at.lng}'}';
      if (seen.lastOrNull != words) seen.add(words);
    });
    Future<void> until(String words) async {
      for (var i = 0; i < 200 && seen.lastOrNull != words; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      expect(seen.last, words);
    }

    await until('asked');
    await rider.post('parcels/${"$"}{sent.id}/accept');
    await until('assigned at 90.37');
    await rider.post('parcels/${"$"}{sent.id}/pick');
    await until('picked at 90.37');
    await rider.post('rider/here', {'at': const Place(90.4, 23.795)});
    await until('picked at 90.4');
    await expectLater(rider.post('parcels/${"$"}{sent.id}/deliver', {'code': '0000'}), throwsA(isA<Problem>().having((p) => p.message, 'message', 'Wrong code')));
    await rider.post('parcels/${"$"}{sent.id}/deliver', {'code': sent.code});
    await until('delivered at 90.4');
    printOnFailure('$seen');
  }, timeout: const Timeout(Duration(minutes: 1)));

  test('a real 401 has the words of the server', () async {
    final web = http.Client();
    addTearDown(web.close);
    await expectLater(Api(web, token: () => null, onLoggedOut: () {}).get('parcels'), throwsA(isA<Problem>().having((p) => p.message, 'message', 'Please log in')));
  });
}`,"Running such tests with each saved file. They are slow. Give them a tag and run them before merging.","প্রতি save-এ এগুলো চালানো। ধীর। Tag দিন, merge-এর আগে চালান।","What did this trial find that no other test found?","এই পরীক্ষা এমন কী ধরল যা অন্য test ধরেনি?","Three things: the GPS error, a switch without a name for blind people, and a map that took each tap in its middle.","তিনটা: GPS error, দৃষ্টিহীনদের জন্য নামহীন switch, আর মানচিত্র যা প্রতি চাপ মাঝখানে নিত।",{"lang": "dart", "note": ["Start the server first (samples/parcel/server, npm run dev), then flutter test --tags server", "আগে server চালান (samples/parcel/server, npm run dev), তারপর flutter test --tags server"], "check": "from flutter_lab import *\nserver_test()"}],
["Two people, two windows · দুই মানুষ, দুই জানালা","The app is built for the web and delivered by our Node server. Then Asha and Babul play the whole way in two browsers.","App web-এর জন্য build হয়, আমাদের Node server দেয়। তারপর Asha আর Babul দুই browser-এ পুরো পথ খেলে।","The dress rehearsal, with stage, light and both actors.","Dress rehearsal: মঞ্চ, আলো, দুই অভিনেতাসহ।",r`// How to build it
//   cd app
//   flutter build web --base-href /app/ --dart-define=API_URL=/api/
//   cp -r build/web ../server/public/app
//   then open http://localhost:3000/app/

// === tool/two_people.mjs
// Asha sends a parcel in one browser, Babul delivers it in another one. Usage: node two_people.mjs folder-for-pictures
import { chromium } from "playwright";
const browser = await chromium.launch(process.env.CI ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const url = "http://localhost:3000/app/", dir = process.argv[2];

async function person(name, phone, place) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, geolocation: place, permissions: ["geolocation"] });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(name, "ERROR", e.message));
  await page.goto(url);
  await page.locator("flt-semantics-placeholder").dispatchEvent("click");      // Flutter paints on a canvas. This switches on the tree for screen readers, and we use it too
  const middle = async (what) => { await what.waitFor(); const b = await what.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const press = (text) => middle(page.getByRole("button", { name: text }).first());
  const write = async (label, text) => { await middle(page.getByLabel(label)); await page.waitForTimeout(250); await page.keyboard.type(text, { delay: 20 }); };       // like a person, not all at once
  const see = async (text) => {                                                // waits until a screen reader would read it, gives back the match
    for (let i = 0; i < 100; i++) {
      const found = (await page.locator("body").ariaSnapshot()).match(text);
      if (found) return found;
      await page.waitForTimeout(200);
    }
    throw new Error(${"`"}${"$"}{name} does not see ${"$"}{text}:\n${"`"} + (await page.locator("body").ariaSnapshot()));
  };
  await press("I am new here");
  await write("Phone", phone);
  await write("Password", "long-enough");
  await write("Your name", name);
  if (place) await page.getByText("I am a rider").click();
  await press("Create account");
  return { page, press, write, context, see };
}
const babul = await person("Babul", "01822222222", { latitude: 23.812, longitude: 90.372 });
await babul.see("Go online");
await babul.page.getByRole("switch").click();
await babul.see("Waiting for a parcel");
console.log("Babul is online and waits");

const asha = await person("Asha", "01722222222");
await asha.press("Send a parcel");
await asha.see("Tap: from where?");
await asha.page.waitForTimeout(600);
const tap = (x, y) => asha.page.mouse.click(16 + 358 * x, 72 + 325 * y);
await tap(0.3, 0.5);
await tap(0.72, 0.62);
await asha.write("Phone of the receiver", "01911111111");
await asha.see(/Send for \d+ taka/);
await asha.press(/Send for \d+ taka/);
const code = (await asha.see(/Code for the receiver: (\d{4})/))[1];
console.log("Asha has sent a parcel");

await babul.see("you earn");
await babul.page.waitForTimeout(600);
await babul.page.screenshot({ path: dir + "/1_Babul%20is%20asked.png" });
await babul.press("Accept");
await babul.press("I have the parcel");
await babul.context.setGeolocation({ latitude: 23.793, longitude: 90.392 });
await asha.see("Your parcel is on the way");
await asha.page.waitForTimeout(6000);
await asha.page.screenshot({ path: dir + "/2_Asha%20sees%20him%20ride.png" });
console.log("Babul rides, Asha sees him on the map");

await babul.press("Deliver");
await babul.page.waitForTimeout(500);
await babul.page.keyboard.type(code, { delay: 50 });
await asha.see("Delivered");
await asha.page.waitForTimeout(1000);
await asha.page.screenshot({ path: dir + "/3_delivered.png" });
console.log("Asha reads: Delivered");
await browser.close();`,"Finding buttons by their place in pixels. Use the names that a screen reader reads.","Pixel দিয়ে button খোঁজা। Screen reader যে নাম পড়ে সেটা নিন।","Why does the server deliver the web app itself?","Web app server নিজে দেয় কেন?","Same address, so no trouble with CORS, and only one thing to put online.","একই ঠিকানা, তাই CORS-এর ঝামেলা নেই, আর online-এ এক জিনিসই তোলা।",{"lang": "javascript", "note": ["The pictures are photos of the real app with the real server and MongoDB.", "ছবিগুলো আসল app-এর, আসল server আর MongoDB-সহ।"], "check": "from flutter_lab import *\ntwo_people()"}],
["Put it on phones and online · Phone-এ আর online-এ তোলা","Add the Android and iPhone folders, permissions, icon and address. The server goes online with Docker.","Android আর iPhone folder, permission, icon, ঠিকানা যোগ করুন। Server Docker দিয়ে online।","Moving house: the furniture is ready, now address, key and doorbell.","বাসা বদল: আসবাব তৈরি, এখন ঠিকানা, চাবি, bell।",r`# 1 The folders for the phones
flutter create --platforms android,ios --org com.yourname .

# 2 Android: android/app/src/main/AndroidManifest.xml, above <application>
#   <uses-permission android:name="android.permission.INTERNET"/>
#   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
#   <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
#   iPhone: ios/Runner/Info.plist
#   NSLocationWhenInUseUsageDescription = "So that you get parcels near you"

# 3 Try it with the server on your computer
flutter run --dart-define=API_URL=http://10.0.2.2:3000/api/        # Android emulator
flutter run --dart-define=API_URL=http://192.168.0.10:3000/api/    # real phone in the same wifi

# 4 The server online: a small Linux machine with Docker and a domain
JWT_KEY=$(openssl rand -hex 32) docker compose up -d --build       # keep the key in .env, not in Git
#   in front of it Caddy or Nginx with a certificate, see the section Nginx and IIS

# 5 The version for the shop
flutter build appbundle --dart-define=API_URL=https://parcel.example.com/api/ \
  --obfuscate --split-debug-info=symbols

# 6 What a real start still needs
#   push messages (Firebase), a real map, an address field, photos at the delivery,
#   GPS with a closed app, backup of MongoDB, somebody who answers the phone`,"An address with http:// in the shop version. Android and iPhone block it. Take https.","Store-এর version-এ http:// ঠিকানা। Android আর iPhone আটকায়। https নিন।","What do you need for the shops?","Store-এর জন্য কী লাগে?","A Google Play account (once) or an Apple account (each year), a privacy page, pictures, and a test login.","Google Play account (একবার) বা Apple account (প্রতি বছর), privacy পাতা, ছবি, test login।",{"lang": "bash", "note": ["These steps need Android Studio, for iPhone a Mac with Xcode. They have not been run here, unlike everything else in this section.", "এই ধাপগুলোর জন্য Android Studio লাগে, iPhone-এর জন্য Xcode-সহ Mac। এই section-এর বাকি সবের মতো এগুলো এখানে চালানো হয়নি।"]}],
["Show it: full stack · দেখান: full stack","You have both sides. Tell the way of one tap, from the finger to the database and back to the other phone.","আপনার হাতে দুই দিকই। এক চাপের পথ বলুন: আঙুল থেকে database, আবার অন্য phone-এ।","A guide who has built the house himself, not one who has only read the leaflet.","যে guide নিজে বাড়িটা বানিয়েছে, শুধু leaflet পড়া কেউ নয়।",r`CV, two lines
  Parcel delivery, full stack: Flutter app (customer and rider), Node, MongoDB, Docker
  Live tracking that survives lost connections, 7 server tests, 10 app tests, 2 with the real server

The way of one tap (draw it while you speak)
  Babul presses "I have the parcel"
  ActionButton goes off --> RiderWork.move --> Api.post --> POST /parcels/:id/pick
  Node: token? rider? state = assigned? --> MongoDB changes state and history in one step
  change stream --> SSE --> Asha's liveParcelProvider --> parcel.changed --> the page draws
  a moment later the other phone knows it, and nobody has pressed reload

They will ask                          Short answer
  Why Riverpod?                        state outside the widgets, easy to replace in tests
  What happens in the tunnel?          last picture stays, 1-2-4 seconds, first load, then listen
  How do you keep the token?           Keychain and Keystore, 12 hours, 401 leads to the login
  What about old app versions?         unknown states have a place, fields are only added on the server
  What was the hardest bug?            the GPS error between two places: only two real browsers showed it
  What is not good yet?                a map of our own, no push, polling for riders

Practise
  take rider_state.dart away and write it again from the tests
  add "photo at the door": server, app and test, on a branch, with a pull request`,"Listing 20 technologies. Pick one path and go deep.","20 প্রযুক্তির নাম বলা। এক পথ বেছে গভীরে যান।","What if they ask: did you use AI for it?","জিজ্ঞেস করলে: AI ব্যবহার করেছেন?","Say yes, if it is so, and then explain any line they point at. That is what counts.","করলে হ্যাঁ বলুন, তারপর যে লাইন দেখায় সেটা বোঝান। সেটাই আসল।",{"lang": "text"}],
  ],
};
