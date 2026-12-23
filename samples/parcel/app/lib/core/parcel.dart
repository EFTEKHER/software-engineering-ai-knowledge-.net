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
}
