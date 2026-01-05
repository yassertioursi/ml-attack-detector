<?php

use App\Http\Controllers\LogController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group.
|
*/

// Log ingestion endpoint - main integration point for external apps
Route::post('/logs', [LogController::class, 'store']);

// Log retrieval endpoints
Route::get('/logs', [LogController::class, 'index']);
Route::get('/logs/stats', [LogController::class, 'stats']);
