<?php

use App\Http\Controllers\FraisController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\RemboursementController;
use App\Http\Controllers\SoldeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PersonnelController;
use App\Http\Controllers\StatistiquesAdminController;
use App\Http\Controllers\Api\PersonnelAuthController;
use App\Http\Controllers\ClasseController; 

Route::post('/personnel/login', [PersonnelController::class, 'login']);
// Route de la branche d'Igor (même rôle, gardée pour compatibilité)
Route::post('/login-personnel', [PersonnelAuthController::class, 'login']);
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
    Route::post('/personnel/logout', [PersonnelController::class, 'logout']);
    Route::get('/frais/articles/suivi', [FraisController::class, 'suiviArticles']);
    Route::get('/statistiques', [StatistiquesAdminController::class, 'index']);
    Route::get('/classes/effectifs', [ClasseController::class, 'effectifs']);

    // Partie 3 : frais
    Route::get('/frais', [FraisController::class, 'index']);
    Route::post('/frais', [FraisController::class, 'store']);
    Route::put('/frais/tarifs', [FraisController::class, 'enregistrerTarifs']);
    Route::post('/frais/{frais}/tranches', [FraisController::class, 'storeTranche']);
    Route::get('/inscriptions/{inscription}/solde', [SoldeController::class, 'show']);
    Route::get('/frais/articles', [FraisController::class, 'articles']);
    Route::post('/frais/articles', [FraisController::class, 'storeArticle']);
    Route::put('/frais/articles/{frais}', [FraisController::class, 'updateArticle']);
    Route::delete('/frais/articles/{frais}', [FraisController::class, 'destroyArticle']);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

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
require __DIR__.'/partie_comptable.php';