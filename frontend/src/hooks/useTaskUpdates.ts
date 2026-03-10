'use client';

import { useEffect, useRef, useCallback } from 'react';
import Pusher from 'pusher-js';
import { Task, TaskComment } from '@/types';

interface TaskUpdateEvent {
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  task: Task;
}

interface CommentEvent {
  comment: TaskComment;
}

interface UseTaskUpdatesOptions {
  onTaskUpdate?: (event: TaskUpdateEvent) => void;
  onCommentCreated?: (event: CommentEvent) => void;
  taskId?: number; // Subscribe to specific task comments
}

export function useTaskUpdates({ onTaskUpdate, onCommentCreated, taskId }: UseTaskUpdatesOptions) {
  const pusherRef = useRef<Pusher | null>(null);

  const connect = useCallback(() => {
    if (pusherRef.current) return;

    const pusher = new Pusher(process.env.NEXT_PUBLIC_REVERB_APP_KEY || 'task-manager-key', {
      wsHost: process.env.NEXT_PUBLIC_REVERB_HOST || 'localhost',
      wsPort: parseInt(process.env.NEXT_PUBLIC_REVERB_PORT || '8080'),
      wssPort: parseInt(process.env.NEXT_PUBLIC_REVERB_PORT || '8080'),
      forceTLS: false,
      enabledTransports: ['ws', 'wss'],
      disableStats: true,
      cluster: 'mt1',
    });

    pusherRef.current = pusher;

    // Subscribe to general tasks channel
    const tasksChannel = pusher.subscribe('tasks');
    tasksChannel.bind('task.updated', (data: TaskUpdateEvent) => {
      onTaskUpdate?.(data);
    });

    // Subscribe to specific task comments channel
    if (taskId) {
      const taskChannel = pusher.subscribe(`task.${taskId}`);
      taskChannel.bind('comment.created', (data: CommentEvent) => {
        onCommentCreated?.(data);
      });
    }
  }, [onTaskUpdate, onCommentCreated, taskId]);

  const disconnect = useCallback(() => {
    if (pusherRef.current) {
      pusherRef.current.disconnect();
      pusherRef.current = null;
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { connect, disconnect };
}
