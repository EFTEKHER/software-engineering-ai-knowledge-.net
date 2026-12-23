import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'core/session.dart';
import 'features/customer/customer_pages.dart';
import 'features/login/login_page.dart';
import 'features/rider/rider_page.dart';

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
    refreshListenable: changed,
    redirect: (_, state) => wayFor(ref.read(sessionProvider), state.matchedLocation),
    routes: [
      GoRoute(
        path: '/',
        builder: (_, _) => const Scaffold(body: Center(child: CircularProgressIndicator())),
      ),
      GoRoute(path: '/login', builder: (_, _) => const LoginPage()),
      GoRoute(path: '/rider', builder: (_, _) => const RiderPage()),
      GoRoute(
        path: '/parcels',
        builder: (_, _) => const ParcelsPage(),
        routes: [
          GoRoute(path: 'new', builder: (_, _) => const NewParcelPage()),
          GoRoute(
            path: ':id',
            builder: (_, state) => ParcelPage(id: state.pathParameters['id']!),
          ),
        ],
      ),
    ],
  );
  ref.onDispose(() {
    router.dispose();
    changed.dispose();
  });
  return router;
});

class const ParcelApp({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => MaterialApp.router(
    title: 'Parcel',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorSchemeSeed: const Color(0xFF00695C)),
    darkTheme: ThemeData(colorSchemeSeed: const Color(0xFF00695C), brightness: .dark),
    routerConfig: ref.watch(routerProvider),
  );
}
