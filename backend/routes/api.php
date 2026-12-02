<?php

use App\Http\Controllers\FraisController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\RemboursementController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/remboursements', [RemboursementController::class, 'index']);
    Route::post('/remboursements', [RemboursementController::class, 'store']);
    Route::post('/remboursements/{id}/valider', [RemboursementController::class, 'valider']);
    Route::post('/remboursements/{id}/refuser', [RemboursementController::class, 'refuser']);
    Route::get('/paiements', [PaiementController::class, 'index']);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Partie 3 : frais
Route::get('/frais', [FraisController::class, 'index']);
Route::post('/frais', [FraisController::class, 'store']);
Route::post('/frais/{frais}/tranches', [FraisController::class, 'storeTranche']);

require __DIR__.'/partie7.php';
