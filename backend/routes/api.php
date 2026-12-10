<?php

use App\Http\Controllers\FraisController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\RemboursementController;
use App\Http\Controllers\SoldeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/remboursements', [RemboursementController::class, 'index']);
    Route::post('/remboursements', [RemboursementController::class, 'store']);
    Route::post('/remboursements/{id}/valider', [RemboursementController::class, 'valider']);
    Route::post('/remboursements/{id}/refuser', [RemboursementController::class, 'refuser']);
    Route::get('/paiements', [PaiementController::class, 'index']);
    Route::get('/paiements/a-payer', [PaiementController::class, 'aPayer']);
    Route::post('/paiements', [PaiementController::class, 'store']);
    Route::get('/paiements/{id}', [PaiementController::class, 'show'])->whereNumber('id');
    Route::post('/paiements/{id}/confirmer', [PaiementController::class, 'confirmer'])->whereNumber('id');
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Partie 3 : frais
Route::get('/frais', [FraisController::class, 'index']);
Route::post('/frais', [FraisController::class, 'store']);
Route::put('/frais/tarifs', [FraisController::class, 'enregistrerTarifs']);
Route::post('/frais/{frais}/tranches', [FraisController::class, 'storeTranche']);
Route::get('/inscriptions/{inscription}/solde', [SoldeController::class, 'show']);

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Les routes de la partie 2 sont déclarées dans un fichier séparé afin de
| faciliter leur intégration avec les routes des autres membres de l'équipe.
|
*/

require __DIR__.'/partie2.php';
require __DIR__.'/partie7.php';

Route::get('/frais/articles', [FraisController::class, 'articles']);
Route::post('/frais/articles', [FraisController::class, 'ajouterArticle']);
Route::put('/frais/articles/{id}', [FraisController::class, 'modifierArticle']);
Route::delete('/frais/articles/{id}', [FraisController::class, 'supprimerArticle']);