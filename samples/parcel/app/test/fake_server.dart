import 'dart:async';
import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart' show Size, SizedBox;
import 'package:parcel_app/app.dart';
import 'package:parcel_app/core/api.dart';
import 'package:parcel_app/core/gps.dart';
import 'package:parcel_app/core/parcel.dart';

String token(String name, String role, {Duration life = const Duration(hours: 1)}) {
  final body = {'name': name, 'role': role, 'exp': DateTime.now().add(life).millisecondsSinceEpoch ~/ 1000};
  return 'x.${base64Url.encode(utf8.encode(jsonEncode(body)))}.x';
}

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
    calls.add('${request.method} $path${sent.isEmpty || sent == '{}' ? '' : ' $sent'}');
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

  void news(String kind, Object data) => line!.add(utf8.encode('event: $kind\ndata: ${jsonEncode(data)}\n\n'));
}

extension Screen on WidgetTester {
  Future<void> open(FakeServer server, {String? as, Stream<Place>? gps}) async {
    FlutterSecureStorage.setMockInitialValues({'token': ?as});
    view.physicalSize = const Size(400 * 3, 900 * 3);
    view.devicePixelRatio = 3;
    addTearDown(view.reset);
    await pumpWidget(const SizedBox()); // forget the app from before
    await pumpWidget(
      ProviderScope(
        retry: (_, _) => null,
        overrides: [webProvider.overrideWithValue(server.client), gpsProvider.overrideWithValue(() => gps ?? const Stream.empty())],
        child: const ParcelApp(),
      ),
    );
    await wait();
  }

  Future<void> wait([int ms = 1000]) async {
    for (var i = 0; i < ms ~/ 100; i++) {
      await pump(const Duration(milliseconds: 100));
    }
  }

  Future<void> touch(Object what) async {
    await tap(what is Finder ? what : find.text('$what'));
    await wait();
  }
}
