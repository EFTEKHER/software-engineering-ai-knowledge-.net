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
