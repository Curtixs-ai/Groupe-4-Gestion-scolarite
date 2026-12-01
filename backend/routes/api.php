<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RemboursementController;
use App\Http\Controllers\PaiementController;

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

require __DIR__.'/partie7.php';
