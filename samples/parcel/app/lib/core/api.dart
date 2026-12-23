import 'dart:async';
import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import 'session.dart';

/// Set it while building: --dart-define=API_URL=http://10.0.2.2:3000/api/
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://localhost:3000/api/');

/// What went wrong, in words that we can show.
class const Problem(final int status, final String message) implements Exception {
  @override
  String toString() => message;
}

typedef News = ({String kind, Map<String, dynamic> data});

/// The only place in the app that knows http.
class Api(final http.Client web, {required final String? Function() token, required final void Function() onLoggedOut}) {
  Future<dynamic> get(String path) => _send(http.Request('GET', _uri(path)));
  Future<dynamic> post(String path, [Object body = const {}]) => _send(http.Request('POST', _uri(path))..body = jsonEncode(body));

  Uri _uri(String path) => Uri.base.resolve(apiUrl).resolve(path);
  Map<String, String> get _headers => {'Content-Type': 'application/json', if (token() case final t?) 'Authorization': 'Bearer $t'};

  Future<dynamic> _send(http.Request request) async {
    request.headers.addAll(_headers);
    final http.Response r;
    try {
      r = await http.Response.fromStream(await web.send(request)).timeout(const Duration(seconds: 15));
    } on TimeoutException {
      throw const Problem(0, 'The server is slow. Please try again');
    } on http.ClientException {
      throw const Problem(0, 'No connection');
    }
    if (r.statusCode < 300) return r.body.isEmpty ? null : jsonDecode(r.body);
    if (r.statusCode == 401 && token() != null) onLoggedOut(); // the 12 hours are over
    throw Problem(r.statusCode, _words(r));
  }

  static String _words(http.Response r) {
    try {
      final j = jsonDecode(r.body) as Map<String, dynamic>;
      final fields = (j['fields'] as Map<String, dynamic>?)?.values.join(', ');
      return fields ?? j['error'] as String;
    } on Object {
      return 'Something went wrong (${r.statusCode})'; // for example an HTML page of a proxy
    }
  }

  /// The live line: "event: state" and "data: {...}", and an empty line after each piece of news.
  Stream<News> live(String path) async* {
    final r = await web.send(http.Request('GET', _uri(path))..headers.addAll(_headers));
    if (r.statusCode != 200) throw Problem(r.statusCode, 'The live line is closed');
    var kind = '';
    await for (final line in r.stream.transform(utf8.decoder).transform(const LineSplitter())) {
      if (line.startsWith('event: ')) kind = line.substring(7);
      if (line.startsWith('data: ')) yield (kind: kind, data: jsonDecode(line.substring(6)) as Map<String, dynamic>);
    }
  }
}

final webProvider = Provider((ref) {
  final client = http.Client();
  ref.onDispose(client.close);
  return client;
});

final apiProvider = Provider(
  (ref) => Api(ref.watch(webProvider), token: () => ref.read(sessionProvider).value?.token, onLoggedOut: () => ref.read(sessionProvider.notifier).logout()),
);
