<?php

namespace Database\Seeders;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();
        $admin = $users->where('role', 'admin')->first();
        $managers = $users->where('role', 'manager');
        $members = $users->where('role', 'member');

        $tasks = [
            [
                'title' => 'Design new landing page',
                'description' => 'Create a modern, responsive landing page design with hero section, features overview, and CTA buttons.',
                'status' => TaskStatus::IN_PROGRESS,
                'priority' => TaskPriority::HIGH,
                'assigned_user_id' => $members->first()->id,
                'created_by' => $managers->first()->id,
                'due_date' => now()->addDays(5),
            ],
            [
                'title' => 'Fix authentication bug',
                'description' => 'Users are unable to reset their passwords. Investigate and fix the password reset flow.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::URGENT,
                'assigned_user_id' => $members->skip(1)->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(1),
            ],
            [
                'title' => 'Write API documentation',
                'description' => 'Document all REST API endpoints including request/response examples and authentication requirements.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::MEDIUM,
                'assigned_user_id' => $members->last()->id,
                'created_by' => $managers->first()->id,
                'due_date' => now()->addDays(7),
            ],
            [
                'title' => 'Optimize database queries',
                'description' => 'Analyze slow queries in the dashboard module and add proper indexes. Target: reduce load time to under 200ms.',
                'status' => TaskStatus::IN_PROGRESS,
                'priority' => TaskPriority::HIGH,
                'assigned_user_id' => $members->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(3),
            ],
            [
                'title' => 'Set up CI/CD pipeline',
                'description' => 'Configure GitHub Actions for automated testing and deployment to staging environment.',
                'status' => TaskStatus::COMPLETED,
                'priority' => TaskPriority::HIGH,
                'assigned_user_id' => $members->skip(1)->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->subDays(2),
            ],
            [
                'title' => 'Create user onboarding flow',
                'description' => 'Design and implement a step-by-step onboarding wizard for new users.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::MEDIUM,
                'assigned_user_id' => $managers->last()->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(10),
            ],
            [
                'title' => 'Update privacy policy',
                'description' => 'Review and update the privacy policy to comply with GDPR and local data protection regulations.',
                'status' => TaskStatus::COMPLETED,
                'priority' => TaskPriority::LOW,
                'assigned_user_id' => $managers->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->subDays(5),
            ],
            [
                'title' => 'Implement dark mode',
                'description' => 'Add dark mode toggle and implement dark theme across all UI components.',
                'status' => TaskStatus::IN_PROGRESS,
                'priority' => TaskPriority::MEDIUM,
                'assigned_user_id' => $members->first()->id,
                'created_by' => $managers->first()->id,
                'due_date' => now()->addDays(8),
            ],
            [
                'title' => 'Mobile app performance audit',
                'description' => 'Run Lighthouse audit on mobile views and fix performance bottlenecks. Target: 90+ score.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::HIGH,
                'assigned_user_id' => $members->last()->id,
                'created_by' => $managers->last()->id,
                'due_date' => now()->addDays(4),
            ],
            [
                'title' => 'Set up error monitoring',
                'description' => 'Integrate Sentry for error tracking and set up alerts for critical errors.',
                'status' => TaskStatus::CANCELLED,
                'priority' => TaskPriority::MEDIUM,
                'assigned_user_id' => null,
                'created_by' => $admin->id,
                'due_date' => null,
            ],
            [
                'title' => 'Refactor payment module',
                'description' => 'Extract payment logic into a dedicated service class and add support for multiple payment gateways.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::HIGH,
                'assigned_user_id' => $members->skip(1)->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(14),
            ],
            [
                'title' => 'Write unit tests for auth module',
                'description' => 'Achieve 80% code coverage for the authentication module including login, registration, and password reset.',
                'status' => TaskStatus::IN_PROGRESS,
                'priority' => TaskPriority::MEDIUM,
                'assigned_user_id' => $members->last()->id,
                'created_by' => $managers->first()->id,
                'due_date' => now()->addDays(6),
            ],
            [
                'title' => 'Deploy to production',
                'description' => 'Prepare release notes, run final QA, and deploy version 2.0 to production servers.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::URGENT,
                'assigned_user_id' => $admin->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(2),
            ],
            [
                'title' => 'Customer feedback survey',
                'description' => 'Create and distribute a customer satisfaction survey to gather feedback on recent feature updates.',
                'status' => TaskStatus::COMPLETED,
                'priority' => TaskPriority::LOW,
                'assigned_user_id' => $managers->last()->id,
                'created_by' => $managers->first()->id,
                'due_date' => now()->subDays(3),
            ],
            [
                'title' => 'Implement file versioning',
                'description' => 'Add version control for uploaded files so users can track and revert to previous versions.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::LOW,
                'assigned_user_id' => $members->first()->id,
                'created_by' => $managers->last()->id,
                'due_date' => now()->addDays(20),
            ],
            [
                'title' => 'Security penetration testing',
                'description' => 'Conduct a thorough security audit including SQL injection, XSS, and CSRF vulnerability assessment.',
                'status' => TaskStatus::PENDING,
                'priority' => TaskPriority::URGENT,
                'assigned_user_id' => $members->skip(1)->first()->id,
                'created_by' => $admin->id,
                'due_date' => now()->addDays(3),
            ],
        ];

        foreach ($tasks as $taskData) {
            Task::create($taskData);
        }
    }
}
