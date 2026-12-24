<?php
// php seed.php : a reader, a librarian and some books to play with
require __DIR__ . '/src/Library.php';
$lib = Library\Library::open(getenv('LIBRARY_DB') ?: __DIR__ . '/library.db');
[$reader, $staff] = array_map(fn() => bin2hex(random_bytes(5)), [1, 2]);
$reader = getenv('READER_PASSWORD') ?: $reader;
$staff = getenv('STAFF_PASSWORD') ?: $staff;
$add = 'INSERT INTO users (phone, name, hash, staff) VALUES (?, ?, ?, ?)';
$lib->query($add, ['01711111111', 'Asha', password_hash($reader, PASSWORD_DEFAULT), 0]);
$lib->query($add, ['01811111111', 'Mrs. Karim', password_hash($staff, PASSWORD_DEFAULT), 1]);
foreach ([['Gitanjali', 'Rabindranath Tagore', 2], ['Pather Panchali', 'Bibhutibhushan Bandyopadhyay', 1], ['Himu', 'Humayun Ahmed', 3], ['Clean Code', 'Robert C. Martin', 1]] as $b) {
    $lib->query('INSERT INTO books (title, author, copies) VALUES (?, ?, ?)', $b);
}
echo "Reader 01711111111 / $reader\nLibrarian 01811111111 / $staff\n";
