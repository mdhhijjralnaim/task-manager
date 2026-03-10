<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileUploadService
{
    /**
     * Allowed MIME types grouped by category.
     */
    public const ALLOWED_TYPES = [
        'image' => ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        'document' => [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
            'text/csv',
        ],
        'video' => ['video/mp4', 'video/webm', 'video/quicktime'],
    ];

    /**
     * Max file size in bytes (50MB).
     */
    public const MAX_FILE_SIZE = 50 * 1024 * 1024;

    public function __construct(
        private readonly ThumbnailService $thumbnailService
    ) {}

    /**
     * Store an uploaded file securely and return file metadata.
     *
     * @return array{file_name: string, file_path: string, file_size: int, mime_type: string,329thumbnail_path: string|null}
     */
    public function store(UploadedFile $file, int $taskId): array
    {
        $originalName = $file->getClientOriginalName();
        $safeName = Str::slug(pathinfo($originalName, PATHINFO_FILENAME))
            .'_'.Str::random(8)
            .'.'.strtolower($file->getClientOriginalExtension());

        $directory = "attachments/task_{$taskId}";
        $filePath = $file->storeAs($directory, $safeName, 'local');

        $thumbnailPath = null;
        if ($this->isImage($file->getMimeType())) {
            $thumbnailPath = $this->thumbnailService->generate(
                Storage::disk('local')->path($filePath),
                $safeName
            );
        }

        return [
            'file_name' => $originalName,
            'file_path' => $filePath,
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'thumbnail_path' => $thumbnailPath,
        ];
    }

    /**
     * Delete a file and its thumbnail from storage.
     */
    public function delete(string $filePath, ?string $thumbnailPath = null): void
    {
        Storage::disk('local')->delete($filePath);

        if ($thumbnailPath) {
            Storage::disk('public')->delete($thumbnailPath);
        }
    }

    /**
     * Get all allowed MIME types as a flat array.
     */
    public function getAllowedMimeTypes(): array
    {
        return array_merge(...array_values(self::ALLOWED_TYPES));
    }

    /**
     * Get allowed extensions string for validation rules.
     */
    public function getValidationRules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'max:'.(self::MAX_FILE_SIZE / 1024), // KB for Laravel validation
                'mimetypes:'.implode(',', $this->getAllowedMimeTypes()),
            ],
        ];
    }

    /**
     * Simulate virus scanning (as per assessment bonus requirement).
     */
    public function scanForVirus(string $filePath): bool
    {
        // Simulation: check file size and extension patterns
        // In production, integrate with ClamAV or similar
        $size = Storage::disk('local')->size($filePath);

        // Reject suspiciously large files or files with double extensions
        $fileName = basename($filePath);
        if (preg_match('/\.(exe|bat|cmd|sh|php|js)\./i', $fileName)) {
            return false; // Suspicious double extension
        }

        return $size < self::MAX_FILE_SIZE;
    }

    private function isImage(string $mimeType): bool
    {
        return in_array($mimeType, self::ALLOWED_TYPES['image']);
    }
}
