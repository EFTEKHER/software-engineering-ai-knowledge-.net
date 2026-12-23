import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api.dart';
import '../../core/parcel.dart';
import '../../core/session.dart';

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

/// What the customer is filling in.
class const Draft({final Place? from, final Place? to, final String phone = '', final double kg = 1, final int collect = 0}) {
  Draft copyWith({Place? from, Place? to, String? phone, double? kg, int? collect}) =>
      Draft(from: from ?? this.from, to: to ?? this.to, phone: phone ?? this.phone, kg: kg ?? this.kg, collect: collect ?? this.collect);

  Map<String, Object?> toJson() => {
    'from': {'text': 'Point on the map', 'at': from},
    'to': {'text': 'Point on the map', 'at': to, 'phone': phone},
    'kg': kg,
    'collect': collect,
  };
}

/// The server calculates the price. A new request for each new way or weight.
final priceProvider = FutureProvider.autoDispose.family<int, ({Place from, Place to, double kg})>((ref, w) async {
  final j = await ref.read(apiProvider).post('price', {'from': w.from, 'to': w.to, 'kg': w.kg}) as Map<String, dynamic>;
  return (j['price'] as num).toInt();
});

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
  }
});
