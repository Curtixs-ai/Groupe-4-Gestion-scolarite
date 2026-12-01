<?php

use App\Http\Controllers\Api\NotificationController;
use Illuminate\Support\Facades\Route;

// Partie 7 : notifications du parent.
// Ce fichier est inclus depuis routes/api.php : les URL commencent donc par /api.

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/non-lues', [NotificationController::class, 'compteurNonLues']);
    Route::post('/notifications/lues', [NotificationController::class, 'toutMarquerLues']);
    Route::post('/notifications/{id}/lue', [NotificationController::class, 'marquerLue'])->whereNumber('id');
});
