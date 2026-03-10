<?php

namespace App\Events;

use App\Http\Resources\TaskCommentResource;
use App\Models\TaskComment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TaskCommentCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public readonly TaskComment $comment
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('task.'.$this->comment->task_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'comment.created';
    }

    public function broadcastWith(): array
    {
        $this->comment->load('user');

        return [
            'comment' => (new TaskCommentResource($this->comment))->resolve(),
        ];
    }
}
