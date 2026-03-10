<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TaskAttachmentController;
use App\Http\Controllers\Api\TaskCommentController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Task Management Platform REST API
|
*/

// ── Authentication ─────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// ── Protected Routes ───────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Tasks CRUD
    Route::apiResource('tasks', TaskController::class)->except(['destroy']);
    Route::delete('tasks/{task}', [TaskController::class, 'destroy'])
        ->middleware('role:admin,manager');

    // Task bulk operations (admin/manager only)
    Route::post('tasks/bulk-update-status', [TaskController::class, 'bulkUpdateStatus'])
        ->middleware('role:admin,manager');
    Route::post('tasks/export', [TaskController::class, 'export']);

    // Task Attachments
    Route::post('tasks/{task}/attachments', [TaskAttachmentController::class, 'store']);
    Route::get('attachments/{attachment}/download', [TaskAttachmentController::class, 'download'])
        ->name('api.attachments.download');
    Route::get('attachments/{attachment}/preview', [TaskAttachmentController::class, 'preview'])
        ->name('api.attachments.preview');
    Route::delete('attachments/{attachment}', [TaskAttachmentController::class, 'destroy']);

    // Task Comments
    Route::get('tasks/{task}/comments', [TaskCommentController::class, 'index']);
    Route::post('tasks/{task}/comments', [TaskCommentController::class, 'store']);

    // Users list (for task assignment dropdown)
    Route::get('users', function () {
        return UserResource::collection(User::orderBy('name')->get());
    });

    // User management
    Route::post('users', [\App\Http\Controllers\Api\UserController::class, 'store'])
        ->middleware('role:admin');
    Route::put('users/{user}/role', [\App\Http\Controllers\Api\UserController::class, 'updateRole'])
        ->middleware('role:admin');
    Route::delete('users/{user}', [\App\Http\Controllers\Api\UserController::class, 'destroy'])
        ->middleware('role:admin');
});
