import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import 'app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  PlatformDispatcher.instance.onError = (error, stack) {
    debugPrint('Nobody caught this: $error\n$stack'); // here: send it to Crashlytics or Sentry
    return true;
  };
  runApp(ProviderScope(retry: (_, _) => null, child: const ParcelApp()));
}
