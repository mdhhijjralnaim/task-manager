<?php

namespace App\Jobs;

use App\Models\TaskAttachment;
use App\Services\FileUploadService;
use App\Services\ThumbnailService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProcessFileAttachment implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public int $backoff = 30;

    public function __construct(
        public readonly TaskAttachment $attachment
    ) {}

    public function handle(ThumbnailService $thumbnailService, FileUploadService $uploadService): void
    {
        Log::info("Processing attachment: {$this->attachment->file_name}");

        // Step 1: Virus scan simulation
        $isSafe = $uploadService->scanForVirus($this->attachment->file_path);

        if (! $isSafe) {
            Log::warning("Attachment {$this->attachment->id} failed virus scan, deleting.");
            $this->attachment->delete();

            return;
        }

        // Step 2: Generate thumbnail if image and not already generated
        if ($this->attachment->isImage() && ! $this->attachment->thumbnail_path) {
            $absolutePath = Storage::disk('local')->path($this->attachment->file_path);

            $thumbnailPath = $thumbnailService->generate(
                $absolutePath,
                basename($this->attachment->file_path)
            );

            if ($thumbnailPath) {
                $this->attachment->update(['thumbnail_path' => $thumbnailPath]);
            }
        }

        Log::info("Attachment {$this->attachment->id} processed successfully.");
    }

    public function tags(): array
    {
        return ['file-processing', 'attachment:'.$this->attachment->id];
    }
}
