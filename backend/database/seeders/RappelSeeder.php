<?php

namespace Database\Seeders;

use App\Models\Rappel;
use Illuminate\Database\Seeder;

/**
 * Partie 7 : trois règles de rappel prêtes à l'emploi pour le comptable.
 * On peut le relancer sans créer de doublon : chaque règle est retrouvée par son nom.
 *
 *   php artisan db:seed --class=RappelSeeder
 */
class RappelSeeder extends Seeder
{
    public function run(): void
    {
        $regles = [
            [
                'libelle' => 'Rappel une semaine avant',
                'jours_decalage' => -7,
                'message' => 'Bonjour, il reste {montant} à payer pour {enfant} avant le {date_limite}. Merci de régulariser depuis votre espace EduGestion.',
            ],
            [
                'libelle' => 'Dernier jour pour payer',
                'jours_decalage' => 0,
                'message' => "C'est aujourd'hui le dernier jour pour payer la tranche de {enfant} : il reste {montant}.",
            ],
            [
                'libelle' => 'Retard de paiement',
                'jours_decalage' => 3,
                'message' => 'La tranche de {enfant} devait être payée le {date_limite}. Il reste {montant} à régler, merci de le faire rapidement.',
            ],
        ];

        foreach ($regles as $regle) {
            Rappel::updateOrCreate(
                ['libelle' => $regle['libelle']],
                [...$regle, 'canal' => 'sms', 'actif' => true]
            );
        }
    }
}
