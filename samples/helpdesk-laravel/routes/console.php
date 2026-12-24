<?php

use App\Services\Desk;
use Illuminate\Support\Facades\{Artisan, Schedule};

Artisan::command('tickets:escalate', function (Desk $desk) {
    $this->info($desk->escalate().' tickets are now urgent');
})->purpose('Mark tickets that wait too long');

Schedule::command('tickets:escalate')->everyTenMinutes()->withoutOverlapping();
