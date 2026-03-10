<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\TaskAttachment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TaskAttachmentTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Task $task;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->task = Task::factory()->create(['created_by' => $this->user->id]);

        Storage::fake('local');
        Storage::fake('public');
    }

    public function test_can_upload_file_attachment(): void
    {
        $file = UploadedFile::fake()->image('screenshot.jpg', 800, 600);

        $response = $this->actingAs($this->user)
            ->postJson("/api/tasks/{$this->task->id}/attachments", [
                'file' => $file,
            ]);

        $response->assertCreated()
            ->assertJsonStructure([
                'message',
                'attachment' => ['id', 'file_name', 'file_size', 'mime_type'],
            ]);

        $this->assertDatabaseHas('task_attachments', [
            'task_id' => $this->task->id,
            'file_name' => 'screenshot.jpg',
        ]);
    }

    public function test_can_upload_pdf_attachment(): void
    {
        $file = UploadedFile::fake()->create('document.pdf', 1024, 'application/pdf');

        $response = $this->actingAs($this->user)
            ->postJson("/api/tasks/{$this->task->id}/attachments", [
                'file' => $file,
            ]);

        $response->assertCreated();
    }

    public function test_cannot_upload_disallowed_file_type(): void
    {
        $file = UploadedFile::fake()->create('malware.exe', 1024, 'application/x-msdownload');

        $response = $this->actingAs($this->user)
            ->postJson("/api/tasks/{$this->task->id}/attachments", [
                'file' => $file,
            ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors('file');
    }

    public function test_can_delete_attachment(): void
    {
        $attachment = TaskAttachment::create([
            'task_id' => $this->task->id,
            'file_name' => 'test.jpg',
            'file_path' => 'attachments/test.jpg',
            'file_size' => 1024,
            'mime_type' => 'image/jpeg',
            'uploaded_by' => $this->user->id,
            'uploaded_at' => now(),
        ]);

        $response = $this->actingAs($this->user)
            ->deleteJson("/api/attachments/{$attachment->id}");

        $response->assertOk();
        $this->assertDatabaseMissing('task_attachments', ['id' => $attachment->id]);
    }
}
