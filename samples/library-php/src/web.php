<?php
declare(strict_types=1);

/** The small helpers around the pages: escaping, token, session, templates. */

function e(string|int|null $s): string { return htmlspecialchars((string) $s, ENT_QUOTES); }
function token(): string { return $_SESSION['token'] ??= bin2hex(random_bytes(32)); }
function field(): string { return '<input type="hidden" name="token" value="' . token() . '">'; }
function say(string $text): void { $_SESSION['say'] = $text; }
function go(string $to = '/'): never { header("Location: $to", true, 303); exit; }

function view(string $name, array $data = []): void
{
    extract($data);
    ob_start();
    require __DIR__ . "/../views/$name.php";                        // $name is always written by us
    $main = ob_get_clean();
    $said = $_SESSION['say'] ?? null;
    unset($_SESSION['say']);
    require __DIR__ . '/../views/layout.php';
}

function login(Library\Library $lib, string $phone, string $password): void
{
    static $nobody = '$2y$12$usesomesillystringforexaO0yFFB6gKXzN1yG9xpS5M1Vl3GqVq9rS';
    $u = $lib->query('SELECT * FROM users WHERE phone = ?', [$phone])->fetch();
    if (!password_verify($password, $u['hash'] ?? $nobody) || !$u) {
        say('Phone or password is wrong');
        go();
    }
    session_regenerate_id(true);
    $_SESSION['user'] = ['id' => $u['id'], 'name' => $u['name'], 'staff' => (bool) $u['staff']];
    go();
}
