<?php

use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\RappelController;
use Illuminate\Support\Facades\Route;

// Partie 7 : notifications du parent et règles de rappel du comptable.
// Ce fichier est inclus depuis routes/api.php : les URL commencent donc par /api.

Route::middleware('auth:sanctum')->group(function () {
    // Parent
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/non-lues', [NotificationController::class, 'compteurNonLues']);
    Route::post('/notifications/lues', [NotificationController::class, 'toutMarquerLues']);
    Route::post('/notifications/{id}/lue', [NotificationController::class, 'marquerLue'])->whereNumber('id');

    // Comptable
    Route::get('/rappels', [RappelController::class, 'index']);
    Route::post('/rappels', [RappelController::class, 'store']);
    Route::post('/rappels/envoyer', [RappelController::class, 'envoyerMaintenant']);
    Route::put('/rappels/{id}', [RappelController::class, 'update'])->whereNumber('id');
    Route::delete('/rappels/{id}', [RappelController::class, 'destroy'])->whereNumber('id');
});
