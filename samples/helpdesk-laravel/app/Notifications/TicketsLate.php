<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TicketsLate extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $count) {}

    public function via(): array { return ['mail']; }

    public function toMail(): MailMessage
    {
        return (new MailMessage)->error()->subject("$this->count tickets are waiting too long")->action('To the desk', route('tickets.index'));
    }
}
