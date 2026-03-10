<?php

namespace App\Jobs;

use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class ExportTasksReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public readonly int $userId,
        public readonly string $format = 'csv'
    ) {}

    public function handle(): void
    {
        $tasks = Task::with(['assignedUser', 'creator'])
            ->orderBy('created_at', 'desc')
            ->get();

        if ($this->format === 'csv') {
            $this->exportCsv($tasks);
        }
    }

    private function exportCsv($tasks): void
    {
        $headers = ['ID', 'Title', 'Status', 'Priority', 'Assigned To', 'Created By', 'Due Date', 'Created At'];
        $rows = [];

        foreach ($tasks as $task) {
            $rows[] = [
                $task->id,
                $task->title,
                $task->status->label(),
                $task->priority->label(),
                $task->assignedUser?->name ?? 'Unassigned',
                $task->creator->name,
                $task->due_date?->toDateString() ?? 'N/A',
                $task->created_at->toDateTimeString(),
            ];
        }

        $csv = implode(',', $headers)."\n";
        foreach ($rows as $row) {
            $csv .= implode(',', array_map(fn ($v) => '"'.str_replace('"', '""', $v).'"', $row))."\n";
        }

        $fileName = "exports/tasks_report_{$this->userId}_".now()->format('Y_m_d_His').'.csv';
        Storage::disk('local')->put($fileName, $csv);
    }

    public function tags(): array
    {
        return ['export', 'user:'.$this->userId];
    }
}
