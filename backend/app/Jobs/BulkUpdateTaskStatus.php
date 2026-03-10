<?php

namespace App\Jobs;

use App\Enums\TaskStatus;
use App\Events\TaskUpdated;
use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class BulkUpdateTaskStatus implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    /**
     * @param  array<int>  $taskIds
     */
    public function __construct(
        public readonly array $taskIds,
        public readonly TaskStatus $status
    ) {}

    public function handle(): void
    {
        $tasks = Task::whereIn('id', $this->taskIds)->get();

        foreach ($tasks as $task) {
            $task->update(['status' => $this->status]);
            broadcast(new TaskUpdated($task, 'status_changed'))->toOthers();
        }
    }

    public function tags(): array
    {
        return ['bulk-update', 'tasks:'.implode(',', $this->taskIds)];
    }
}
