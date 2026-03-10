<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskAttachmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'file_name' => $this->file_name,
            'file_size' => $this->file_size,
            'file_size_formatted' => $this->getFormattedSize(),
            'mime_type' => $this->mime_type,
            'is_image' => $this->isImage(),
            'is_video' => $this->isVideo(),
            'is_document' => $this->isDocument(),
            'thumbnail_url' => $this->getThumbnailUrl(),
            'download_url' => $this->getDownloadUrl(),
            'uploader' => new UserResource($this->whenLoaded('uploader')),
            'uploaded_at' => $this->uploaded_at->toISOString(),
        ];
    }
}
