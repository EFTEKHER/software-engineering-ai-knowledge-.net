import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/session.dart';
import '../../core/widgets.dart';

class const LoginPage({super.key}) extends ConsumerStatefulWidget {
  @override
  ConsumerState<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends ConsumerState<LoginPage> {
  final form = GlobalKey<FormState>();
  final phone = TextEditingController(), password = TextEditingController(), name = TextEditingController();
  var isNew = false, role = Role.customer;

  @override
  void dispose() {
    for (final c in [phone, password, name]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> send() async {
    if (!form.currentState!.validate()) return;
    final session = ref.read(sessionProvider.notifier);
    await (isNew ? session.register(phone.text, password.text, name.text.trim(), role) : session.login(phone.text, password.text));
  } // no push here: the router sees that somebody is logged in

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Form(
        key: form,
        child: AutofillGroup(
          child: ListView(
            padding: const .all(24),
            children: [
              const SizedBox(height: 24),
              Icon(Icons.local_shipping, size: 72, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: 24),
              _field('Phone', phone, (v) => RegExp(r'^01[3-9]\d{8}$').hasMatch(v) ? null : '11 digits, starts with 01', type: .phone, hint: AutofillHints.telephoneNumber),
              _field('Password', password, (v) => v.length < 8 ? 'At least 8 letters' : null, hidden: true, hint: AutofillHints.password),
              if (isNew) ...[
                _field('Your name', name, (v) => v.trim().length < 2 ? 'Please write your name' : null, hint: AutofillHints.name),
                SegmentedButton(
                  segments: const [
                    ButtonSegment(value: Role.customer, label: Text('I send')),
                    ButtonSegment(value: Role.rider, label: Text('I am a rider')),
                  ],
                  selected: {role},
                  onSelectionChanged: (s) => setState(() => role = s.first),
                ),
                const SizedBox(height: 16),
              ],
              ActionButton(text: isNew ? 'Create account' : 'Log in', onPressed: send),
              TextButton(onPressed: () => setState(() => isNew = !isNew), child: Text(isNew ? 'I have an account' : 'I am new here')),
            ],
          ),
        ),
      ),
    ),
  );

  Widget _field(String label, TextEditingController c, String? Function(String) check, {bool hidden = false, TextInputType? type, required String hint}) => Padding(
    padding: const .only(bottom: 16),
    child: TextFormField(
      controller: c,
      obscureText: hidden,
      keyboardType: type,
      autofillHints: [hint],
      inputFormatters: [if (type == .phone) FilteringTextInputFormatter.digitsOnly],
      decoration: InputDecoration(labelText: label, border: const OutlineInputBorder()),
      validator: (v) => check(v ?? ''),
    ),
  );
}
