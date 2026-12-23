import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api.dart';
import '../../core/gps.dart';
import '../../core/parcel.dart';

class const Work({final bool online = false, final Place? here, final List<Parcel> parcels = const [], final String? problem}) {
  Work copyWith({bool? online, Place? here, List<Parcel>? parcels, String? Function()? problem}) =>
      Work(online: online ?? this.online, here: here ?? this.here, parcels: parcels ?? this.parcels, problem: problem == null ? this.problem : problem());

  /// Only what still has to be done, the question first.
  List<Parcel> get todo => [...parcels.where((p) => !p.state.isOver)]..sort((a, b) => (a.state == .asked ? 0 : 1) - (b.state == .asked ? 0 : 1));
}

/// The working day of a rider: tells where he is, and looks for new parcels.
class RiderWork extends Notifier<Work> {
  static const pause = Duration(seconds: 3);
  StreamSubscription<Place>? _gps;
  Timer? _clock;
  Place? _sent;

  Api get _api => ref.read(apiProvider);

  @override
  Work build() {
    ref.onDispose(_stop);
    unawaited(Future.microtask(_beat)); // parcels from before the restart
    return const Work();
  }

  void goOnline() {
    state = state.copyWith(online: true, problem: () => null);
    _gps = ref
        .read(gpsProvider)()
        .listen(
          (p) => state = state.copyWith(here: p),
          onError: (Object e) {
            if (e is! Problem) return; // the signal is gone for a moment, for example in a tunnel: stay online
            _stop();
            state = state.copyWith(online: false, problem: () => '$e');
          },
        );
    _clock = Timer.periodic(pause, (_) => _beat());
  }

  Future<void> goOffline() async {
    _stop();
    state = state.copyWith(online: false);
    await _api.post('rider/offline');
  }

  /// Every 3 seconds: my place if it has changed, then the list.
  Future<void> _beat() async {
    try {
      final here = state.here;
      if (state.online && here != null && !identical(here, _sent)) {
        await _api.post('rider/here', {'at': here});
        _sent = here;
      }
      await refresh();
    } on Problem catch (e) {
      if (ref.mounted) state = state.copyWith(problem: () => '$e'); // stays online, the next beat tries again
    }
  }

  Future<void> refresh() async {
    final list = [for (final j in await _api.get('parcels') as List) Parcel.fromJson(j as Map<String, dynamic>)];
    if (ref.mounted) state = state.copyWith(parcels: list, problem: () => null);
  }

  Future<void> move(Parcel p, String name, [String? code]) async {
    try {
      await _api.post('parcels/${p.id}/$name', {'code': ?code});
    } finally {
      await refresh(); // also after an error: somebody was quicker
    }
  }

  void _stop() {
    unawaited(_gps?.cancel());
    _clock?.cancel();
    _sent = null;
  }
}

final riderWorkProvider = NotifierProvider.autoDispose<RiderWork, Work>(RiderWork.new);
