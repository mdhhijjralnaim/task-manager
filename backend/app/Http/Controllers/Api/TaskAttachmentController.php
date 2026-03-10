<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskAttachmentRequest;
use App\Http\Resources\TaskAttachmentResource;
use App\Jobs\ProcessFileAttachment;
use App\Models\Task;
use App\Models\TaskAttachment;
use App\Services\FileUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TaskAttachmentController extends Controller
{
    public function __construct(
        private readonly FileUploadService $fileUploadService
    ) {}

    /**
     * POST /api/tasks/{task}/attachments
     * Upload a file attachment to a task.
     */
    public function store(StoreTaskAttachmentRequest $request, Task $task): JsonResponse
    {
        $fileData = $this->fileUploadService->store(
            $request->file('file'),
            $task->id
        );

        $attachment = $task->attachments()->create([
            ...$fileData,
            'uploaded_by' => $request->user()->id,
            'uploaded_at' => now(),
        ]);

        // Dispatch background processing (virus scan + thumbnail refinement)
        ProcessFileAttachment::dispatch($attachment);

        $attachment->load('uploader');

        return response()->json([
            'message' => 'File uploaded successfully.',
            'attachment' => new TaskAttachmentResource($attachment),
        ], 201);
    }

    /**
     * GET /api/attachments/{attachment}/download
     * Download a file attachment.
     */
    public function download(TaskAttachment $attachment): StreamedResponse
    {
        if (! Storage::disk('local')->exists($attachment->file_path)) {
            abort(404, 'File not found.');
        }

        return Storage::disk('local')->download(
            $attachment->file_path,
            $attachment->file_name
        );
    }

    /**
     * GET /api/attachments/{attachment}/preview
     * Preview a file attachment inline.
     */
    public function preview(TaskAttachment $attachment)
    {
        if (! Storage::disk('local')->exists($attachment->file_path)) {
            abort(404, 'File not found.');
        }

        return response()->file(
            Storage::disk('local')->path($attachment->file_path)
        );
    }

    /**
     * DELETE /api/attachments/{attachment}
     * Delete a file attachment.
     */
    public function destroy(TaskAttachment $attachment): JsonResponse
    {
        $attachment->delete(); // Model boot event handles physical file deletion

        return response()->json([
            'message' => 'Attachment deleted successfully.',
        ]);
    }
}
