<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \Illuminate\Support\Facades\DB::table('users')->updateOrInsert(
    ['email' => 'admin@test.com'],
    [
        'name' => 'Administrateur',
        'password' => \Illuminate\Support\Facades\Hash::make('password'),
        'role' => 'administrateur',
        'created_at' => now(),
        'updated_at' => now(),
    ]
);
    }
}
