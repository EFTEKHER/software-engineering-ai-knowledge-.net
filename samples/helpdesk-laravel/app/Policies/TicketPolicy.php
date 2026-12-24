<?php

namespace App\Policies;

use App\Models\{Ticket, User};
use Illuminate\Auth\Access\Response;

class TicketPolicy
{
    public function view(User $user, Ticket $ticket): Response
    {
        return $user->is_staff || $ticket->customer_id === $user->id ? Response::allow() : Response::denyAsNotFound();
    }

    public function answer(User $user, Ticket $ticket): Response { return $this->view($user, $ticket); }
    public function close(User $user, Ticket $ticket): Response { return $this->view($user, $ticket); }
    public function note(User $user): bool { return $user->is_staff; }
}
