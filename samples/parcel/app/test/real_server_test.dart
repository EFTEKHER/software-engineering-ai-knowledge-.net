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
      final words = '${now.value?.parcel.state.name}${now.value?.rider == null ? '' : ' at ${now.value!.rider!.at.lng}'}';
      if (seen.lastOrNull != words) seen.add(words);
    });
    Future<void> until(String words) async {
      for (var i = 0; i < 200 && seen.lastOrNull != words; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      expect(seen.last, words);
    }

    await until('asked');
    await rider.post('parcels/${sent.id}/accept');
    await until('assigned at 90.37');
    await rider.post('parcels/${sent.id}/pick');
    await until('picked at 90.37');
    await rider.post('rider/here', {'at': const Place(90.4, 23.795)});
    await until('picked at 90.4');
    await expectLater(rider.post('parcels/${sent.id}/deliver', {'code': '0000'}), throwsA(isA<Problem>().having((p) => p.message, 'message', 'Wrong code')));
    await rider.post('parcels/${sent.id}/deliver', {'code': sent.code});
    await until('delivered at 90.4');
    printOnFailure('$seen');
  }, timeout: const Timeout(Duration(minutes: 1)));

  test('a real 401 has the words of the server', () async {
    final web = http.Client();
    addTearDown(web.close);
    await expectLater(Api(web, token: () => null, onLoggedOut: () {}).get('parcels'), throwsA(isA<Problem>().having((p) => p.message, 'message', 'Please log in')));
  });
}
