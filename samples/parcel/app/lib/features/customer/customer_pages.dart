import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/api.dart';
import '../../core/parcel.dart';
import '../../core/session.dart';
import '../../core/widgets.dart';
import 'customer_state.dart';

class const ParcelsPage({super.key}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(
      title: const Text('My parcels'),
      actions: [IconButton(tooltip: 'Log out', onPressed: ref.read(sessionProvider.notifier).logout, icon: const Icon(Icons.logout))],
    ),
    floatingActionButton: FloatingActionButton.extended(onPressed: () => context.go('/parcels/new'), icon: const Icon(Icons.add), label: const Text('Send a parcel')),
    body: Faces(
      value: ref.watch(myParcelsProvider),
      again: () => ref.invalidate(myParcelsProvider),
      full: (parcels) => parcels.isEmpty
          ? const Center(child: Text('Nothing sent yet'))
          : RefreshIndicator(
              onRefresh: ref.read(myParcelsProvider.notifier).refresh,
              child: ListView.builder(
                itemCount: parcels.length,
                itemBuilder: (context, i) => ListTile(
                  leading: Icon(parcels[i].state == .delivered ? Icons.check_circle : Icons.local_shipping),
                  title: Text('To ${parcels[i].to.phone}'),
                  subtitle: Text(parcels[i].state.words),
                  trailing: Text('${parcels[i].price} taka'),
                  onTap: () => context.go('/parcels/${parcels[i].id}'),
                ),
              ),
            ),
    ),
  );
}

class const NewParcelPage({super.key}) extends ConsumerStatefulWidget {
  @override
  ConsumerState<NewParcelPage> createState() => _NewParcelPageState();
}

class _NewParcelPageState extends ConsumerState<NewParcelPage> {
  final form = GlobalKey<FormState>();
  var draft = const Draft();

  /// First tap: from. Second tap: to. Third tap: begin again.
  void tapped(Place p) =>
      setState(() => draft = draft.from == null || draft.to != null ? Draft(from: p, phone: draft.phone, kg: draft.kg, collect: draft.collect) : draft.copyWith(to: p));

  Future<void> send() async {
    if (!form.currentState!.validate()) return;
    final router = GoRouter.of(context);
    final parcel = await ref.read(myParcelsProvider.notifier).send(draft);
    router.go('/parcels/${parcel.id}');
  }

  @override
  Widget build(BuildContext context) {
    final Draft(:from, :to) = draft;
    final price = from != null && to != null ? ref.watch(priceProvider((from: from, to: to, kg: draft.kg))) : null;
    return Scaffold(
      appBar: AppBar(
        title: Text(
          from == null
              ? 'Tap: from where?'
              : to == null
              ? 'Tap: to where?'
              : 'Send a parcel',
        ),
      ),
      body: Form(
        key: form,
        child: ListView(
          padding: const .all(16),
          children: [
            DhakaMap(onTap: tapped, pins: [if (from != null) (at: from, label: 'from', color: Colors.deepOrange), if (to != null) (at: to, label: 'to', color: Colors.green)]),
            if (price != null) ...[
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(labelText: 'Phone of the receiver', border: OutlineInputBorder()),
                keyboardType: .phone,
                inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                onChanged: (v) => draft = draft.copyWith(phone: v),
                validator: (v) => RegExp(r'^01[3-9]\d{8}$').hasMatch(v ?? '') ? null : '11 digits, starts with 01',
              ),
              Row(
                children: [
                  Text('${draft.kg.round()} kg'),
                  Expanded(
                    child: Slider(
                      value: draft.kg,
                      min: 1,
                      max: 20,
                      divisions: 19,
                      label: '${draft.kg.round()} kg',
                      onChanged: (v) => setState(() => draft = draft.copyWith(kg: v)),
                    ),
                  ),
                ],
              ),
              ActionButton(
                text: switch (price) {
                  AsyncValue(:final value?) => 'Send for $value taka',
                  AsyncError() => 'Send',
                  _ => 'Send, price is coming...',
                },
                onPressed: send,
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class const ParcelPage({super.key, required final String id}) extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: Text(id)),
    body: Faces(
      value: ref.watch(liveParcelProvider(id)),
      again: () => ref.invalidate(liveParcelProvider(id)),
      full: (live) {
        final (:parcel, :rider, :online) = live;
        return ListView(
          padding: const .all(16),
          children: [
            if (!online) const LinearProgressIndicator(semanticsLabel: 'No connection, trying again'),
            DhakaMap(
              pins: [
                (at: parcel.from.at, label: 'from', color: Colors.deepOrange),
                (at: parcel.to.at, label: 'to', color: Colors.green),
                if (rider != null && !parcel.state.isOver) (at: rider.at, label: rider.name, color: Colors.blue),
              ],
            ),
            const SizedBox(height: 16),
            Semantics(liveRegion: true, child: Text(parcel.state.words, style: Theme.of(context).textTheme.titleLarge)),
            if (parcel.code case final code? when !parcel.state.isOver) Text('Code for the receiver: $code'),
            for (final s in parcel.history) Text('${s.at.hour.toString().padLeft(2, '0')}:${s.at.minute.toString().padLeft(2, '0')}  ${s.state.name}, ${s.by}'),
            if (parcel.state.canCancel) ActionButton(text: 'Cancel', quiet: true, onPressed: () => ref.read(apiProvider).post('parcels/$id/cancel')),
          ],
        );
      },
    ),
  );
}
