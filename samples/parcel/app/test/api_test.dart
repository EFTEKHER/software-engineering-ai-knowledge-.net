import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:parcel_app/app.dart';
import 'package:parcel_app/core/api.dart';
import 'package:parcel_app/core/parcel.dart';
import 'package:parcel_app/core/session.dart';

import 'fake_server.dart';

void main() {
  Api api(http.Response answer, {String? token, void Function()? out}) => Api(MockClient((_) async => answer), token: () => token, onLoggedOut: out ?? () {});
  Matcher problem(String words) => throwsA(isA<Problem>().having((p) => p.message, 'message', words));

  test('errors become words', () async {
    await expectLater(api(http.Response('{"error":"Wrong code"}', 409)).get('x'), problem('Wrong code'));
    await expectLater(api(http.Response('{"error":"Please correct","fields":{"phone":"11 digits"}}', 400)).get('x'), problem('11 digits'));
    await expectLater(api(http.Response('<html>Bad gateway</html>', 502)).get('x'), problem('Something went wrong (502)'));
    await expectLater(Api(MockClient((_) async => throw http.ClientException('x')), token: () => null, onLoggedOut: () {}).get('x'), problem('No connection'));
  });

  test('401 logs out, but not when the password was wrong', () async {
    var out = 0;
    await expectLater(api(http.Response('{"error":"a"}', 401), token: 'old', out: () => out++).get('x'), problem('a'));
    await expectLater(api(http.Response('{"error":"b"}', 401), out: () => out++).get('login'), problem('b'));
    expect(out, 1);
  });

  test('news may arrive in torn pieces', () async {
    final bytes = utf8.encode(': still here\n\nevent: rider\ndata: {"name":"বাবুল"}\n\nevent: state\ndata: {"state":"picked"}\n\n');
    final torn = [for (var i = 0; i < bytes.length; i += 7) bytes.sublist(i, i + 7 > bytes.length ? bytes.length : i + 7)];
    final live = Api(MockClient.streaming((_, _) async => http.StreamedResponse(Stream.fromIterable(torn), 200)), token: () => null, onLoggedOut: () {});
    final news = await live.live('x').toList();
    expect([for (final n in news) '${n.kind} ${n.data.values.single}'], ['rider বাবুল', 'state picked']);
  });

  test('a state from the future does not break an old app', () {
    final p = Parcel.fromJson(jsonDecode(jsonEncode(FakeServer().parcel..['state'] = 'on_the_moon')) as Map<String, dynamic>);
    expect(p.state, ParcelState.unknown);
  });

  test('everybody lands on the right page', () {
    AsyncValue<User?> user(Role r) => AsyncData(User('t', 'x', r));
    expect(wayFor(const AsyncLoading(), '/rider'), '/');
    expect(wayFor(const AsyncData(null), '/parcels'), '/login');
    expect(wayFor(user(.rider), '/parcels/7'), '/rider');
    expect(wayFor(user(.customer), '/parcels/7'), null);
    expect(User.fromToken(token('Asha', 'customer', life: const Duration(seconds: -1))), null);
  });
}
