<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\Desk;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(Desk $desk): void
    {
        $people = ['asha' => false, 'babul' => false, 'karim' => true];
        foreach ($people as $name => $staff) {
            $password = env('SEED_PASSWORD') ?? Str::password(12);
            $user = User::forceCreate(['name' => ucfirst($name), 'email' => "$name@example.com", 'password' => $password, 'is_staff' => $staff]);
            $this->command?->line("$user->email  $password");
            $people[$name] = $user;
        }
        $desk->open($people['asha'], 'My parcel is late', 'It should have come on Monday.');
        $desk->open($people['babul'], 'Wrong size', 'Can I change the shirt?');
    }
}
