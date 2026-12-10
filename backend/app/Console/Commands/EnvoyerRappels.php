<?php

namespace App\Console\Commands;

use App\Services\RappelService;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

/**
 * Partie 7 : envoie les rappels de paiement du jour.
 *
 *   php artisan rappels:envoyer                    (aujourd'hui)
 *   php artisan rappels:envoyer --date=2026-12-24  (rattraper un jour, ou tester)
 *
 * Lancée automatiquement chaque matin (voir routes/console.php).
 * On peut la relancer sans risque : un rappel n'est jamais envoyé deux fois.
 */
class EnvoyerRappels extends Command
{
    protected $signature = 'rappels:envoyer {--date= : Jour à traiter (AAAA-MM-JJ), aujourd\'hui par défaut}';

    protected $description = 'Envoie aux parents les rappels de paiement prévus pour le jour';

    public function handle(RappelService $rappels): int
    {
        $jour = $this->option('date') ? Carbon::parse($this->option('date')) : Carbon::today();

        $bilan = $rappels->envoyerPour($jour->startOfDay());

        $this->info(sprintf(
            'Rappels du %s : %d envoyé(s), %d déjà envoyé(s) auparavant.',
            $jour->format('d/m/Y'),
            $bilan['envoyes'],
            $bilan['deja_envoyes'],
        ));

        return self::SUCCESS;
    }
}
