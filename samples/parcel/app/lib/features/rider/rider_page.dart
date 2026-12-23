import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/parcel.dart';
import '../../core/session.dart';
import '../../core/widgets.dart';
import 'rider_state.dart';

class const RiderPage({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final work = ref.watch(riderWorkProvider), rider = ref.read(riderWorkProvider.notifier);
    return Scaffold(
      appBar: AppBar(
        title: Text(work.online ? 'Online' : 'Offline'),
        actions: [
          Semantics(
            label: 'I am working',
            child: Switch(value: work.online, onChanged: (on) => on ? rider.goOnline() : rider.goOffline()),
          ),
          IconButton(
            tooltip: 'Log out',
            icon: const Icon(Icons.logout),
            onPressed: () async {
              if (work.online) await rider.goOffline().catchError((_) {});
              await ref.read(sessionProvider.notifier).logout();
            },
          ),
        ],
      ),
      body: ListView(
        padding: const .all(16),
        children: [
          if (work.problem case final p?) Text(p, style: TextStyle(color: Theme.of(context).colorScheme.error)),
          DhakaMap(
            pins: [
              for (final p in work.todo)
                p.state == .picked
                    ? (at: p.to.at, label: 'to ${p.id.substring(8)}', color: Colors.green)
                    : (at: p.from.at, label: 'pick ${p.id.substring(8)}', color: Colors.deepOrange),
              if (work.here case final h?) (at: h, label: 'me', color: Colors.blue),
            ],
          ),
          const SizedBox(height: 16),
          if (work.todo.isEmpty) Center(child: Text(work.online ? 'Waiting for a parcel...' : 'Go online to get parcels')),
          for (final p in work.todo) _ParcelCard(p, key: ValueKey(p.id)),
        ],
      ),
    );
  }
}

class const _ParcelCard(final Parcel p, {super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final move = ref.read(riderWorkProvider.notifier).move;
    return Card(
      child: Padding(
        padding: const .all(16),
        child: Column(
          crossAxisAlignment: .start,
          spacing: 8,
          children: [
            Text('${p.id.substring(8)}: you earn ${(p.price * 0.7).round()} taka', style: Theme.of(context).textTheme.titleMedium),
            if (p.collect > 0) Text('Take ${p.collect} taka from the receiver'),
            if (p.state != .asked) Text('Receiver: ${p.to.phone}'),
            Row(
              spacing: 12,
              children: switch (p.state) {
                .asked => [ActionButton(text: 'Accept', onPressed: () => move(p, 'accept')), ActionButton(text: 'No', quiet: true, onPressed: () => move(p, 'reject'))],
                .assigned => [ActionButton(text: 'I have the parcel', onPressed: () => move(p, 'pick'))],
                .picked => [
                  ActionButton(
                    text: 'Deliver',
                    onPressed: () async {
                      final code = await showDialog<String>(context: context, builder: (_) => const _CodeDialog());
                      if (code != null) await move(p, 'deliver', code);
                    },
                  ),
                ],
                _ => const [],
              },
            ),
          ],
        ),
      ),
    );
  }
}

class const _CodeDialog() extends StatelessWidget {
  @override
  Widget build(BuildContext context) => AlertDialog(
    title: const Text('Code of the receiver'),
    content: TextField(
      autofocus: true,
      keyboardType: .number,
      maxLength: 4,
      textAlign: .center,
      style: Theme.of(context).textTheme.headlineMedium,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      onChanged: (v) => v.length == 4 ? Navigator.pop(context, v) : null, // the fourth digit sends
    ),
  );
}
