<?php
declare(strict_types=1);

use Library\{Library, Refused};

require __DIR__ . '/../src/Library.php';
require __DIR__ . '/../src/web.php';

session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax', 'use_strict_mode' => true, 'cookie_secure' => isset($_SERVER['HTTPS'])]);
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'");
header('X-Content-Type-Options: nosniff');

$lib = Library::open(getenv('LIBRARY_DB') ?: __DIR__ . '/../library.db');
$today = new DateTimeImmutable('now', new DateTimeZone('Asia/Dhaka'));
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$form = $_SERVER['REQUEST_METHOD'] === 'POST';
$user = $_SESSION['user'] ?? null;

if ($form && !hash_equals(token(), $_POST['token'] ?? '')) {
    http_response_code(419);
    exit('Please open the page again');
}

try {
    match (true) {
        $form && $path === '/login' => login($lib, $_POST['phone'] ?? '', $_POST['password'] ?? ''),
        $form && $path === '/logout' => [session_destroy(), go()],
        !$user => view('login'),
        $form && $path === '/lend' => [say('Please bring it back by ' . $lib->lend((int) $_POST['book'], $user['id'], $today)->format('j F')), go()],
        $form && $path === '/back' && $user['staff'] => [say(($fine = $lib->giveBack((int) $_POST['loan'], $today)) ? "Late: $fine taka, please" : 'Thank you'), go('/desk')],
        $path === '/desk' && $user['staff'] => view('desk', ['loans' => $lib->loans(null, $today)]),
        $path === '/' => view('books', ['books' => $lib->books($_GET['q'] ?? '', $user['id']), 'loans' => $lib->loans($user['id'], $today), 'user' => $user]),
        default => [http_response_code(404), view('missing')],
    };
} catch (Refused $e) {
    say($e->getMessage());
    go($path === '/back' ? '/desk' : '/');
}
