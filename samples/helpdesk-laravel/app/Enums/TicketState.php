<?php

namespace App\Enums;

enum TicketState: string
{
    case Open = 'open';                    // the customer waits for us
    case Waiting = 'waiting';              // we wait for the customer
    case Closed = 'closed';

    public function label(): string
    {
        return match ($this) { self::Open => 'We are working on it', self::Waiting => 'Your turn', self::Closed => 'Solved' };
    }
}
