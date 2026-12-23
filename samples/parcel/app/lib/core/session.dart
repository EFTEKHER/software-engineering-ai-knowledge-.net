import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'api.dart';

enum Role { customer, rider }

class const User(final String token, final String name, final Role role) {
  /// Name and role stand in the token. We only read it, the server checks the signature.
  static User? fromToken(String? token) {
    if (token == null) return null;
    try {
      final j = jsonDecode(utf8.decode(base64Url.decode(base64Url.normalize(token.split('.')[1])))) as Map<String, dynamic>;
      final ends = DateTime.fromMillisecondsSinceEpoch((j['exp'] as int) * 1000);
      return ends.isBefore(DateTime.now()) ? null : User(token, j['name'] as String, Role.values.byName(j['role'] as String));
    } on Object {
      return null; // broken or an admin: please log in here
    }
  }
}

/// Who is using the app? Remembered in the safe of the phone.
class Session extends AsyncNotifier<User?> {
  static const _safe = FlutterSecureStorage();

  @override
  Future<User?> build() async => User.fromToken(await _safe.read(key: 'token'));

  Future<void> login(String phone, String password) => _enter('login', {'phone': phone, 'password': password});
  Future<void> register(String phone, String password, String name, Role role) => _enter('register', {'phone': phone, 'password': password, 'name': name, 'role': role.name});

  Future<void> _enter(String path, Map<String, Object> body) async {
    final answer = await ref.read(apiProvider).post(path, body) as Map<String, dynamic>;
    final user = User.fromToken(answer['token'] as String);
    if (user == null) throw const Problem(0, 'This account does not work in the app');
    await _safe.write(key: 'token', value: user.token);
    state = AsyncData(user);
  }

  Future<void> logout() async {
    state = const AsyncData(null);
    await _safe.delete(key: 'token');
  }
}

final sessionProvider = AsyncNotifierProvider<Session, User?>(Session.new);
