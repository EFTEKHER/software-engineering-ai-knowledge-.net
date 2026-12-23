import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import 'parcel.dart';

/// Runs a request for a button: a ring while waiting, words when it fails.
class const ActionButton({super.key, required final String text, required final Future<void> Function() onPressed, final bool quiet = false}) extends StatefulWidget {
  @override
  State<ActionButton> createState() => _ActionButtonState();
}

class _ActionButtonState extends State<ActionButton> {
  var busy = false;

  Future<void> _run() async {
    final messenger = ScaffoldMessenger.of(context)..hideCurrentSnackBar(); // the old complaint is over
    setState(() => busy = true);
    try {
      await widget.onPressed();
    } on Exception catch (e) {
      messenger.showSnackBar(SnackBar(content: Text('$e')));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final child = busy ? const SizedBox.square(dimension: 20, child: CircularProgressIndicator(strokeWidth: 2)) : Text(widget.text);
    return widget.quiet ? OutlinedButton(onPressed: busy ? null : _run, child: child) : FilledButton(onPressed: busy ? null : _run, child: child);
  }
}

/// The four faces of a page: loading, error, empty, full.
class const Faces<T>({super.key, required final AsyncValue<T> value, required final Widget Function(T) full, required final VoidCallback again}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) => switch (value) {
    AsyncValue(:final value?) => full(value), // also an older value while loading
    AsyncError(:final error) => Center(
      child: Column(
        mainAxisSize: .min,
        spacing: 12,
        children: [
          Text('$error'),
          FilledButton(onPressed: again, child: const Text('Try again')),
        ],
      ),
    ),
    _ => const Center(child: CircularProgressIndicator()),
  };
}

typedef Pin = ({Place at, String label, Color color});

/// A small map of Dhaka, drawn by ourselves. In a real app: package flutter_map with OpenStreetMap.
class const DhakaMap({super.key, required final List<Pin> pins, final void Function(Place)? onTap}) extends StatelessWidget {
  static const west = 90.33, east = 90.45, south = 23.70, north = 23.90;
  static const _areas = {
    'Uttara': Place(90.40, 23.875),
    'Mirpur': Place(90.366, 23.815),
    'Gulshan': Place(90.415, 23.79),
    'Dhanmondi': Place(90.375, 23.746),
    'Motijheel': Place(90.418, 23.732),
  };

  @override
  Widget build(BuildContext context) => AspectRatio(
    aspectRatio: 1.1,
    child: LayoutBuilder(
      builder: (context, box) {
        Offset toXY(Place p) => Offset((p.lng - west) / (east - west) * box.maxWidth, (north - p.lat) / (north - south) * box.maxHeight);
        Place toPlace(Offset o) => Place(west + o.dx / box.maxWidth * (east - west), north - o.dy / box.maxHeight * (north - south));
        final colors = Theme.of(context).colorScheme;
        return GestureDetector(
          excludeFromSemantics: true, // a tap without a place is of no use to a screen reader
          onTapUp: (d) => onTap?.call(toPlace(d.localPosition)),
          child: Semantics(
            label: 'Map of Dhaka with ${pins.isEmpty ? 'no point' : pins.map((p) => p.label).join(', ')}',
            excludeSemantics: true,
            child: Container(
              key: const Key('map'),
              clipBehavior: .antiAlias,
              decoration: BoxDecoration(color: colors.surfaceContainerHigh, borderRadius: .circular(16)),
              child: Stack(
                children: [
                  for (final MapEntry(:key, :value) in _areas.entries)
                    Positioned(
                      left: toXY(value).dx - 24,
                      top: toXY(value).dy,
                      child: Text(key, style: TextStyle(color: colors.outline, fontSize: 12)),
                    ),
                  for (final p in pins)
                    AnimatedPositioned(
                      key: ValueKey(p.label),
                      duration: const Duration(milliseconds: 800),
                      left: toXY(p.at).dx - 9,
                      top: toXY(p.at).dy - 9,
                      child: Row(
                        spacing: 4,
                        children: [
                          Container(
                            width: 18,
                            height: 18,
                            decoration: BoxDecoration(
                              color: p.color,
                              shape: .circle,
                              border: Border.all(color: Colors.white, width: 2),
                            ),
                          ),
                          Text(p.label, style: const TextStyle(fontWeight: .bold)),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ),
        );
      },
    ),
  );
}
