<?php

use App\Http\Controllers\FraisController;
use Illuminate\Support\Facades\Route;

Route::get('/frais', [FraisController::class, 'index']);
Route::post('/frais', [FraisController::class, 'store']);
