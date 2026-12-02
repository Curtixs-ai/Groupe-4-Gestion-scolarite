<?php

namespace Database\Seeders;

use App\Models\AnneeScolaire;
use App\Models\Classe;
use App\Models\Cycle;
use App\Models\Enfant;
use App\Models\Frais;
use App\Models\Inscription;
use App\Models\Paiement;
use Illuminate\Database\Seeder;

class SoldeTestSeeder extends Seeder
{
    public function run(): void
    {
        $annee = AnneeScolaire::where('libelle', '2026-2027')->first();
        $primaire = Cycle::where('libelle', 'Primaire')->first();

        $classe = Classe::firstOrCreate(
            ['cycle_id' => $primaire->id, 'libelle' => 'CE2']
        );

        $enfant = Enfant::firstOrCreate(
            ['matricule' => 'TEST-0001'],
            [
                'nom' => 'cakpo',
                'prenom' => 'Jean',
                'date_naissance' => '2026-12-02',
                'telephone_parent' => '0142087287',
            ]
        );

        $inscription = Inscription::firstOrCreate(
            ['enfant_id' => $enfant->id, 'annee_scolaire_id' => $annee->id],
            ['classe_id' => $classe->id, 'statut' => 'nouveau']
        );

        $inscriptionFrais = Frais::where('cycle_id', $primaire->id)
            ->where('type', 'inscription')
            ->first();

        Paiement::firstOrCreate(
            ['reference_transaction' => 'TEST-REF-001'],
            [
                'inscription_id' => $inscription->id,
                'frais_id' => $inscriptionFrais->id,
                'montant' => 15000,
                'statut' => 'valide',
                'date_paiement' => now(),
            ]
        );
    }
}
