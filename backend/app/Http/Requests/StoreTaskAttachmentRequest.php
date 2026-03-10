<?php

namespace App\Http\Requests;

use App\Services\FileUploadService;
use Illuminate\Foundation\Http\FormRequest;

class StoreTaskAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $allowed = implode(',', (new FileUploadService(new \App\Services\ThumbnailService))->getAllowedMimeTypes());

        return [
            'file' => [
                'required',
                'file',
                'max:'.(FileUploadService::MAX_FILE_SIZE / 1024),
                'mimetypes:'.$allowed,
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Please select a file to upload.',
            'file.max' => 'File size must not exceed 50MB.',
            'file.mimetypes' => 'File type is not supported. Allowed: images, PDFs, documents, videos.',
        ];
    }
}
