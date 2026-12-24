<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->boolean('is_staff')->default(false));

        Schema::create('tickets', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->constrained('users');
            $t->string('subject', 120);
            $t->string('state', 20)->default('open');
            $t->boolean('urgent')->default(false);
            $t->timestamp('waiting_since')->nullable();             // since when does the customer wait?
            $t->timestamps();
            $t->index(['state', 'waiting_since']);
        });

        Schema::create('messages', function (Blueprint $t) {
            $t->id();
            $t->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained();
            $t->text('text');
            $t->boolean('internal')->default(false);               // a note only for the team
            $t->timestamps();
        });
    }
};
