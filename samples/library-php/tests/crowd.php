<?php
// One reader of the crowd: php crowd.php file reader
require __DIR__ . '/../src/Library.php';
[, $file, $reader] = $argv;
$lib = Library\Library::open($file);
time_sleep_until(ceil(microtime(true) / 0.5) * 0.5);                // all start at the same moment
try {
    $lib->lend(2, (int) $reader, new DateTimeImmutable('2026-12-01'));
    echo 1;
} catch (Library\Refused) {
    echo 0;
}
