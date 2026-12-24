<?php

namespace App\Services;

use App\Enums\TicketState;
use App\Models\{Message, Ticket, User};
use App\Notifications\{TicketAnswered, TicketsLate};
use Illuminate\Support\Facades\{DB, Notification};

/** The rules of the help desk. Pages, API and commands all go through here. */
class Desk
{
    public const int HOURS = 24;

    public function open(User $customer, string $subject, string $text): Ticket
    {
        return DB::transaction(function () use ($customer, $subject, $text) {
            $ticket = Ticket::create(['customer_id' => $customer->id, 'subject' => $subject, 'state' => TicketState::Open, 'waiting_since' => now()]);
            $ticket->messages()->create(['user_id' => $customer->id, 'text' => $text]);
            return $ticket;
        });
    }

    public function answer(Ticket $ticket, User $from, string $text, bool $internal = false): Message
    {
        return DB::transaction(function () use ($ticket, $from, $text, $internal) {
            $message = $ticket->messages()->create(['user_id' => $from->id, 'text' => $text, 'internal' => $internal && $from->is_staff]);
            if ($message->internal) return $message;                    // nothing changes for the customer

            $ticket->update($from->is_staff
                ? ['state' => TicketState::Waiting, 'waiting_since' => null, 'urgent' => false]
                : ['state' => TicketState::Open, 'waiting_since' => $ticket->waiting_since ?? now()]);
            if ($from->is_staff) $ticket->customer->notify(new TicketAnswered($ticket));
            return $message;
        });
    }

    public function close(Ticket $ticket): void
    {
        $ticket->update(['state' => TicketState::Closed, 'waiting_since' => null, 'urgent' => false]);
    }

    /** Marks what has been waiting too long, each ticket only once. */
    public function escalate(): int
    {
        $late = Ticket::where('state', TicketState::Open)->where('urgent', false)->where('waiting_since', '<=', now()->subHours(self::HOURS));
        $count = $late->update(['urgent' => true]);
        if ($count) Notification::send(User::where('is_staff', true)->get(), new TicketsLate($count));
        return $count;
    }
}
