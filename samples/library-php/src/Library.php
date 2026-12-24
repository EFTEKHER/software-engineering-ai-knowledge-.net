<?php
declare(strict_types=1);

namespace Library;

use DateTimeImmutable;
use PDO;

/** A rule says no. The text is meant for the reader. */
final class Refused extends \RuntimeException {}

/** The rules of the library. No HTML in here, and the time comes from outside. */
final class Library
{
    public const int DAYS = 14, MOST = 3, FINE = 5;                  // 5 taka for each late day

    public function __construct(private PDO $db) {}

    public static function open(string $file): self
    {
        $db = new PDO("sqlite:$file", options: [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 10]);
        $db->exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON');
        if (!$db->query("SELECT 1 FROM sqlite_master WHERE name = 'users'")->fetchColumn()) {
            $db->exec(file_get_contents(__DIR__ . '/schema.sql'));
        }
        return new self($db);
    }

    public function query(string $sql, array $values = []): \PDOStatement
    {
        $q = $this->db->prepare($sql);
        $q->execute($values);
        return $q;
    }

    /** @return list<array{id: int, title: string, author: string, free: int, mine: int}> */
    public function books(string $word, int $reader): array
    {
        return $this->query(
            'SELECT b.id, title, author, copies - count(l.id) AS free, coalesce(sum(l.reader = ?), 0) AS mine
             FROM books b LEFT JOIN loans l ON l.book = b.id AND l.returned IS NULL
             WHERE title LIKE ? OR author LIKE ? GROUP BY b.id ORDER BY title LIMIT 50',
            [$reader, "%$word%", "%$word%"],
        )->fetchAll();
    }

    public function lend(int $book, int $reader, DateTimeImmutable $today): DateTimeImmutable
    {
        $open = $this->loans($reader, $today);
        if (array_any($open, fn($l) => $l['fine'] > 0)) throw new Refused('Please bring back your late book first');
        if (count($open) >= self::MOST) throw new Refused('You already have ' . self::MOST . ' books');

        $until = $today->modify('+' . self::DAYS . ' days');
        try {
            // asks and writes in one step: nobody can slip in between
            $done = $this->query(
                'INSERT INTO loans (book, reader, until) SELECT :book, :reader, :until
                 WHERE (SELECT copies FROM books WHERE id = :book) > (SELECT count(*) FROM loans WHERE book = :book AND returned IS NULL)',
                ['book' => $book, 'reader' => $reader, 'until' => $until->format('Y-m-d')],
            )->rowCount();
        } catch (\PDOException $e) {
            throw str_contains($e->getMessage(), 'UNIQUE') ? new Refused('You already have this book') : $e;
        }
        return $done ? $until : throw new Refused('No copy is free at the moment');
    }

    public function giveBack(int $loan, DateTimeImmutable $today): int
    {
        $l = $this->query('SELECT until FROM loans WHERE id = ? AND returned IS NULL', [$loan])->fetch() ?: throw new Refused('This loan is closed');
        $fine = self::fine($l['until'], $today);
        $this->query('UPDATE loans SET returned = ?, fine = ? WHERE id = ? AND returned IS NULL', [$today->format('Y-m-d'), $fine, $loan]);
        return $fine;
    }

    public function loans(?int $reader, DateTimeImmutable $today): array
    {
        $rows = $this->query(
            'SELECT l.id, b.title, u.name, l.until FROM loans l JOIN books b ON b.id = l.book JOIN users u ON u.id = l.reader
             WHERE returned IS NULL AND (:r IS NULL OR reader = :r) ORDER BY until', ['r' => $reader])->fetchAll();
        return array_map(fn($l) => [...$l, 'fine' => self::fine($l['until'], $today)], $rows);
    }

    private static function fine(string $until, DateTimeImmutable $today): int
    {
        $late = (int) (new DateTimeImmutable($until))->diff($today->setTime(0, 0))->format('%r%a');
        return max(0, $late) * self::FINE;
    }
}
