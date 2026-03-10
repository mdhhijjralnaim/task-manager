<?php

namespace App\Http\Controllers\Api;

use App\Events\TaskCommentCreated;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskCommentRequest;
use App\Http\Resources\TaskCommentResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskCommentController extends Controller
{
    /**
     * GET /api/tasks/{task}/comments
     * List comments for a task.
     */
    public function index(Task $task): AnonymousResourceCollection
    {
        $comments = $task->comments()
            ->with('user')
            ->orderBy('created_at', 'asc')
            ->paginate(20);

        return TaskCommentResource::collection($comments);
    }

    /**
     * POST /api/tasks/{task}/comments
     * Add a comment to a task.
     */
    public function store(StoreTaskCommentRequest $request, Task $task): JsonResponse
    {
        $comment = $task->comments()->create([
            'user_id' => $request->user()->id,
            'comment' => $request->comment,
        ]);

        $comment->load('user');

        // Broadcast real-time event
        broadcast(new TaskCommentCreated($comment))->toOthers();

        return response()->json([
            'message' => 'Comment added successfully.',
            'comment' => new TaskCommentResource($comment),
        ], 201);
    }
}
