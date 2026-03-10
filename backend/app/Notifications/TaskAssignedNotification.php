<?php

namespace App\Notifications;

use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskAssignedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly Task $task
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Task Assigned: '.$this->task->title)
            ->greeting('Hello '.$notifiable->name.'!')
            ->line('A new task has been assigned to you.')
            ->line('**Task:** '.$this->task->title)
            ->line('**Priority:** '.$this->task->priority->label())
            ->line('**Due Date:** '.($this->task->due_date?->format('M d, Y') ?? 'No due date'))
            ->action('View Task', config('app.frontend_url').'/tasks/'.$this->task->id)
            ->line('Thank you for using our Task Management Platform!');
    }
}
