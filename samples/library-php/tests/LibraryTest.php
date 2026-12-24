<?php
declare(strict_types=1);

use Library\{Library, Refused};
use PHPUnit\Framework\TestCase;

require_once __DIR__ . '/../src/Library.php';

final class LibraryTest extends TestCase
{
    private Library $lib;
    private DateTimeImmutable $today;

    protected function setUp(): void
    {
        $this->lib = self::library(':memory:');
        $this->today = new DateTimeImmutable('2026-12-01 15:00');
    }

    private static function library(string $file): Library
    {
        $lib = Library::open($file);
        foreach (range(1, 30) as $i) $lib->query('INSERT INTO users (phone, name, hash) VALUES (?, ?, ?)', ["017$i", "Reader $i", 'x']);
        foreach ([1, 3, 1, 1, 1] as $i => $n) $lib->query('INSERT INTO books (title, author, copies) VALUES (?, ?, ?)', ["Book $i", 'A', $n]);
        return $lib;
    }

    private function refused(string $why, callable $try): void
    {
        try { $try(); } catch (Refused $e) { $this->assertStringContainsString($why, $e->getMessage()); return; }
        $this->fail("Nobody said: $why");
    }

    public function test_lend_and_bring_back_in_time(): void
    {
        $this->assertSame('2026-12-15', $this->lib->lend(1, 1, $this->today)->format('Y-m-d'));
        $this->refused('No copy', fn() => $this->lib->lend(1, 2, $this->today));
        $this->assertSame(0, $this->lib->giveBack(1, $this->today->modify('+14 days')));
        $this->lib->lend(1, 2, $this->today);
        $this->refused('closed', fn() => $this->lib->giveBack(1, $this->today));
    }

    public function test_late_costs_five_taka_a_day(): void
    {
        $this->lib->lend(1, 1, $this->today);
        $this->assertSame(5, $this->lib->giveBack(1, $this->today->modify('+15 days')));
    }

    public function test_limits(): void
    {
        $this->lib->lend(2, 1, $this->today);
        $this->refused('already have this book', fn() => $this->lib->lend(2, 1, $this->today));
        $this->lib->lend(1, 1, $this->today);
        $this->lib->lend(3, 1, $this->today);
        $this->refused('already have 3', fn() => $this->lib->lend(4, 1, $this->today));
        $this->refused('late book', fn() => $this->lib->lend(4, 1, $this->today->modify('+20 days')));
    }

    public function test_20_processes_want_a_book_with_3_copies(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'lib');
        self::library($file);
        $all = array_map(fn($i) => popen(PHP_BINARY . ' ' . __DIR__ . "/crowd.php $file $i", 'r'), range(1, 20));
        $given = array_sum(array_map(fn($p) => (int) stream_get_contents($p), $all));
        array_map(pclose(...), $all);
        $this->assertSame(3, $given);
    }
}
