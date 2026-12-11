<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            CycleSeeder::class,
            AdminSeeder::class,
            PersonnelSeeder::class,
            AnneeScolaireSeeder::class,
            RappelSeeder::class,
            DemoSeeder::class,
        ]);
    }
}