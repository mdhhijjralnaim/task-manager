<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Intervention\Image\Laravel\Facades\Image;

class ThumbnailService
{
    public const THUMBNAIL_WIDTH = 200;

    public const THUMBNAIL_HEIGHT = 200;

    public const THUMBNAIL_DIRECTORY = 'thumbnails';

    /**
     * Generate a thumbnail for an image and return the storage path.
     */
    public function generate(string $absolutePath, string $fileName): ?string
    {
        try {
            $thumbnailName = 'thumb_'.$fileName;
            $thumbnailDirectory = self::THUMBNAIL_DIRECTORY;

            // Ensure the thumbnail directory exists
            Storage::disk('public')->makeDirectory($thumbnailDirectory);

            $thumbnailPath = $thumbnailDirectory.'/'.$thumbnailName;
            $absoluteThumbnailPath = Storage::disk('public')->path($thumbnailPath);

            // Generate thumbnail using Intervention Image
            Image::read($absolutePath)
                ->coverDown(self::THUMBNAIL_WIDTH, self::THUMBNAIL_HEIGHT)
                ->save($absoluteThumbnailPath);

            return $thumbnailPath;
        } catch (\Exception $e) {
            report($e);

            return null;
        }
    }
}
