<?php

namespace App\Models;

use App\Enums\TicketState;
use Illuminate\Database\Eloquent\Attributes\{Scope, Unguarded};
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\{Builder, Model};

#[Unguarded]                                          // is only written by the class Desk
class Ticket extends Model
{
    protected function casts(): array
    {
        return ['state' => TicketState::class, 'urgent' => 'boolean', 'waiting_since' => 'datetime'];
    }

    public function customer(): BelongsTo { return $this->belongsTo(User::class, 'customer_id'); }
    public function messages(): HasMany { return $this->hasMany(Message::class); }

    #[Scope]
    protected function visibleTo(Builder $query, User $user): void
    {
        if (! $user->is_staff) $query->where('customer_id', $user->id);
    }
}
