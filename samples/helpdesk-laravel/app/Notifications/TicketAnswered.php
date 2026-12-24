<?php

namespace App\Notifications;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\Attributes\{Backoff, Tries};

#[Tries(3), Backoff(60)]
class TicketAnswered extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Ticket $ticket) { $this->afterCommit(); }

    public function via(): array { return ['mail']; }

    public function toMail(\App\Models\User $user): MailMessage
    {
        return (new MailMessage)
            ->subject("Answer to: {$this->ticket->subject}")
            ->greeting("Hello $user->name,")
            ->line('we have written you an answer.')
            ->action('Read the answer', route('tickets.show', $this->ticket));
    }
}
