<?php

namespace Database\Seeders;

use App\Models\Task;
use App\Models\TaskComment;
use App\Models\User;
use Illuminate\Database\Seeder;

class TaskCommentSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();
        $tasks = Task::all();

        $comments = [
            ['task_index' => 0, 'user_index' => 1, 'comment' => 'I started working on the wireframes. Will share the first draft by tomorrow.'],
            ['task_index' => 0, 'user_index' => 2, 'comment' => 'Great! Please make sure to include mobile-responsive breakpoints in the design.'],
            ['task_index' => 1, 'user_index' => 3, 'comment' => 'Found the issue — the password reset token is expiring too quickly. Fixing now.'],
            ['task_index' => 1, 'user_index' => 0, 'comment' => 'This is critical. Please prioritize and update the team once resolved.'],
            ['task_index' => 3, 'user_index' => 2, 'comment' => 'Added composite indexes on the most queried columns. Seeing 60% improvement so far.'],
            ['task_index' => 3, 'user_index' => 0, 'comment' => 'Excellent progress! Can you document the changes for the team?'],
            ['task_index' => 4, 'user_index' => 3, 'comment' => 'Pipeline is up and running. All tests pass on staging. Ready for code review.'],
            ['task_index' => 7, 'user_index' => 2, 'comment' => 'Dark mode for the sidebar and navbar is done. Working on the data tables next.'],
            ['task_index' => 7, 'user_index' => 1, 'comment' => 'Looking good! Make sure the text contrast meets WCAG AA standards.'],
            ['task_index' => 8, 'user_index' => 4, 'comment' => 'Current Lighthouse score is 72. Main bottleneck is unoptimized images.'],
            ['task_index' => 11, 'user_index' => 4, 'comment' => 'Tests for login and registration are done. Working on password reset flow now.'],
            ['task_index' => 12, 'user_index' => 0, 'comment' => 'Release notes are drafted. QA team is running final regression tests.'],
        ];

        foreach ($comments as $commentData) {
            TaskComment::create([
                'task_id' => $tasks[$commentData['task_index']]->id,
                'user_id' => $users[$commentData['user_index']]->id,
                'comment' => $commentData['comment'],
            ]);
        }
    }
}
