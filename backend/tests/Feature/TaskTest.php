<?php

namespace Tests\Feature;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'admin']);
    }

    public function test_can_list_tasks_with_pagination(): void
    {
        Task::factory(20)->create(['created_by' => $this->user->id]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/tasks?per_page=10');

        $response->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonStructure([
                'data' => [['id', 'title', 'status', 'priority']],
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);
    }

    public function test_can_filter_tasks_by_status(): void
    {
        Task::factory(3)->create([
            'created_by' => $this->user->id,
            'status' => TaskStatus::PENDING,
        ]);
        Task::factory(2)->create([
            'created_by' => $this->user->id,
            'status' => TaskStatus::COMPLETED,
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/tasks?status=pending');

        $response->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_can_filter_tasks_by_priority(): void
    {
        Task::factory(2)->create([
            'created_by' => $this->user->id,
            'priority' => TaskPriority::URGENT,
        ]);
        Task::factory(3)->create([
            'created_by' => $this->user->id,
            'priority' => TaskPriority::LOW,
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/tasks?priority=urgent');

        $response->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_can_search_tasks(): void
    {
        Task::factory()->create([
            'created_by' => $this->user->id,
            'title' => 'Fix critical bug',
        ]);
        Task::factory()->create([
            'created_by' => $this->user->id,
            'title' => 'Design landing page',
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/tasks?search=critical');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Fix critical bug');
    }

    public function test_can_create_task(): void
    {
        $assignee = User::factory()->create();

        $response = $this->actingAs($this->user)
            ->postJson('/api/tasks', [
                'title' => 'New Task',
                'description' => 'Task description here.',
                'priority' => 'high',
                'assigned_user_id' => $assignee->id,
                'due_date' => now()->addDays(7)->toDateString(),
            ]);

        $response->assertCreated()
            ->assertJsonPath('task.title', 'New Task')
            ->assertJsonPath('task.priority', 'high');

        $this->assertDatabaseHas('tasks', [
            'title' => 'New Task',
            'created_by' => $this->user->id,
        ]);
    }

    public function test_cannot_create_task_without_title(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/tasks', [
                'description' => 'Missing title.',
            ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }

    public function test_can_show_task(): void
    {
        $task = Task::factory()->create(['created_by' => $this->user->id]);

        $response = $this->actingAs($this->user)
            ->getJson("/api/tasks/{$task->id}");

        $response->assertOk()
            ->assertJsonPath('task.id', $task->id);
    }

    public function test_can_update_task(): void
    {
        $task = Task::factory()->create([
            'created_by' => $this->user->id,
            'title' => 'Original Title',
        ]);

        $response = $this->actingAs($this->user)
            ->putJson("/api/tasks/{$task->id}", [
                'title' => 'Updated Title',
                'status' => 'in_progress',
            ]);

        $response->assertOk()
            ->assertJsonPath('task.title', 'Updated Title')
            ->assertJsonPath('task.status', 'in_progress');
    }

    public function test_can_delete_task(): void
    {
        $task = Task::factory()->create(['created_by' => $this->user->id]);

        $response = $this->actingAs($this->user)
            ->deleteJson("/api/tasks/{$task->id}");

        $response->assertOk();
        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }

    public function test_can_sort_tasks(): void
    {
        Task::factory()->create([
            'created_by' => $this->user->id,
            'title' => 'AAA Task',
        ]);
        Task::factory()->create([
            'created_by' => $this->user->id,
            'title' => 'ZZZ Task',
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/tasks?sort_by=title&sort_direction=asc');

        $response->assertOk();
        $data = $response->json('data');
        $this->assertEquals('AAA Task', $data[0]['title']);
        $this->assertEquals('ZZZ Task', $data[1]['title']);
    }
}
