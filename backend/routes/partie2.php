<?php

use App\Http\Controllers\Api\ParentController;
use Illuminate\Support\Facades\Route;

// Authentification parent par téléphone et code de confirmation.
Route::post('/register', [ParentController::class, 'register']);
Route::post('/verify-phone', [ParentController::class, 'verifyPhone']);
Route::post('/login/code', [ParentController::class, 'sendLoginCode']);
Route::post('/login', [ParentController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [ParentController::class, 'logout']);
    Route::get('/classes', [ParentController::class, 'classes']);
    Route::get('/enfants', [ParentController::class, 'index']);
    Route::post('/enfants', [ParentController::class, 'store']);
    Route::get('/enfants/{id}', [ParentController::class, 'show'])->whereNumber('id');
    Route::post('/enfants/{id}/reinscription', [ParentController::class, 'reinscrire'])->whereNumber('id');
});
