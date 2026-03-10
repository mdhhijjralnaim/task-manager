<?php

namespace App\Http\Controllers\Api;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Events\TaskUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Jobs\BulkUpdateTaskStatus;
use App\Jobs\ExportTasksReport;
use App\Jobs\SendTaskAssignedNotification;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskController extends Controller
{
    /**
     * GET /api/tasks
     * List tasks with pagination, filtering, sorting, and search.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Task::with(['assignedUser', 'creator'])
            ->withCount(['attachments', 'comments']);

        // Filter by status
        if ($request->filled('status')) {
            $status = TaskStatus::tryFrom($request->status);
            if ($status) {
                $query->status($status);
            }
        }

        // Filter by priority
        if ($request->filled('priority')) {
            $priority = TaskPriority::tryFrom($request->priority);
            if ($priority) {
                $query->priority($priority);
            }
        }

        // Filter by assigned user
        if ($request->filled('assigned_user_id')) {
            $query->assignedTo((int) $request->assigned_user_id);
        }

        // Search by title/description
        if ($request->filled('search')) {
            $query->search($request->search);
        }

        // Filter overdue tasks
        if ($request->boolean('overdue')) {
            $query->overdue();
        }

        // Sorting
        $sortField = $request->input('sort_by', 'created_at');
        $sortDirection = $request->input('sort_direction', 'desc');

        $allowedSorts = ['title', 'status', 'priority', 'due_date', 'created_at', 'updated_at'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortDirection === 'asc' ? 'asc' : 'desc');
        }

        $perPage = min((int) $request->input('per_page', 15), 50);

        return TaskResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/tasks
     * Create a new task.
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create([
            ...$request->validated(),
            'created_by' => $request->user()->id,
        ]);

        $task->load(['assignedUser', 'creator']);

        // Dispatch assignment notification if a user is assigned
        if ($task->assignedUser) {
            SendTaskAssignedNotification::dispatch($task, $task->assignedUser);
        }

        // Broadcast real-time event
        broadcast(new TaskUpdated($task, 'created'))->toOthers();

        return response()->json([
            'message' => 'Task created successfully.',
            'task' => new TaskResource($task),
        ], 201);
    }

    /**
     * GET /api/tasks/{task}
     * Get a specific task with all relationships.
     */
    public function show(Task $task): JsonResponse
    {
        $task->load([
            'assignedUser',
            'creator',
            'attachments.uploader',
            'comments.user',
        ]);
        $task->loadCount(['attachments', 'comments']);

        return response()->json([
            'task' => new TaskResource($task),
        ]);
    }

    /**
     * PUT /api/tasks/{task}
     * Update a task.
     */
    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $previousAssignedUserId = $task->assigned_user_id;

        $task->update($request->validated());
        $task->load(['assignedUser', 'creator']);

        // Send notification if the assigned user changed
        if (
            $task->assigned_user_id
            && $task->assigned_user_id !== $previousAssignedUserId
        ) {
            SendTaskAssignedNotification::dispatch($task, $task->assignedUser);
        }

        // Broadcast real-time event
        broadcast(new TaskUpdated($task, 'updated'))->toOthers();

        return response()->json([
            'message' => 'Task updated successfully.',
            'task' => new TaskResource($task),
        ]);
    }

    /**
     * DELETE /api/tasks/{task}
     * Delete a task.
     */
    public function destroy(Task $task): JsonResponse
    {
        $taskId = $task->id;
        $task->delete();

        broadcast(new TaskUpdated($task, 'deleted'))->toOthers();

        return response()->json([
            'message' => 'Task deleted successfully.',
            'task_id' => $taskId,
        ]);
    }

    /**
     * POST /api/tasks/bulk-update-status
     * Bulk update status for multiple tasks (via queue).
     */
    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $request->validate([
            'task_ids' => ['required', 'array', 'min:1'],
            'task_ids.*' => ['integer', 'exists:tasks,id'],
            'status' => ['required', 'string'],
        ]);

        $status = TaskStatus::from($request->status);
        BulkUpdateTaskStatus::dispatch($request->task_ids, $status);

        return response()->json([
            'message' => 'Bulk status update has been queued.',
        ]);
    }

    /**
     * POST /api/tasks/export
     * Export tasks report (via queue).
     */
    public function export(Request $request): JsonResponse
    {
        $request->validate([
            'format' => ['sometimes', 'in:csv,pdf'],
        ]);

        ExportTasksReport::dispatch(
            $request->user()->id,
            $request->input('format', 'csv')
        );

        return response()->json([
            'message' => 'Export has been queued. You will be notified when it is ready.',
        ]);
    }
}
