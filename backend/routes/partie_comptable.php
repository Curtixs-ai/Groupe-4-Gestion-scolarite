<?php

use App\Http\Controllers\Api\ComptableDashboardController;
use Illuminate\Support\Facades\Route;

// GET /api/comptable/dashboard (le préfixe /api est ajouté par routes/api.php)
Route::middleware('auth:sanctum')
    ->get('/comptable/dashboard', [ComptableDashboardController::class, 'index']);
