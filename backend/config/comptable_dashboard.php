<?php

/*
|--------------------------------------------------------------------------
| Tableau de bord du comptable : correspondance avec la base du projet
|--------------------------------------------------------------------------
| C'est LE SEUL fichier à adapter si un nom de table, de colonne ou de statut
| est différent dans vos migrations. Le contrôleur n'a pas à être modifié.
*/

return [
    // Rôles autorisés (colonne "role" de la table users)
    'role_column' => 'role',
    'roles' => ['comptable', 'admin'],

    // Tolérance (en FCFA) en dessous de laquelle un élève est considéré à jour
    'seuil_retard' => 0.5,

    'paiements' => [
        'table' => 'paiements',
        'inscription_id' => 'inscription_id',
        'tranche_id' => 'tranche_id',      // peut être NULL : classé « Non affecté »
        'montant' => 'montant',
        'statut' => 'statut',
        'date' => 'created_at',            // ou 'date_paiement'
        // Statuts qui comptent comme « réellement encaissé »
        'statuts_valides' => ['valide', 'validé', 'reussi', 'réussi', 'paye', 'payé', 'success', 'completed'],
    ],

    'remboursements' => [
        'table' => 'remboursements',
        'paiement_id' => 'paiement_id',
        'montant' => 'montant',
        'statut' => 'statut',
        'date' => 'created_at',
        // Statuts qui comptent comme « réellement remboursé » (pas en attente, pas refusé)
        'statuts_valides' => ['approuve', 'approuvé', 'valide', 'validé', 'rembourse', 'remboursé', 'effectue', 'effectué'],
    ],

    'inscriptions' => [
        'table' => 'inscriptions',
        'enfant_id' => 'enfant_id',
        'classe_id' => 'classe_id',
        'annee_id' => 'annee_scolaire_id',
    ],

    'enfants' => ['table' => 'enfants', 'nom' => 'nom', 'prenom' => 'prenom'],

    // 'cle' : colonne de la classe qui désigne à quels frais elle est soumise
    'classes' => ['table' => 'classes', 'nom' => 'libelle', 'cle' => 'cycle_id'],

    // 'cle' : colonne de frais qui pointe vers cette valeur (cycle_id si les frais
    // sont par cycle ; mettre 'classe_id' ici ET 'id' dans classes.cle s'ils sont par classe)
    'frais' => ['table' => 'frais', 'libelle' => 'libelle', 'annee_id' => 'annee_scolaire_id', 'cle' => 'cycle_id'],

    'tranches' => ['table' => 'tranches', 'frais_id' => 'frais_id', 'montant' => 'montant', 'echeance' => 'date_limite'],

    'annees' => ['table' => 'annees_scolaires', 'courante' => 'est_courante'],
];