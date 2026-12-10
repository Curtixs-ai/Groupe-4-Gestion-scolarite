<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Partie 7 : rappels de paiement, chaque matin à 8 h.
// En local, lancer « php artisan schedule:work » pour que la planification tourne.
Schedule::command('rappels:envoyer')->dailyAt('08:00');
