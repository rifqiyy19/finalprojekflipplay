<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\CollectionController;
use App\Http\Controllers\Api\MetadataController;

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
});

// ==========================================
// DEFAULT LARAVEL USER ROUTE
// ==========================================

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// ==========================================
// PUBLIC MEDIA CATALOG
// ==========================================

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{id}', [MediaController::class, 'show']);

// ==========================================
// CREATOR ONLY ROUTES
// ==========================================

Route::middleware(['auth:api', 'role:creator'])->group(function () {

    // Metadata search from Tenrai
    Route::get('/metadata/search', [MetadataController::class, 'search']);
    Route::get('/metadata/{type}/{id}', [MetadataController::class, 'show']);

    // Media CRUD
    Route::post('/media', [MediaController::class, 'store']);
    Route::put('/media/{id}', [MediaController::class, 'update']);
    Route::patch('/media/{id}', [MediaController::class, 'update']);
    Route::delete('/media/{id}', [MediaController::class, 'destroy']);
});

// ==========================================
// USER COLLECTION ROUTES
// ==========================================

Route::middleware(['auth:api', 'role:user'])->group(function () {
    Route::get('/users/{userId}/collection', [CollectionController::class, 'index']);
    Route::post('/users/{userId}/collection/{mediaId}', [CollectionController::class, 'attach']);
    Route::delete('/users/{userId}/collection/{mediaId}', [CollectionController::class, 'detach']);
});