import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:parcel_app/core/api.dart';
import 'package:parcel_app/core/parcel.dart';

import 'fake_server.dart';

void main() {
  testWidgets('log in: first wrong, then right', (t) async {
    await t.open(FakeServer());
    await t.touch('Log in');
    expect(find.text('11 digits, starts with 01'), findsOne);
    await t.enterText(find.byType(TextFormField).first, '01711111111');
    await t.enterText(find.byType(TextFormField).last, 'wrong-password');
    await t.touch('Log in');
    expect(find.text('Phone or password is wrong'), findsOne);
    await t.enterText(find.byType(TextFormField).last, 'long-enough');
    await t.touch('Log in');
    expect(find.text('My parcels'), findsOne);
  });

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
    expect(find.text('Delivered'), findsOne);
  });

  testWidgets('rider: accept, pick, a wrong code, the right code', (t) async {
    final server = FakeServer()..collect = 1000, gps = StreamController<Place>();
    await t.open(server, as: token('Babul', 'rider'), gps: gps.stream);
    await t.touch(find.byType(Switch));
    gps.add(const Place(90.37, 23.8));
    await t.wait(3500);
    expect(server.calls, contains('POST rider/here {"at":[90.37,23.8]}'));

    gps
      ..addError('position unavailable') // a tunnel
      ..add(const Place(90.38, 23.8));
    await t.wait(3500);
    expect(server.calls, contains('POST rider/here {"at":[90.38,23.8]}'));

    await t.touch('Accept');
    await t.touch('I have the parcel');
    expect(find.text('Take 1000 taka from the receiver'), findsOne);
    await t.touch('Deliver');
    await t.enterText(find.byType(TextField), '0000');
    await t.wait();
    expect(find.text('Wrong code'), findsOne);
    await t.touch('Deliver');
    await t.enterText(find.byType(TextField), '4711');
    await t.wait();
    expect(find.text('Waiting for a parcel...'), findsOne);

    await t.touch(find.byType(Switch));
    expect(server.calls.last, 'POST rider/offline');
    server.calls.clear();
    await t.wait(10000);
    expect(server.calls, isEmpty); // offline means: nobody is followed
  });

  testWidgets('rider without permission stays offline and reads why', (t) async {
    await t.open(FakeServer()..state = 'delivered', as: token('Babul', 'rider'), gps: Stream.error(const Problem(0, 'Without your location we cannot give you parcels')));
    await t.touch(find.byType(Switch));
    expect(find.text('Offline'), findsOne);
    expect(find.textContaining('Without your location'), findsOne);
  });

  testWidgets('good to read and to press for everybody', (t) async {
    await t.open(FakeServer(), as: token('Asha', 'customer'));
    await expectLater(t, meetsGuideline(textContrastGuideline));
    await expectLater(t, meetsGuideline(labeledTapTargetGuideline));
    await expectLater(t, meetsGuideline(androidTapTargetGuideline));
  });
}
