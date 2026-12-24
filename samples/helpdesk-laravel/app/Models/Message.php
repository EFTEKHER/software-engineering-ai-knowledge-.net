<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Unguarded]
class Message extends Model
{
    protected function casts(): array { return ['internal' => 'boolean']; }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
