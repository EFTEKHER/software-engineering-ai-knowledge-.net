const r = String.raw;
export default {
  basic: [
["Your first screen · প্রথম screen","In Flutter everything on the screen is a widget. You put widgets into widgets, like boxes into boxes.","Flutter-এ screen-এর সব কিছু widget। Widget-এর ভেতরে widget রাখেন, বাক্সের ভেতরে বাক্সের মতো।","A lunch box: the box, in it the layers, in the layers the food.","Tiffin box: বাক্স, ভেতরে তাক, তাকে খাবার।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(const TeaApp());

class const TeaApp({super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('My tea stall')),
        body: const Center(
          child: Text('One cup, 15 taka', style: TextStyle(fontSize: 28)),
        ),
      ),
    );
  }
}`,"Forgetting Scaffold. Then the text is red with yellow lines under it.","Scaffold ভুলে যাওয়া। তখন লেখা লাল, নিচে হলুদ দাগ।","What does build do?","build কী করে?","It describes how the screen looks now. Flutter calls it again when something changes.","Screen এখন কেমন, সেটা বলে। কিছু বদলালে Flutter আবার ডাকে।",{"lang": "dart", "note": ["Start: flutter create myapp, cd myapp, flutter run. Save the file, and hot reload shows the change in under a second. Old books write import 'package:flutter/material.dart'; since Flutter 3.50 the design lives in the package material_ui.", "শুরু: flutter create myapp, cd myapp, flutter run। File save করলেই hot reload এক সেকেন্ডের কমে বদল দেখায়। পুরোনো বইয়ে import 'package:flutter/material.dart'; Flutter 3.50 থেকে design থাকে material_ui package-এ।"], "check": "from flutter_lab import *\nscreen(h=460)"}],
["Row, Column and distance · Row, Column ও ফাঁক","Row puts things side by side, Column one below the other. Padding and SizedBox make room between them.","Row পাশাপাশি রাখে, Column উপর-নিচে। Padding আর SizedBox মাঝে ফাঁক দেয়।","A shelf: boards on top of each other are a Column, the books on one board a Row.","বইয়ের তাক: উপর-নিচ তক্তা Column, এক তক্তার বই Row।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(home: Scaffold(appBar: AppBar(title: const Text('Menu')), body: const Menu())));

class const Menu({super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => const Padding(
    padding: .all(16),
    child: Column(
      crossAxisAlignment: .stretch,
      spacing: 12,
      children: [
        Line(icon: Icons.rice_bowl, name: 'Biryani', taka: 220),
        Line(icon: Icons.soup_kitchen, name: 'Dal with a very long name that does not fit', taka: 60),
        Line(icon: Icons.icecream, name: 'Ice cream', taka: 90),
      ],
    ),
  );
}

class const Line({super.key, required final IconData icon, required final String name, required final int taka}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Container(
    padding: const .symmetric(horizontal: 16, vertical: 12),
    decoration: BoxDecoration(color: Colors.orange.shade50, borderRadius: .circular(16)),
    child: Row(
      children: [
        Icon(icon, size: 32, color: Colors.deepOrange),
        const SizedBox(width: 16),
        Expanded(child: Text(name, maxLines: 1, overflow: .ellipsis, style: const TextStyle(fontSize: 18))),
        Text('Tk $taka', style: const TextStyle(fontWeight: .bold)),
      ],
    ),
  );
}`,"Too many wide things in a Row. Yellow and black stripes appear: overflow. Use Expanded.","এক Row-তে বেশি চওড়া জিনিস। হলুদ-কালো দাগ আসে: overflow। Expanded দিন।","Main axis and cross axis of a Row?","Row-এর main axis আর cross axis?","Main goes from left to right, cross from top to bottom. In a Column it is the other way round.","Main বাঁ থেকে ডানে, cross উপর থেকে নিচে। Column-এ উল্টো।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(h=420)"}],
["A screen that remembers: setState · মনে রাখা screen: setState","A StatefulWidget has a memory. Change the value inside setState and Flutter draws it again.","StatefulWidget-এর স্মৃতি আছে। setState-এর ভেতরে মান বদলান, Flutter আবার আঁকে।","A scoreboard: the number only changes when somebody turns the card.","Scoreboard: কেউ card না ঘোরালে সংখ্যা বদলায় না।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(theme: ThemeData(colorSchemeSeed: Colors.teal), home: const Counter()));

class const Counter({super.key}) extends StatefulWidget {
  @override
  State<Counter> createState() => _CounterState();
}

class _CounterState extends State<Counter> {
  static const price = 15;
  var cups = 0;

  void change(int by) => setState(() => cups += by);

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Tea')),
    body: Center(
      child: Column(
        mainAxisAlignment: .center,
        spacing: 16,
        children: [
          Text('$cups', style: Theme.of(context).textTheme.displayLarge),
          Row(
            mainAxisAlignment: .center,
            spacing: 24,
            children: [
              IconButton.filledTonal(onPressed: cups == 0 ? null : () => change(-1), icon: const Icon(Icons.remove)),
              IconButton.filled(onPressed: () => change(1), icon: const Icon(Icons.add)),
            ],
          ),
          Text(cups == 0 ? 'Nothing yet' : 'Together ${"$"}{cups * price} taka'),
          FilledButton(onPressed: cups == 0 ? null : () => change(-cups), child: const Text('Pay')),
        ],
      ),
    ),
  );
}`,"Changing the value without setState. The number is right, but the screen shows the old one.","setState ছাড়া মান বদলানো। সংখ্যা ঠিক, screen দেখায় পুরোনোটা।","Is the whole screen drawn anew?","পুরো screen কি নতুন আঁকা হয়?","build runs again, but Flutter compares and changes only what is different.","build আবার চলে, কিন্তু Flutter মিলিয়ে শুধু পার্থক্যটুকু বদলায়।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('start'); await tap(Icons.add); await tap(Icons.add); await tap(Icons.add); texts(); await shot('3 taps'); await tap('Pay'); texts();\", h=440)"}],
["Lists · List","ListView.builder makes only the rows you can see. So 10,000 rows are as quick as 10.","ListView.builder শুধু চোখে দেখা row বানায়। তাই 10,000 row-ও 10-এর মতো দ্রুত।","A flip book: only one page is open, no matter how thick it is.","মোটা বই: যত মোটাই হোক, খোলা এক পাতা।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(const MaterialApp(home: Contacts()));

class const Contacts({super.key}) extends StatefulWidget {
  @override
  State<Contacts> createState() => _ContactsState();
}

class _ContactsState extends State<Contacts> {
  final names = List.generate(1000, (i) => 'Contact $i');

  void remove(int i) {
    final name = names[i];
    setState(() => names.removeAt(i));
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text('$name is gone'),
      action: SnackBarAction(label: 'UNDO', onPressed: () => setState(() => names.insert(i, name))),
    ));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text('${"$"}{names.length} contacts')),
    body: ListView.separated(
      itemCount: names.length,
      separatorBuilder: (context, i) => const Divider(height: 1),
      itemBuilder: (context, i) => Dismissible(
        key: ValueKey(names[i]),
        background: const ColoredBox(color: Colors.red),
        onDismissed: (_) => remove(i),
        child: ListTile(
          leading: CircleAvatar(child: Text('${"$"}{i % 10}')),
          title: Text(names[i]),
          subtitle: const Text('swipe to delete'),
          trailing: const Icon(Icons.call),
        ),
      ),
    ),
  );
}`,"ListView inside a Column without a height. The error says 'unbounded height'. Wrap it in Expanded.","উচ্চতা ছাড়া Column-এ ListView। Error বলে 'unbounded height'। Expanded দিয়ে মুড়ুন।","Why does a Dismissible need a key?","Dismissible-এর key কেন লাগে?","So Flutter knows which row has gone, when all of them look alike.","সব row একরকম হলে কোনটা গেল, Flutter যেন বোঝে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('list'); await swipe('Contact 1', const Offset(-400, 0)); await shot('1 swiped away'); await tap('UNDO'); await t.fling(find.byType(ListView), const Offset(0, -9000), 9000); await settle(2500); print('rows alive: ${find.byType(ListTile).evaluate().length} of 1000'); await shot('far below');\", h=480)"}],
["Forms and checking · Form ও যাচাই","TextFormField takes text, its validator checks it. Form asks all fields at once.","TextFormField লেখা নেয়, validator যাচাই করে। Form সব ঘরকে একসাথে জিজ্ঞেস করে।","The clerk at the counter: \"here something is missing\", before the form goes on.","Counter-এর কেরানি: form এগোনোর আগেই বলে \"এখানে কিছু বাদ\"।",r`import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(home: Scaffold(appBar: AppBar(title: const Text('New account')), body: const Register())));

class const Register({super.key}) extends StatefulWidget {
  @override
  State<Register> createState() => _RegisterState();
}

class _RegisterState extends State<Register> {
  final form = GlobalKey<FormState>();
  final phone = TextEditingController(), password = TextEditingController();
  var hidden = true, done = '';

  @override
  void dispose() {
    phone.dispose();
    password.dispose();
    super.dispose();
  }

  void send() {
    if (!form.currentState!.validate()) return;
    FocusScope.of(context).unfocus();                    // the keyboard goes down
    setState(() => done = 'Welcome, ${"$"}{phone.text}');
  }

  @override
  Widget build(BuildContext context) => Form(
    key: form,
    autovalidateMode: .onUserInteractionIfError,
    child: ListView(
      padding: const .all(16),
      children: [
        TextFormField(
          controller: phone,
          keyboardType: .phone,
          inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(11)],
          decoration: const InputDecoration(labelText: 'Phone', prefixIcon: Icon(Icons.phone), border: OutlineInputBorder()),
          validator: (v) => RegExp(r'^01[3-9]\d{8}$').hasMatch(v ?? '') ? null : '11 digits, like 017...',
        ),
        const SizedBox(height: 16),
        TextFormField(
          controller: password,
          obscureText: hidden,
          onFieldSubmitted: (_) => send(),
          decoration: InputDecoration(
            labelText: 'Password',
            border: const OutlineInputBorder(),
            suffixIcon: IconButton(onPressed: () => setState(() => hidden = !hidden), icon: Icon(hidden ? Icons.visibility : Icons.visibility_off)),
          ),
          validator: (v) => (v ?? '').length < 8 ? 'At least 8 letters' : null,
        ),
        const SizedBox(height: 16),
        FilledButton(onPressed: send, child: const Text('Register')),
        Text(done),
      ],
    ),
  );
}`,"Not disposing of a TextEditingController. It stays in memory.","TextEditingController dispose না করা। Memory-তে থেকে যায়।","Is the check in the app enough?","App-এর যাচাই কি যথেষ্ট?","No. It is there for politeness. The server has to check again.","না। এটা ভদ্রতার জন্য। Server-কে আবার যাচাই করতে হবে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await tap('Register'); await shot('empty'); await type('Phone', '01711'); await type('Password', 'long-enough'); await tap('Register'); texts('after a short number'); await type('Phone', '01711111111'); await tap(Icons.visibility); await tap('Register'); texts('good'); await shot('good');\", h=470)"}],
["Theme, colours and dark mode · Theme, রং ও dark mode","One colour is enough: Flutter makes a matching set of light and dark colours of it.","এক রংই যথেষ্ট: Flutter তা থেকে মানানসই light আর dark রং বানায়।","A school uniform: decided once, and everybody fits together.","School uniform: একবার ঠিক, সবাই মানানসই।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(const App());

ThemeData look(Brightness b) => ThemeData(
  colorScheme: .fromSeed(seedColor: const Color(0xFF00695C), brightness: b),
  cardTheme: CardThemeData(shape: RoundedRectangleBorder(borderRadius: .circular(20))),
  filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(48))),
);

class const App({super.key}) extends StatefulWidget {
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  var mode = ThemeMode.system;                 // like the phone

  @override
  Widget build(BuildContext context) => MaterialApp(
    theme: look(.light),
    darkTheme: look(.dark),
    themeMode: mode,
    home: Scaffold(
      appBar: AppBar(
        title: const Text('Wallet'),
        actions: [IconButton(onPressed: () => setState(() => mode = mode == .dark ? .light : .dark), icon: const Icon(Icons.dark_mode))],
      ),
      body: const Balance(),
    ),
  );
}

class const Balance({super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final ThemeData(:colorScheme, :textTheme) = Theme.of(context);
    return ListView(
      padding: const .all(16),
      children: [
        Card(
          color: colorScheme.primaryContainer,
          child: Padding(
            padding: const .all(24),
            child: Column(
              crossAxisAlignment: .start,
              children: [
                Text('Balance', style: textTheme.titleMedium?.copyWith(color: colorScheme.onPrimaryContainer)),
                Text('4,250 taka', style: textTheme.headlineLarge?.copyWith(color: colorScheme.onPrimaryContainer)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        FilledButton(onPressed: () {}, child: const Text('Send money')),
        TextButton(onPressed: () {}, child: const Text('History')),
      ],
    );
  }
}`,"Colors.black for text everywhere. In dark mode nobody can read it.","সবখানে লেখায় Colors.black। Dark mode-এ কেউ পড়তে পারে না।","What is the difference between primary and onPrimary?","primary আর onPrimary-র পার্থক্য?","primary is the surface, onPrimary the text on it. The two can always be read together.","primary হলো পেছন, onPrimary তার উপরের লেখা। দুটো একসাথে সব সময় পড়া যায়।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('light'); await tap(Icons.dark_mode); await shot('dark');\", h=460)"}],
  ],
  mid: [
["Why does it not fit? The layout rule · আঁটে না কেন? Layout-এর নিয়ম","Constraints go down, sizes go up, the parent decides the place. This one rule explains nearly all layout errors.","সীমা নিচে যায়, মাপ উপরে আসে, জায়গা ঠিক করে parent। এই এক নিয়ম প্রায় সব layout error বোঝায়।","Father says: at most 500 taka. The child chooses something for 300. Father puts it into the bag.","বাবা বলেন: সর্বোচ্চ 500 টাকা। ছেলে 300-এর কিছু বাছে। বাবা থলেতে রাখেন।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(const MaterialApp(home: Page()));

class const Page({super.key}) extends StatefulWidget {
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  var large = false;

  @override
  Widget build(BuildContext context) => MediaQuery(
    data: MediaQuery.of(context).copyWith(textScaler: .linear(large ? 1.6 : 1)),
    child: Scaffold(
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, box) => SingleChildScrollView(
            padding: const .all(12),
            child: Column(
              crossAxisAlignment: .stretch,
              children: [
                Text('I have ${"$"}{box.maxWidth.round()} px: ${"$"}{box.maxWidth > 600 ? 'two columns' : 'one column'}'),
                const SizedBox(height: 12),
                Row(
                  children: [
                    const Expanded(flex: 2, child: Box('flex 2', Colors.teal)),
                    const Expanded(child: Box('flex 1', Colors.orange)),
                    const Box('own size', Colors.indigo),
                  ],
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [for (final s in ['Rice', 'Fish', 'Vegetables', 'Milk', 'Eggs', 'Mangoes', 'Tea']) Chip(label: Text(s))],
                ),
                const SizedBox(height: 12),
                AspectRatio(aspectRatio: 16 / 9, child: Stack(fit: .expand, children: [
                  const ColoredBox(color: Colors.black12),
                  Positioned(right: 8, bottom: 8, child: FilledButton(onPressed: () => setState(() => large = !large), child: const Text('Large letters'))),
                ])),
              ],
            ),
          ),
        ),
      ),
    ),
  );
}

class const Box(final String text, final Color color, {super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Container(color: color, padding: const .all(10), child: Text(text, style: const TextStyle(color: Colors.white)));
}`,"Giving fixed widths that fit your own phone. The customer has a smaller one, or bigger letters.","নিজের phone-এ মাপা স্থির চওড়া। Customer-এর phone ছোট, বা অক্ষর বড়।","Why does Container(width: 100) fill the whole screen at the top?","একদম উপরে Container(width: 100) পুরো screen ভরে কেন?","The screen says: be exactly as big as me. Put Center around it and it may be smaller.","Screen বলে: ঠিক আমার সমান হও। Center দিয়ে মুড়ুন, তবে ছোট হতে পারে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('360 wide'); t.view.physicalSize = const Size(1000 * 2, 460 * 2); await settle(); texts('1000 wide'); t.view.physicalSize = const Size(360 * 2, 460 * 2); await settle(); await tap('Large letters'); await shot('large letters');\", h=460)"}],
["From page to page · এক পাতা থেকে আরেক পাতায়","push lays a new page on top, pop takes it away and can bring an answer back.","push নতুন পাতা উপরে রাখে, pop সরিয়ে নেয় আর উত্তর ফেরত আনতে পারে।","A pile of plates: you always take the top one.","থালার গাদা: সব সময় উপরেরটা নেন।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(theme: ThemeData(colorSchemeSeed: Colors.indigo), home: const Order()));

class const Order({super.key}) extends StatefulWidget {
  @override
  State<Order> createState() => _OrderState();
}

class _OrderState extends State<Order> {
  String? size;

  Future<void> choose() async {
    final answer = await Navigator.of(context).push<String>(MaterialPageRoute(builder: (context) => const Sizes(sizes: ['Small', 'Medium', 'Large'])));
    if (answer != null) setState(() => size = answer);
  }

  Future<void> delete() async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete the order?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('No')),
          FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Yes')),
        ],
      ),
    );
    if (yes != true || !mounted) return;
    setState(() => size = null);
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Deleted')));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('T-shirt')),
    body: Center(
      child: Column(mainAxisSize: .min, spacing: 12, children: [
        Text(size == null ? 'No size yet' : 'Your size: $size'),
        FilledButton(onPressed: choose, child: const Text('Choose a size')),
        if (size != null) OutlinedButton(onPressed: delete, child: const Text('Delete')),
      ]),
    ),
  );
}

class const Sizes({super.key, required final List<String> sizes}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Which size?')),
    body: ListView(children: [
      for (final s in sizes) ListTile(title: Text(s), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.pop(context, s)),
    ]),
  );
}`,"Using context after an await without asking context.mounted. The page may already be gone.","await-এর পরে context.mounted না দেখে context ব্যবহার। পাতা হয়তো আর নেই।","What does push give back?","push কী ফেরত দেয়?","A Future. It ends when the page is closed, with the value from pop.","একটা Future। পাতা বন্ধ হলে শেষ হয়, pop-এর মানসহ।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await tap('Choose a size'); await shot('second page'); await tap('Large'); await shot('back again'); await tap('Delete'); await shot('a question'); await tap('Yes'); texts();\", h=440)"}],
["Addresses for pages: go_router · পাতার ঠিকানা: go_router","Each page gets an address like /product/7. Then links, notifications and the back button work by themselves.","প্রতি পাতা পায় /product/7-এর মতো ঠিকানা। তখন link, notification আর back button নিজেই কাজ করে।","Houses with numbers instead of \"behind the big tree\".","\"বড় গাছের পেছনে\"-র বদলে নম্বরওয়ালা বাড়ি।",r`import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

final loggedIn = ValueNotifier(false);

final router = GoRouter(
  initialLocation: '/shop',
  refreshListenable: loggedIn,
  redirect: (context, state) {
    final atLogin = state.matchedLocation == '/login';
    if (!loggedIn.value) return atLogin ? null : '/login';
    return atLogin ? '/shop' : null;
  },
  routes: [
    GoRoute(path: '/login', builder: (_, _) => Page('Login', child: FilledButton(onPressed: () => loggedIn.value = true, child: const Text('Log in')))),
    StatefulShellRoute.indexedStack(
      builder: (_, _, shell) => Scaffold(
        body: shell,
        bottomNavigationBar: NavigationBar(
          selectedIndex: shell.currentIndex,
          onDestinationSelected: shell.goBranch,
          destinations: const [
            NavigationDestination(icon: Icon(Icons.store), label: 'Shop'),
            NavigationDestination(icon: Icon(Icons.person), label: 'Me'),
          ],
        ),
      ),
      branches: [
        StatefulShellBranch(routes: [
          GoRoute(path: '/shop', builder: (_, _) => const Products(), routes: [
            GoRoute(path: ':id', builder: (_, state) => Page('Product ${"$"}{state.pathParameters['id']}', child: const Icon(Icons.checkroom, size: 90))),
          ]),
        ]),
        StatefulShellBranch(routes: [
          GoRoute(path: '/me', builder: (_, _) => Page('My account', child: OutlinedButton(onPressed: () => loggedIn.value = false, child: const Text('Log out')))),
        ]),
      ],
    ),
  ],
);

void main() => runApp(MaterialApp.router(routerConfig: router, theme: ThemeData(colorSchemeSeed: Colors.deepPurple)));

class const Products({super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('All products')),
    body: ListView.builder(itemCount: 20, itemBuilder: (context, i) => ListTile(title: Text('Product ${"$"}{i + 1}'), onTap: () => context.go('/shop/${"$"}{i + 1}'))),
  );
}

class const Page(final String title, {super.key, required final Widget child}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Scaffold(appBar: AppBar(title: Text(title)), body: Center(child: child));
}`,"Checking on each page if somebody is logged in. One redirect does it for all.","প্রতি পাতায় login যাচাই। এক redirect সবার জন্য করে।","What is the difference between go and push?","go আর push-এর পার্থক্য?","go replaces the pile by the way to this address. push only lays one on top.","go পুরো গাদা এই ঠিকানার পথ দিয়ে বদলায়। push শুধু একটা উপরে রাখে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('/login'); await tap('Log in'); await tap('Product 3'); await shot('/shop/3'); await tap('Me'); await shot('/me'); await tap('Shop'); texts('the shop tab has kept its page'); await tap('Me'); await tap('Log out'); texts();\", h=440)"}],
["The life of a widget · Widget-এর জীবন","initState comes once at birth, dispose once at the end. What you open in the first, you close in the last.","initState জন্মের সময় একবার, dispose শেষে একবার। প্রথমটায় যা খোলেন, শেষেরটায় বন্ধ করেন।","You check in at the hotel, you check out, and give back the key.","Hotel-এ check in, check out, আর চাবি ফেরত।",r`import 'dart:async';
import 'package:material_ui/material_ui.dart';

void main() => runApp(const MaterialApp(home: Home()));

class const Home({super.key}) extends StatefulWidget {
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  var open = true;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Column(mainAxisSize: .min, spacing: 16, children: [
        if (open) const Countdown(seconds: 90),
        FilledButton(onPressed: () => setState(() => open = !open), child: Text(open ? 'Close the timer' : 'Open the timer')),
      ]),
    ),
  );
}

class const Countdown({super.key, required final int seconds}) extends StatefulWidget {
  @override
  State<Countdown> createState() => _CountdownState();
}

class _CountdownState extends State<Countdown> {
  late var left = widget.seconds;
  late final Timer timer;
  late final AppLifecycleListener life;

  @override
  void initState() {
    super.initState();
    debugPrint('initState: timer starts');
    timer = Timer.periodic(const Duration(seconds: 1), (t) {
      setState(() => left--);
      if (left == 0) t.cancel();
    });
    life = AppLifecycleListener(onPause: () => debugPrint('the app is in the background'));
  }

  @override
  void dispose() {
    debugPrint('dispose: timer stops at $left');
    timer.cancel();
    life.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Text(
    '${"$"}{left ~/ 60}:${"$"}{(left % 60).toString().padLeft(2, '0')}',
    style: Theme.of(context).textTheme.displayLarge,
  );
}`,"A Timer without cancel. The page is long gone, and it still calls setState: error.","cancel ছাড়া Timer। পাতা কবেই নেই, তবু setState ডাকে: error।","When is didUpdateWidget called?","didUpdateWidget কখন ডাকে?","When the parent gives new values to the same widget.","Parent একই widget-কে নতুন মান দিলে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await settle(2100); texts(); await shot('running'); await tap('Close the timer'); await settle(3000); await tap('Open the timer'); texts();\", h=360)"}],
["Data from the internet · Internet থেকে data","A page with data has four faces: loading, error, empty, full. FutureBuilder draws the right one.","Data-র পাতার চার চেহারা: loading, error, খালি, ভরা। FutureBuilder ঠিকটা আঁকে।","You order at the restaurant: waiting, \"we are out of it\", an empty plate, or food.","Restaurant-এ order: অপেক্ষা, \"শেষ হয়ে গেছে\", খালি থালা, বা খাবার।",r`import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

class const Product(final String name, final int price) {
  factory fromJson(Map<String, dynamic> j) => Product(j['name'], j['price']);
}

Future<List<Product>> loadProducts(String q) async {
  final uri = Uri.http('localhost:8086', '/products', {'q': q});
  final r = await http.get(uri).timeout(const Duration(seconds: 10));
  if (r.statusCode != 200) throw Exception('The server says ${"$"}{r.statusCode}');
  return [for (final j in jsonDecode(r.body)) Product.fromJson(j)];
}

void main() => runApp(const MaterialApp(home: Shop()));

class const Shop({super.key}) extends StatefulWidget {
  @override
  State<Shop> createState() => _ShopState();
}

class _ShopState extends State<Shop> {
  var query = '';
  late var products = loadProducts('');                  // once, not in build

  void search(String q) => setState(() {
    query = q;
    products = loadProducts(q);
  });

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: TextField(onChanged: search, decoration: const InputDecoration(hintText: 'Search', icon: Icon(Icons.search)))),
    body: FutureBuilder(
      future: products,
      builder: (context, snap) => switch (snap) {
        AsyncSnapshot(connectionState: != .done) => const Center(child: CircularProgressIndicator()),
        AsyncSnapshot(hasError: true) => Center(child: FilledButton(onPressed: () => search(query), child: const Text('No connection. Try again'))),
        AsyncSnapshot(data: []) => Center(child: Text('Nothing found for "$query"')),
        AsyncSnapshot(:final data!) => RefreshIndicator(
          onRefresh: () async => search(query),
          child: ListView(children: [for (final p in data) ListTile(title: Text(p.name), trailing: Text('${"$"}{p.price} taka'))]),
        ),
      },
    ),
  );
}`,"Starting the request inside build. build runs again and again, and so does the request.","build-এর ভেতরে request শুরু করা। build বারবার চলে, request-ও।","Why localhost does not work on the phone?","Phone-এ localhost কাজ করে না কেন?","There localhost is the phone itself. In the Android emulator write 10.0.2.2, on a real phone the address of your computer.","সেখানে localhost মানে phone নিজে। Android emulator-এ 10.0.2.2, আসল phone-এ computer-এর ঠিকানা লিখুন।",{"lang": "dart", "note": ["Get the package: flutter pub add http. The small test server gives GET /products?q=tea.", "Package আনুন: flutter pub add http। ছোট test server দেয় GET /products?q=tea।"], "check": "from flutter_lab import *\nscreen(\"await shot('loading'); await real(); await shot('full'); await type(TextField, 'zzz'); await real(); await shot('empty'); await type(TextField, 'tea'); await real(); texts();\", h=440, before=API)"}],
["Remember on the phone · Phone-এ মনে রাখা","shared_preferences for small settings, secure storage for the token, a database for a lot of data.","ছোট setting-এর জন্য shared_preferences, token-এর জন্য secure storage, অনেক data-র জন্য database।","A note at the fridge, a safe, and a filing cabinet.","Fridge-এ নোট, সিন্দুক, আর file-এর আলমারি।",r`import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

class Settings(final SharedPreferencesWithCache _box) {
  static Future<Settings> open() async =>
      Settings(await SharedPreferencesWithCache.create(cacheOptions: const SharedPreferencesWithCacheOptions(allowList: {'language'})));

  String get language => _box.getString('language') ?? 'English';
  Future<void> setLanguage(String v) => _box.setString('language', v);
}

const safe = FlutterSecureStorage();

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();            // we need the phone before runApp
  final settings = await Settings.open();
  final token = await safe.read(key: 'token');
  runApp(MaterialApp(home: Page(settings: settings, token: token)));
}

class const Page({super.key, required final Settings settings, final String? token}) extends StatefulWidget {
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  late var token = widget.token;

  Future<void> login() async {
    await safe.write(key: 'token', value: 'abc123');
    setState(() => token = 'abc123');
  }

  Future<void> logout() async {
    await safe.delete(key: 'token');
    setState(() => token = null);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(token == null ? 'Guest' : 'Logged in')),
    body: Padding(
      padding: const .all(24),
      child: Column(crossAxisAlignment: .stretch, spacing: 16, children: [
        SegmentedButton(
          segments: const [ButtonSegment(value: 'English', label: Text('English')), ButtonSegment(value: 'Bangla', label: Text('Bangla'))],
          selected: {widget.settings.language},
          onSelectionChanged: (s) async {
            await widget.settings.setLanguage(s.first);
            setState(() {});
          },
        ),
        Text('Language: ${"$"}{widget.settings.language}'),
        token == null ? FilledButton(onPressed: login, child: const Text('Log in')) : OutlinedButton(onPressed: logout, child: const Text('Log out')),
      ]),
    ),
  );
}`,"The login token in shared_preferences. On a rooted phone it is lying there as open text.","Login token shared_preferences-এ রাখা। Root করা phone-এ সেটা খোলা text।","What stays after the app is deleted?","App মুছলে কী থাকে?","Nothing of ours, normally. What must stay belongs on the server.","সাধারণত আমাদের কিছুই না। যা থাকা দরকার, server-এ রাখুন।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await tap('Bangla'); await tap('Log in'); texts('before'); await t.pumpWidget(const SizedBox()); print('-- the app is closed and opened again'); app.main(); await real(200); texts('after'); await shot('after the restart');\", h=400)"}],
["State for the whole app: Riverpod · পুরো app-এর state: Riverpod","A cart is needed by three pages. A provider keeps it outside the widgets, and each widget watches what it needs.","Cart তিন পাতার লাগে। Provider সেটা widget-এর বাইরে রাখে, আর প্রতি widget নিজের দরকারটুকু দেখে।","The notice board in the hall. Nobody has to carry the news from room to room.","Hall-এর notice board। কাউকে ঘরে ঘরে খবর বইতে হয় না।",r`import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

const prices = {'Rice': 80, 'Tea': 60, 'Milk': 90};

class Cart extends Notifier<Map<String, int>> {
  @override
  Map<String, int> build() => const {};                        // the beginning

  void add(String name) => state = {...state, name: (state[name] ?? 0) + 1};
  void remove(String name) => state = {
    for (final MapEntry(:key, :value) in state.entries)
      if (key != name) key: value else if (value > 1) key: value - 1,
  };
}

final cart = NotifierProvider<Cart, Map<String, int>>(Cart.new);
final total = Provider((ref) => ref.watch(cart).entries.fold(0, (s, e) => s + prices[e.key]! * e.value));

void main() => runApp(const ProviderScope(child: MaterialApp(home: Shop())));

class const Shop({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(
      title: const Text('Shop'),
      actions: [
        IconButton(
          onPressed: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const CartPage())),
          icon: Badge(label: Text('${"$"}{ref.watch(cart.select((c) => c.length))}'), child: const Icon(Icons.shopping_cart)),
        ),
        const SizedBox(width: 12),
      ],
    ),
    body: ListView(children: [
      for (final MapEntry(:key, :value) in prices.entries)
        ListTile(title: Text(key), subtitle: Text('$value taka'), trailing: const Icon(Icons.add), onTap: () => ref.read(cart.notifier).add(key)),
    ]),
  );
}

class const CartPage({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: const Text('Your cart')),
    body: ListView(children: [
      for (final MapEntry(:key, :value) in ref.watch(cart).entries)
        ListTile(title: Text('$value x $key'), trailing: IconButton(onPressed: () => ref.read(cart.notifier).remove(key), icon: const Icon(Icons.remove))),
      ListTile(title: Text('Total: ${"$"}{ref.watch(total)} taka', style: const TextStyle(fontWeight: .bold))),
    ]),
  );
}`,"ref.watch inside onPressed. In a button use ref.read, in build ref.watch.","onPressed-এ ref.watch। Button-এ ref.read, build-এ ref.watch।","Is setState now forbidden?","setState কি এখন নিষেধ?","No. For something that only one widget needs, like an open menu, it is still the best.","না। শুধু এক widget-এর জিনিসে, যেমন খোলা menu, এটাই সেরা।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await tap('Rice'); await tap('Rice'); await tap('Tea'); await shot('shop'); await tap(Icons.shopping_cart); await shot('cart'); await tap(Icons.remove); texts();\", h=420)"}],
  ],
  adv: [
["Search, load, like: real server state · Search, load, like: আসল server state","AsyncNotifier loads and keeps. The search waits until you stop typing, the heart turns red at once and goes back on an error.","AsyncNotifier load করে আর রাখে। লেখা থামা পর্যন্ত search অপেক্ষা করে, heart সাথে সাথে লাল হয়, error হলে ফেরত যায়।","The waiter nods at once and goes to the kitchen. If the fish is out, he comes back and says so.","Waiter সাথে সাথে মাথা নাড়ে, রান্নাঘরে যায়। মাছ না থাকলে ফিরে এসে বলে।",r`import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

typedef Product = ({int id, String name, bool liked});

class Query extends Notifier<String> {
  @override
  String build() => '';
  void set(String q) => state = q;
}

final query = NotifierProvider<Query, String>(Query.new);

class Products extends AsyncNotifier<List<Product>> {
  @override
  Future<List<Product>> build() async {
    final q = ref.watch(query);                                    // new word, new load
    final client = http.Client();
    var wanted = true;
    ref.onDispose(() { wanted = false; client.close(); });
    if (q.isNotEmpty) await Future<void>.delayed(const Duration(milliseconds: 300));
    if (!wanted) return const [];                                  // another letter came
    debugPrint('GET /products?q=$q');
    final r = await client.get(Uri.http('localhost:8086', '/products', {'q': q}));
    return [for (final j in jsonDecode(r.body)) (id: j['id'], name: j['name'], liked: false)];
  }

  Future<bool> like(Product p) async {
    void mark(bool on) => state = AsyncData([for (final x in state.requireValue) x.id == p.id ? (id: x.id, name: x.name, liked: on) : x]);
    mark(!p.liked);                                                // hope for the best
    final r = await http.post(Uri.http('localhost:8086', '/like/${"$"}{p.id}'));
    if (r.statusCode == 200) return true;
    mark(p.liked);                                                 // take it back
    return false;
  }
}

final products = AsyncNotifierProvider<Products, List<Product>>(Products.new);

void main() => runApp(const ProviderScope(child: MaterialApp(home: Shop())));

class const Shop({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final list = ref.watch(products);
    return Scaffold(
      appBar: AppBar(
        title: TextField(onChanged: ref.read(query.notifier).set, decoration: const InputDecoration(hintText: 'Search')),
        bottom: list.isLoading ? const PreferredSize(preferredSize: Size.fromHeight(4), child: LinearProgressIndicator()) : null,
      ),
      body: switch (list) {
        AsyncValue(:final value?) => ListView(children: [
          for (final p in value)
            ListTile(
              title: Text(p.name),
              trailing: IconButton(
                icon: Icon(p.liked ? Icons.favorite : Icons.favorite_border, color: Colors.red),
                onPressed: () async {
                  final ok = await ref.read(products.notifier).like(p);
                  if (!ok && context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${"$"}{p.name}: that did not work')));
                },
              ),
            ),
        ]),
        AsyncError(:final error) => Center(child: Text('$error')),
        _ => const SizedBox(),
      },
    );
  }
}`,"One request for each letter typed. With 'mango' that is five, and the answer to 'ma' may come last.","প্রতি অক্ষরে এক request। 'mango'-তে পাঁচটা, আর 'ma'-র উত্তর হয়তো সবার শেষে আসে।","What does ref.onDispose do in the search?","Search-এ ref.onDispose কী করে?","It cancels the old request as soon as the next letter arrives.","পরের অক্ষর এলেই পুরোনো request বাতিল করে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await real(); await shot('loaded'); await t.tap(find.byIcon(Icons.favorite_border).at(1)); await t.pump(); print('hearts at once: ${find.byIcon(Icons.favorite).evaluate().length}'); await real(); print('hearts after the server said 500: ${find.byIcon(Icons.favorite).evaluate().length}'); await shot('server said no'); for (final s in ['t', 'te', 'tea']) { await t.enterText(find.byType(TextField), s); await t.pump(const Duration(milliseconds: 100)); } await settle(400); await real(); texts('search');\", h=440, before=API)"}],
["Works without internet too · Internet ছাড়াও চলে","A repository first gives what is stored in SQLite, then fetches fresh data and stores it. The page never sees where it comes from.","Repository আগে SQLite-এ রাখা জিনিস দেয়, তারপর টাটকা data এনে রাখে। পাতা জানেই না কোথা থেকে এলো।","A pantry at home. You can cook at once, and go shopping later.","বাড়ির ভাঁড়ার। এখনই রান্না, বাজার পরে।",r`// === lib/products.dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:sqflite_common/sqlite_api.dart';

class const Product(final int id, final String name, final int price) {
  factory fromMap(Map<String, Object?> m) => Product(m['id'] as int, m['name'] as String, m['price'] as int);
  Map<String, Object?> toMap() => {'id': id, 'name': name, 'price': price};
}

typedef Shelf = ({List<Product> products, bool fresh});

class ProductRepository(final Database db, final http.Client web) {
  static Future<Database> open(DatabaseFactory f, String path) => f.openDatabase(
    path,
    options: OpenDatabaseOptions(
      version: 2,
      onCreate: (db, _) => db.execute('CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL)'),
      onUpgrade: (db, from, to) async {
        if (from < 2) await db.execute('ALTER TABLE products ADD COLUMN price INTEGER NOT NULL DEFAULT 0');
      },
    ),
  );

  Future<List<Product>> _stored() async => [for (final m in await db.query('products', orderBy: 'name')) Product.fromMap(m)];

  /// First what we have, then what is new.
  Stream<Shelf> watch() async* {
    final old = await _stored();
    if (old.isNotEmpty) yield (products: old, fresh: false);
    try {
      final r = await web.get(Uri.parse('https://shop.example/products')).timeout(const Duration(seconds: 8));
      if (r.statusCode != 200) throw http.ClientException('status ${"$"}{r.statusCode}');
      await _replace([for (final m in jsonDecode(r.body)) Product.fromMap(m)]);
      yield (products: await _stored(), fresh: true);
    } on Exception {
      if (old.isEmpty) rethrow;                          // nothing to show: the page has to know
    }
  }

  Future<void> _replace(List<Product> all) => db.transaction((tx) async {
    await tx.delete('products');
    final batch = tx.batch();
    for (final p in all) {
      batch.insert('products', p.toMap());
    }
    await batch.commit(noResult: true);
  });
}

// === test/products_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shop/products.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  sqfliteFfiInit();
  test('first online, then in the tunnel', () async {
    final db = await ProductRepository.open(databaseFactoryFfi, inMemoryDatabasePath);
    var online = true, price = 80;
    final web = MockClient((_) async => online ? http.Response('[{"id":1,"name":"Rice","price":$price}]', 200) : throw http.ClientException('no internet'));
    final repo = ProductRepository(db, web);
    Future<List<String>> look() async => [await for (final s in repo.watch()) '${"$"}{s.products.single.price} taka, ${"$"}{s.fresh ? 'fresh' : 'stored'}'];

    expect(await look(), ['80 taka, fresh']);
    price = 95;
    expect(await look(), ['80 taka, stored', '95 taka, fresh']);
    online = false;
    expect(await look(), ['95 taka, stored']);
    await db.close();
  });

  test('never been online: an error the page can show', () async {
    final db = await ProductRepository.open(databaseFactoryFfi, inMemoryDatabasePath);
    await db.delete('products');
    final repo = ProductRepository(db, MockClient((_) async => throw http.ClientException('no internet')));
    await expectLater(repo.watch(), emitsError(isA<http.ClientException>()));
  });
}`,"Showing old data as if it were new. Write next to it from when it is.","পুরোনো data নতুন বলে দেখানো। পাশে লিখুন কখনকার।","What about things the user creates while offline?","Offline-এ user কিছু তৈরি করলে?","Store them in an outbox table with their own id, and send them when the net is back.","নিজের id-সহ outbox table-এ রাখুন, net এলে পাঠান।",{"lang": "dart", "note": ["On the phone the package is sqflite, here in the test it is sqflite_common_ffi with the same commands.", "Phone-এ package হলো sqflite, এখানে test-এ sqflite_common_ffi, command একই।"], "check": "from flutter_lab import *\noffline()"}],
["Animations · Animation","Often it is enough to put Animated in front of a widget. For everything else there is the AnimationController.","প্রায়ই widget-এর নামের আগে Animated বসালেই হয়। বাকি সবের জন্য AnimationController।","A door that closes softly instead of slamming.","দরজা আস্তে বন্ধ হয়, ধাম করে নয়।",r`import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(theme: ThemeData(colorSchemeSeed: Colors.pink), home: const Gift()));

class const Gift({super.key}) extends StatefulWidget {
  @override
  State<Gift> createState() => _GiftState();
}

class _GiftState extends State<Gift> with SingleTickerProviderStateMixin {
  var open = false;
  late final spin = AnimationController(vsync: this, duration: const Duration(milliseconds: 400));
  late final turn = CurvedAnimation(parent: spin, curve: Curves.easeOutBack);

  @override
  void dispose() {
    turn.dispose();
    spin.dispose();
    super.dispose();
  }

  void toggle() {
    setState(() => open = !open);
    open ? spin.forward() : spin.reverse();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Column(mainAxisSize: .min, spacing: 24, children: [
        AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
          width: open ? 240 : 100,
          height: open ? 200 : 100,
          decoration: BoxDecoration(color: open ? Colors.amber : Colors.pink, borderRadius: .circular(open ? 24 : 50)),
          child: RotationTransition(turns: turn, child: const Icon(Icons.card_giftcard, size: 48, color: Colors.white)),
        ),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          child: Text(open ? 'You won 100 taka!' : 'What is inside?', key: ValueKey(open)),
        ),
        FilledButton(onPressed: toggle, child: Text(open ? 'Close' : 'Open')),
      ]),
    ),
  );
}`,"Long animations. 200 to 300 ms is enough. After one second it only annoys.","লম্বা animation। 200 থেকে 300 ms যথেষ্ট। এক সেকেন্ড পরে শুধু বিরক্তি।","What does vsync do?","vsync কী করে?","It couples the animation to the screen, and stops it when nobody can see it.","Animation-কে screen-এর তালে বাঁধে, আর কেউ না দেখলে থামায়।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('closed'); await t.tap(find.text('Open')); await t.pump(); await t.pump(const Duration(milliseconds: 120)); await shot('on the way'); await settle(); await shot('open');\", h=420)"}],
["Draw yourself: CustomPaint · নিজে আঁকা: CustomPaint","A canvas and a brush: charts, signatures, progress rings, everything that no finished widget can do.","Canvas আর তুলি: chart, সই, progress ring, তৈরি widget যা পারে না সব।","A blackboard. You say: from here to there, thick, red.","Blackboard। বলেন: এখান থেকে ওখানে, মোটা, লাল।",r`import 'package:material_ui/material_ui.dart';

const days = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const sales = [120.0, 90, 160, 140, 220, 260, 310];

void main() => runApp(MaterialApp(home: Scaffold(appBar: AppBar(title: const Text('Sales')), body: const Padding(padding: .all(20), child: SalesChart()))));

class const SalesChart({super.key}) extends StatefulWidget {
  @override
  State<SalesChart> createState() => _SalesChartState();
}

class _SalesChartState extends State<SalesChart> {
  int? chosen;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) => GestureDetector(
      onTapDown: (d) => setState(() => chosen = d.localPosition.dx ~/ (box.maxWidth / sales.length)),
      child: Semantics(
        label: 'Sales of the week, best day Friday with 310',
        child: CustomPaint(size: Size(box.maxWidth, 200), painter: _Bars(chosen, Theme.of(context).colorScheme, Theme.of(context).textTheme.labelMedium!)),
      ),
    ),
  );
}

class const _Bars(final int? chosen, final ColorScheme colors, final TextStyle letters) extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final step = size.width / sales.length, room = size.height - 24;
    final top = sales.reduce((a, b) => a > b ? a : b);
    for (final (i, v) in sales.indexed) {
      final h = v / top * (room - 20);
      final bar = Rect.fromLTWH(i * step + 6, room - h, step - 12, h);
      canvas.drawRRect(RRect.fromRectAndCorners(bar, topLeft: const .circular(6), topRight: const .circular(6)), Paint()..color = i == chosen ? colors.primary : colors.primaryContainer);
      _text(canvas, days[i], Offset(bar.center.dx, room + 14));
      if (i == chosen) _text(canvas, '${"$"}{v.round()}', Offset(bar.center.dx, room - h - 10));
    }
    canvas.drawLine(Offset(0, room), Offset(size.width, room), Paint()..color = colors.outline);
  }

  void _text(Canvas canvas, String s, Offset middle) {
    final p = TextPainter(text: TextSpan(text: s, style: letters), textDirection: .ltr)..layout();
    p.paint(canvas, middle - p.size.center(Offset.zero));
    p.dispose();
  }

  @override
  bool shouldRepaint(_Bars old) => old.chosen != chosen || old.colors != colors;
}`,"shouldRepaint always true. Then it is painted with each movement of the page.","shouldRepaint সব সময় true। তখন পাতার প্রতি নড়ায় আঁকা হয়।","Where is point (0, 0)?","(0, 0) বিন্দু কোথায়?","At the top left. y grows downwards, so for a chart you turn it round: height - value.","উপরে বাঁয়ে। y নিচের দিকে বাড়ে, তাই chart-এ উল্টান: height - value।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await shot('week'); await t.tapAt(t.getTopLeft(find.byType(CustomPaint).last) + const Offset(200, 60)); await settle(); await shot('one day chosen');\", h=360)"}],
["Live data with streams · Stream দিয়ে live data","StreamBuilder draws anew with each value. A StreamProvider does the same for the whole app and cancels by itself.","StreamBuilder প্রতি মানে নতুন আঁকে। StreamProvider পুরো app-এর জন্য একই করে, নিজেই cancel করে।","A live score on television: nobody has to press reload.","TV-তে live score: কাউকে reload চাপতে হয় না।",r`import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

/// Pretends to be a server: 4 prices, then the line breaks.
Stream<int> connect(int attempt) async* {
  debugPrint('connect, attempt $attempt');
  for (var i = 0; i < 4; i++) {
    await Future<void>.delayed(const Duration(milliseconds: 500));
    yield 100 + attempt * 10 + i;
  }
  throw TimeoutException('line is gone');
}

typedef Live = ({int? price, bool online});

final price = StreamProvider.autoDispose<Live>((ref) async* {
  ref.onDispose(() => debugPrint('closed'));
  int? last;
  for (var attempt = 0;; attempt++) {
    try {
      await for (final p in connect(attempt)) {
        yield (price: last = p, online: true);
      }
    } on TimeoutException {
      yield (price: last, online: false);
      await Future<void>.delayed(Duration(seconds: 1 << attempt.clamp(0, 5)));       // 1, 2, 4 ... 32
      if (!ref.mounted) return;                            // nobody waits any more
    }
  }
});

final watching = NotifierProvider<Watching, bool>(Watching.new);

class Watching extends Notifier<bool> {
  @override
  bool build() => true;
  void stop() => state = false;
}

void main() => runApp(const ProviderScope(child: MaterialApp(home: Page())));

class const Page({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: const Text('Gold')),
    body: Center(
      child: ref.watch(watching)
          ? Column(mainAxisSize: .min, spacing: 16, children: [
              const Price(),
              TextButton(onPressed: ref.read(watching.notifier).stop, child: const Text('Stop watching')),
            ])
          : const Text('Good bye'),
    ),
  );
}

class const Price({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => switch (ref.watch(price)) {
    AsyncData(value: (:final price?, :final online)) => Column(children: [
      Text('$price', style: Theme.of(context).textTheme.displayLarge?.copyWith(color: online ? null : Colors.grey)),
      Text(online ? 'live' : 'no connection, trying again...'),
    ]),
    _ => const CircularProgressIndicator(),
  };
}`,"Giving up at the first lost connection. On the phone it breaks all the time: try again, with longer and longer pauses.","প্রথমবার লাইন গেলেই হাল ছাড়া। Phone-এ সব সময়ই ছেঁড়ে: লম্বা হতে থাকা বিরতি দিয়ে আবার চেষ্টা।","What does autoDispose do?","autoDispose কী করে?","When nobody looks any more, the connection is closed. That saves battery.","কেউ আর না দেখলে লাইন বন্ধ। Battery বাঁচে।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await settle(300); await shot('live'); await settle(1700); texts(); await shot('connection lost'); await settle(3400); texts(); await tap('Stop watching'); await settle(1500);\", h=380)"}],
["Smooth on old phones · পুরোনো phone-এও মসৃণ","A picture may take 16 ms. Build little, build only what has changed, and move heavy work away.","এক ছবির সময় 16 ms। কম build করুন, শুধু যা বদলেছে তা, ভারী কাজ সরান।","Repainting the whole house because one lamp has been replaced.","এক বাতি বদলের জন্য পুরো বাড়ি রং করা।",r`import 'package:material_ui/material_ui.dart';

var built = 0;                                             // only for counting in this lesson

void main() => runApp(const MaterialApp(home: Page()));

class const Page({super.key}) extends StatefulWidget {
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  var slow = 0;
  final good = ValueNotifier(0);

  @override
  void dispose() {
    good.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text('slow $slow')),
    body: Column(children: [
      ValueListenableBuilder(valueListenable: good, builder: (_, n, _) => Text('good $n')),       // only this text
      Expanded(child: slow == 0 && good.value == 0 ? const Rows() : Rows(key: const ValueKey('rows'), tick: slow)),
      Row(mainAxisAlignment: .center, spacing: 12, children: [
        FilledButton(onPressed: () { built = 0; setState(() => slow++); }, child: const Text('Slow way')),
        FilledButton(onPressed: () { built = 0; good.value++; }, child: const Text('Good way')),
      ]),
      const SizedBox(height: 16),
    ]),
  );
}

class const Rows({super.key, final int tick = 0}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => ListView.builder(
    itemCount: 500,
    itemExtent: 48,                                        // known height: scrolling is cheaper
    itemBuilder: (context, i) => RowItem(i),
  );
}

class const RowItem(final int i, {super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    built++;
    return ListTile(dense: true, title: Text('Row $i'));
  }
}

/* What helps, in this order
   1 ListView.builder instead of a Column with all rows
   2 setState as far down as possible, or listen to only one value
   3 const in front of everything that never changes
   4 pictures in the size they are shown: Image.network(url, cacheWidth: 200)
   5 heavy calculation in compute()
   6 then measure: DevTools, tab Performance, look for red bars */`,"Measuring in debug mode. It is many times slower. Use flutter run --profile on a real, cheap phone.","Debug mode-এ মাপা। কয়েকগুণ ধীর। আসল সস্তা phone-এ flutter run --profile নিন।","What does const in front of a widget save?","Widget-এর আগে const কী বাঁচায়?","Flutter sees the same object as before and skips this whole branch.","Flutter আগের একই object দেখে পুরো ডালটাই বাদ দেয়।",{"lang": "dart", "check": "from flutter_lab import *\nscreen(\"await tap('Slow way'); print('row builds after one tap: $built'.replaceAll('row builds', 'rows built, slow way,')); await tap('Good way');\".replace(\"$built\", \"${app.built}\") + \" print('rows built, good way, after one tap: ${app.built}'); await shot('');\", h=360)"}],
["Bangla and English in one app · এক app-এ বাংলা ও English","All sentences lie in arb files, one for each language. flutter gen-l10n makes safe Dart code of them.","সব বাক্য arb file-এ, প্রতি ভাষায় একটা। flutter gen-l10n তা থেকে নিরাপদ Dart code বানায়।","A theatre play with two scripts. The actors and the stage stay the same.","এক নাটক, দুই ভাষার script। অভিনেতা আর মঞ্চ একই।",r`// === l10n.yaml
arb-dir: lib/l10n
template-arb-file: app_en.arb
output-localization-file: words.dart
output-class: Words
nullable-getter: false
// === lib/l10n/app_en.arb
{
  "@@locale": "en",
  "title": "My orders",
  "orders": "{n, plural, =0{No orders yet} =1{One order} other{{n} orders}}",
  "@orders": { "placeholders": { "n": { "type": "int", "format": "decimalPattern" } } },
  "arrives": "Arrives on {day}",
  "@arrives": { "placeholders": { "day": { "type": "DateTime", "format": "yMMMMd" } } }
}
// === lib/l10n/app_bn.arb
{
  "@@locale": "bn",
  "title": "আমার অর্ডার",
  "orders": "{n, plural, =0{এখনো অর্ডার নেই} other{{n}টি অর্ডার}}",
  "arrives": "{day} তারিখে পৌঁছাবে"
}
// === lib/main.dart
import 'package:material_ui/material_ui.dart';
import 'l10n/words.dart';

void main() => runApp(const App());

class const App({super.key}) extends StatefulWidget {
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  var locale = const Locale('en');

  @override
  Widget build(BuildContext context) => MaterialApp(
    locale: locale,                                        // leave it out: then the phone decides
    theme: ThemeData(fontFamilyFallback: const ['NotoSansBengali']),       // comes with the app, looks the same everywhere
    supportedLocales: Words.supportedLocales,
    localizationsDelegates: const [Words.delegate, ...GlobalMaterialLocalizations.delegates],
    home: Builder(builder: (context) {
      final w = Words.of(context);
      return Scaffold(
        appBar: AppBar(title: Text(w.title), actions: [
          IconButton(onPressed: () => setState(() => locale = Locale(locale.languageCode == 'en' ? 'bn' : 'en')), icon: const Icon(Icons.language)),
        ]),
        body: ListView(padding: const .all(16), children: [
          for (final n in [0, 1, 1250]) ListTile(leading: const Icon(Icons.shopping_bag), title: Text(w.orders(n))),
          ListTile(leading: const Icon(Icons.local_shipping), title: Text(w.arrives(DateTime(2026, 12, 25)))),
        ]),
      );
    }),
  );
}`,"Gluing sentences: 'You have ' + n + ' items'. In Bangla the order is different.","বাক্য জোড়া দেওয়া: 'You have ' + n + ' items'। বাংলায় ক্রম আলাদা।","Who writes the numbers as Bangla digits?","সংখ্যা বাংলা অঙ্কে কে লেখে?","NumberFormat from intl, as soon as it gets the language bn.","intl-এর NumberFormat, ভাষা bn পেলেই।",{"lang": "dart", "note": ["In pubspec.yaml under flutter: write generate: true. Then flutter gen-l10n, or simply flutter run.", "pubspec.yaml-এ flutter:-এর নিচে লিখুন generate: true। তারপর flutter gen-l10n, বা শুধু flutter run।"], "check": "from flutter_lab import *\nl10n(\"texts('en'); await shot('English'); await tap(Icons.language); print('bn: ${seen().join(' | ')}'); await shot('Bangla');\", h=360)"}],
["Talk to Android and iPhone · Android ও iPhone-এর সাথে কথা","Nearly everything is there as a package. For the rest a channel goes to Kotlin and Swift.","প্রায় সব কিছুর package আছে। বাকির জন্য channel যায় Kotlin আর Swift-এ।","An interpreter between two villages. Both must know the same words.","দুই গ্রামের মাঝে দোভাষী। দুজনকেই একই শব্দ জানতে হয়।",r`// === lib/main.dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

class Battery {
  static const _channel = MethodChannel('shop/battery');

  Future<int?> level() async {
    try {
      return await _channel.invokeMethod<int>('level');
    } on MissingPluginException {
      return null;                                         // web, desktop
    } on PlatformException catch (e) {
      debugPrint('The phone says: ${"$"}{e.message}');
      return null;
    }
  }
}

void main() => runApp(const MaterialApp(home: Page()));

class const Page({super.key}) extends StatefulWidget {
  @override
  State<Page> createState() => _PageState();
}

class _PageState extends State<Page> {
  var text = 'Battery?';

  Future<void> ask() async {
    final level = await Battery().level();
    if (mounted) setState(() => text = level == null ? 'This device does not tell' : 'Battery: $level%');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(child: Column(mainAxisSize: .min, spacing: 16, children: [Text(text), FilledButton(onPressed: ask, child: const Text('Ask the phone'))])),
  );
}

// === android/app/src/main/kotlin/com/example/shop/MainActivity.kt
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "shop/battery").setMethodCallHandler { call, result ->
            if (call.method != "level") return@setMethodCallHandler result.notImplemented()
            val manager = getSystemService(BATTERY_SERVICE) as BatteryManager
            result.success(manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
        }
    }
}

// === ios/Runner/AppDelegate.swift   (inside application didFinishLaunching)
FlutterMethodChannel(name: "shop/battery", binaryMessenger: registrar.messenger()).setMethodCallHandler { call, result in
    guard call.method == "level" else { return result(FlutterMethodNotImplemented) }
    UIDevice.current.isBatteryMonitoringEnabled = true
    result(Int(UIDevice.current.batteryLevel * 100))
}`,"Asking for all permissions at the start. People say no. Ask when the button is pressed, and say why.","শুরুতেই সব permission চাওয়া। মানুষ না বলে। Button চাপার সময় চান, কেন চান বলুন।","What if the function does not exist on the web?","Web-এ function-টা না থাকলে?","MissingPluginException. Catch it and show something sensible.","MissingPluginException। ধরুন আর মানানসই কিছু দেখান।",{"lang": "dart", "note": ["Kotlin and Swift need a phone or emulator. Here the Dart side runs, once without a phone and once with a pretended one, as you do it in tests.", "Kotlin আর Swift-এর phone বা emulator লাগে। এখানে Dart-এর দিকটা চলে, একবার phone ছাড়া, একবার নকল phone দিয়ে, test-এ যেমন করে।"], "check": "from flutter_lab import *\nscreen(\"await tap('Ask the phone'); await real(200); texts('no Android here'); t.binding.defaultBinaryMessenger.setMockMethodCallHandler(const MethodChannel('shop/battery'), (c) async { print('the phone is asked: ${c.method}'); return 81; }); await tap('Ask the phone'); texts('with a pretended phone'); await shot('');\", h=300)"}],
["BLoC: the other big school · BLoC: অন্য বড় ধারা","Many companies use BLoC: events go in, states come out. You should be able to read it.","অনেক company BLoC ব্যবহার করে: event ঢোকে, state বের হয়। পড়তে পারা চাই।","A vending machine: you press a button, something falls out. How it works inside is none of your business.","Vending machine: button চাপেন, জিনিস পড়ে। ভেতরে কী হয় আপনার জানার দরকার নেই।",r`import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

sealed class const WalletEvent();
class const TopUp(final int taka) extends WalletEvent;
class const Pay(final int taka) extends WalletEvent;

class const WalletState({final int taka = 0, final String? problem});

class WalletBloc extends Bloc<WalletEvent, WalletState> {
  WalletBloc() : super(const WalletState()) {
    on<TopUp>((e, emit) => emit(WalletState(taka: state.taka + e.taka)));
    on<Pay>((e, emit) => emit(
      e.taka > state.taka
          ? WalletState(taka: state.taka, problem: '${"$"}{e.taka - state.taka} taka are missing')
          : WalletState(taka: state.taka - e.taka),
    ));
  }

  @override
  void onTransition(Transition<WalletEvent, WalletState> transition) {
    super.onTransition(transition);
    debugPrint('${"$"}{transition.event.runtimeType}: ${"$"}{transition.currentState.taka} -> ${"$"}{transition.nextState.taka}');
  }
}

void main() => runApp(MaterialApp(home: BlocProvider(create: (_) => WalletBloc(), child: const Page())));

class const Page({super.key}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Wallet')),
    body: BlocConsumer<WalletBloc, WalletState>(
      listenWhen: (old, now) => now.problem != null,
      listener: (context, s) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(s.problem!))),
      builder: (context, s) => Center(
        child: Column(mainAxisSize: .min, spacing: 16, children: [
          Text('${"$"}{s.taka} taka', style: Theme.of(context).textTheme.displaySmall),
          FilledButton(onPressed: () => context.read<WalletBloc>().add(const TopUp(100)), child: const Text('100')),
          OutlinedButton(onPressed: () => context.read<WalletBloc>().add(const Pay(250)), child: const Text('Pay 250')),
        ]),
      ),
    ),
  );
}`,"Mixing Riverpod and BLoC in one app. Decide on one for the team.","এক app-এ Riverpod আর BLoC মেশানো। Team-এর জন্য একটা ঠিক করুন।","Cubit or Bloc?","Cubit না Bloc?","Cubit has simple functions. Bloc has events, when you want to log or slow them down.","Cubit-এ সাধারণ function। Bloc-এ event, যখন log বা ধীর করতে চান।",{"lang": "dart", "note": ["flutter pub add flutter_bloc", "flutter pub add flutter_bloc"], "check": "from flutter_lab import *\nscreen(\"await tap('100'); await tap('100'); await tap('Pay 250'); await shot('too little'); await tap('100'); await tap('Pay 250'); texts();\", h=360)"}],
  ],
  job: [
["How to order a big app · বড় app কীভাবে গোছাবেন","Order by feature, not by kind of file. And in each feature: page, state, repository, model.","File-এর ধরন নয়, feature ধরে সাজান। আর প্রতি feature-এ: পাতা, state, repository, model।","A house with rooms. Not all chairs in one room and all lamps in another.","ঘরওয়ালা বাড়ি। সব চেয়ার এক ঘরে, সব বাতি আরেক ঘরে নয়।",r`lib/
  main.dart                    settings, error catcher, runApp
  app.dart                     theme, router, languages
  core/
    api.dart                   one http client: address, token, timeouts, errors
    errors.dart                what went wrong, in words for people
    widgets/                   what at least two features use
  features/
    login/   shop/   orders/
      order.dart               model, fromJson
      order_repository.dart    where from: net, database
      order_state.dart         Notifier: what the page shows
      order_page.dart          widgets, no arithmetic
test/                          the same folders again

Who may know whom                              What for
  page --> state --> repository --> api        a change stays in one layer
  feature --> core                  allowed    core stays small
  core --> feature                  never      otherwise all hangs together
  shop --> orders                   only via its state

The error catcher in main.dart
  FlutterError.onError = (d) => report(d.exception, d.stack);          errors while drawing
  PlatformDispatcher.instance.onError = (e, s) { report(e, s); return true; };   all others

Settings for test and real
  flutter run --dart-define-from-file=test.json
  const apiUrl = String.fromEnvironment('API_URL');`,"Ten layers for an app with three pages. Begin small, and divide when it hurts.","তিন পাতার app-এ দশ স্তর। ছোট শুরু করুন, কষ্ট হলে ভাগ করুন।","What may a widget never import?","Widget কখনো কী import করবে না?","http or the database. It only talks to its state.","http বা database। সে শুধু নিজের state-এর সাথে কথা বলে।",{"lang": "text"}],
["Widget tests · Widget test","A widget test builds the page without a phone, taps, types and looks. It takes a fraction of a second.","Widget test phone ছাড়াই পাতা বানায়, চাপে, লেখে, দেখে। লাগে এক সেকেন্ডের ভগ্নাংশ।","A crash test in the hall, before the car goes on the road.","গাড়ি রাস্তায় নামার আগে hall-এ crash test।",r`// === lib/login.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

abstract interface class Auth {
  Future<String> login(String phone, String password);
}

final authProvider = Provider<Auth>((ref) => throw UnimplementedError('set it in main'));

class const LoginPage({super.key}) extends ConsumerStatefulWidget {
  @override
  ConsumerState<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends ConsumerState<LoginPage> {
  var phone = '', password = '', busy = false;
  String? message;

  Future<void> send() async {
    setState(() {
      busy = true;
      message = null;
    });
    try {
      final name = await ref.read(authProvider).login(phone, password);
      if (mounted) setState(() => message = 'Welcome, $name');
    } on Exception {
      if (mounted) setState(() => message = 'Phone or password is wrong');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Column(children: [
      TextField(key: const Key('phone'), onChanged: (v) => phone = v),
      TextField(key: const Key('password'), obscureText: true, onChanged: (v) => password = v),
      FilledButton(onPressed: busy ? null : send, child: busy ? const CircularProgressIndicator() : const Text('Log in')),
      if (message case final m?) Text(m),
    ]),
  );
}

// === test/login_test.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shop/login.dart';

class FakeAuth extends Mock implements Auth {}

void main() {
  late FakeAuth auth;
  setUp(() => auth = FakeAuth());

  Future<void> open(WidgetTester t) => t.pumpWidget(
    ProviderScope(overrides: [authProvider.overrideWithValue(auth)], child: const MaterialApp(home: LoginPage())),
  );
  Future<void> fill(WidgetTester t) async {
    await t.enterText(find.byKey(const Key('phone')), '017');
    await t.enterText(find.byKey(const Key('password')), 'secret');
    await t.tap(find.text('Log in'));
    await t.pump();
  }

  testWidgets('says welcome', (t) async {
    when(() => auth.login('017', 'secret')).thenAnswer((_) async => 'Asha');
    await open(t);
    await fill(t);
    await t.pumpAndSettle();
    expect(find.text('Welcome, Asha'), findsOne);
  });

  testWidgets('the button is off while waiting: no double click', (t) async {
    when(() => auth.login(any(), any())).thenAnswer((_) => Future.delayed(const Duration(seconds: 1), () => 'Asha'));
    await open(t);
    await fill(t);
    await t.tap(find.byType(FilledButton));
    await t.pump(const Duration(seconds: 1));
    verify(() => auth.login('017', 'secret')).called(1);
  });

  testWidgets('wrong password, and one can try again', (t) async {
    when(() => auth.login(any(), any())).thenThrow(Exception('401'));
    await open(t);
    await fill(t);
    await t.pump();
    expect(find.text('Phone or password is wrong'), findsOne);
    expect(t.widget<FilledButton>(find.byType(FilledButton)).enabled, isTrue);
  });

  testWidgets('good for everybody: contrast and names of the buttons', (t) async {
    await open(t);
    await expectLater(t, meetsGuideline(textContrastGuideline));
    await expectLater(t, meetsGuideline(labeledTapTargetGuideline));
  });
}`,"pumpAndSettle while a loading ring is turning. It never settles and the test times out.","Loading ring ঘোরার সময় pumpAndSettle। কখনো থামে না, test সময় শেষে ব্যর্থ।","Which tests, how many?","কোন test, কতগুলো?","Many small ones for the logic, some for pages, a few through the whole app on a phone.","Logic-এর অনেক ছোট, পাতার কিছু, phone-এ পুরো app-এর অল্প।",{"lang": "dart", "check": "from flutter_lab import *\ntests()"}],
["Into the shop: release · দোকানে তোলা: release","Icon, name, version, signature, build. Then first to a few people, then to all.","Icon, নাম, version, সই, build। তারপর আগে কিছু মানুষকে, পরে সবাইকে।","A new dish: first the family tastes, then the restaurant serves it.","নতুন পদ: আগে পরিবার চাখে, পরে restaurant-এ যায়।",r`// === lib/main.dart
import 'package:material_ui/material_ui.dart';

const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'not set');

void main() => runApp(MaterialApp(
  title: 'Shop',
  home: Scaffold(
    appBar: AppBar(title: const Text('Shop 1.4.0')),
    body: const Center(child: Text('Server: $apiUrl')),
  ),
));

/* Android
     keytool -genkey -v -keystore ~/keys/shop.jks -alias shop -keyalg RSA -keysize 2048 -validity 10000
     android/key.properties        where the key is. Goes into .gitignore
     flutter build appbundle --obfuscate --split-debug-info=symbols
     Play Console: internal test, then 5%, 20%, 100%

   iPhone
     flutter build ipa, upload with the app Transporter, then TestFlight, then review

   Web
     flutter build web, put build/web on any web server

   pubspec.yaml     version: 1.4.0+27        name for people + number that always grows

   Before each release
     dart format .   flutter analyze   flutter test
     tried on an old, small, slow phone, without internet, with large letters, in dark mode
     text for "What is new", pictures, privacy page, a test login for the reviewer */`,"Losing the signing key, or pushing it to GitHub. Keep it in a safe place, outside the project.","সই-এর key হারানো, বা GitHub-এ তোলা। নিরাপদ জায়গায় রাখুন, project-এর বাইরে।","How do you take a broken version back?","ভাঙা version কীভাবে ফেরাবেন?","You cannot. Stop the rollout and send a new one quickly. So build a switch on the server for new functions.","ফেরানো যায় না। Rollout থামিয়ে দ্রুত নতুনটা দিন। তাই নতুন function-এর জন্য server-এ switch রাখুন।",{"lang": "dart", "note": ["The result shows the web build, really run here. The Android and iPhone builds need Android Studio and a Mac with Xcode.", "ফলে web build, এখানে সত্যি চালানো। Android আর iPhone build-এর জন্য Android Studio আর Xcode-সহ Mac লাগে।"], "check": "from flutter_lab import *\nwebbuild()"}],
["Interview: Flutter · Interview: Flutter","Twelve questions that come again and again. Answer with an example from your own app.","বারবার আসা বারোটা প্রশ্ন। নিজের app-এর উদাহরণ দিয়ে উত্তর দিন।","A driving test: not the book counts, but the road.","গাড়ির পরীক্ষা: বই নয়, রাস্তাই আসল।",r` 1 Stateless or Stateful?      Only shows, or remembers something of its own
 2 Widget, Element, RenderObject?   the plan, the living place in the tree, the thing that measures and paints
 3 What is BuildContext?       the place of a widget in the tree. Theme.of(context) searches upwards from there
 4 What are keys for?          lists in which rows move or go: without them the state sticks to the wrong row
 5 Why is it quick?            own drawing engine (Impeller), AOT machine code, only what changed is rebuilt
 6 Hot reload or hot restart?  new code, state stays. Or: start again from main
 7 The layout rule?            constraints go down, sizes go up, the parent decides the place
 8 setState, Riverpod, BLoC?   one widget, whole app, whole app with events
 9 How do you avoid leaks?     dispose, cancel, and check mounted after await
10 How do you store a token?   secure storage, refresh it once for all waiting requests, delete it at logout
11 How do you make it offline? repository: first the database, then the net, an outbox for writing
12 Flutter or native?          one team, two platforms, same look. Native for widgets on the home screen, watch, AR

Live task, 45 minutes: "a list from this address, with search"
  5   ask: how many rows? offline? which look?
 10   model with fromJson, a repository, one test
 20   page with four faces: loading, error, empty, full
 30   search with a pause of 300 ms
 40   what I would do next: pages, cache, pictures`,"'I know Flutter' without an app to show. Put one on the web, a link opens on each phone.","দেখানোর app ছাড়া 'আমি Flutter জানি'। একটা web-এ রাখুন, link যেকোনো phone-এ খোলে।","What do you do in a live coding round?","Live coding-এ কী করবেন?","Speak while thinking. First loading, error, empty, full, then make it beautiful.","চিন্তা জোরে বলুন। আগে loading, error, খালি, ভরা, তারপর সুন্দর।",{"lang": "text"}],
  ],
};
