<?php

namespace Database\Factories;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TaskFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'status' => fake()->randomElement(TaskStatus::cases()),
            'priority' => fake()->randomElement(TaskPriority::cases()),
            'assigned_user_id' => User::factory(),
            'created_by' => User::factory(),
            'due_date' => fake()->optional()->dateTimeBetween('now', '+30 days'),
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => ['status' => TaskStatus::PENDING]);
    }

    public function inProgress(): static
    {
        return $this->state(fn () => ['status' => TaskStatus::IN_PROGRESS]);
    }

    public function completed(): static
    {
        return $this->state(fn () => ['status' => TaskStatus::COMPLETED]);
    }

    public function urgent(): static
    {
        return $this->state(fn () => ['priority' => TaskPriority::URGENT]);
    }
}
