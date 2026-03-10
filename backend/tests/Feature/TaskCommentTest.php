<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskCommentTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Task $task;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->task = Task::factory()->create(['created_by' => $this->user->id]);
    }

    public function test_can_create_comment(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson("/api/tasks/{$this->task->id}/comments", [
                'comment' => 'This is a test comment.',
            ]);

        $response->assertCreated()
            ->assertJsonPath('comment.comment', 'This is a test comment.');

        $this->assertDatabaseHas('task_comments', [
            'task_id' => $this->task->id,
            'user_id' => $this->user->id,
            'comment' => 'This is a test comment.',
        ]);
    }

    public function test_cannot_create_empty_comment(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson("/api/tasks/{$this->task->id}/comments", [
                'comment' => '',
            ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors('comment');
    }

    public function test_can_list_comments(): void
    {
        $this->task->comments()->createMany([
            ['user_id' => $this->user->id, 'comment' => 'Comment 1'],
            ['user_id' => $this->user->id, 'comment' => 'Comment 2'],
            ['user_id' => $this->user->id, 'comment' => 'Comment 3'],
        ]);

        $response = $this->actingAs($this->user)
            ->getJson("/api/tasks/{$this->task->id}/comments");

        $response->assertOk()
            ->assertJsonCount(3, 'data');
    }
}
