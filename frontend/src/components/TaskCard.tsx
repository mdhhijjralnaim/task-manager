'use client';

import { Task } from '@/types';
import { StatusBadge, PriorityBadge } from './Badges';
import { Calendar, User as UserIcon, MessageSquare, Paperclip, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
}

export default function TaskCard({ task, compact = false }: TaskCardProps) {
  const priorityColors: Record<string, string> = {
    urgent: 'border-l-error',
    high: 'border-l-alert',
    medium: 'border-l-warning',
    low: 'border-l-border',
  };

  if (compact) {
    return (
      <Link
        href={`/tasks/${task.id}`}
        className="flex items-center gap-3 p-4 bg-white rounded-[20px] border border-border shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group"
      >
        <div className={cn("w-1.5 h-10 rounded-full flex-shrink-0", 
          task.priority === 'urgent' ? 'bg-error' :
          task.priority === 'high' ? 'bg-alert' :
          task.priority === 'medium' ? 'bg-warning' : 'bg-secondary/40'
        )} />
        <div className="flex-1 min-w-0 py-1">
          <p className="text-[15px] font-semibold text-foreground truncate group-hover:text-primary transition-colors">{task.title}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <StatusBadge status={task.status} />
            {task.assigned_user && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-secondary">
                <UserIcon className="w-3 h-3" />
                {task.assigned_user.name.split(' ')[0]}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/tasks/${task.id}`}
      className={cn(
        "block bg-white rounded-[24px] border border-border border-l-[4px] shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group relative overflow-hidden",
        priorityColors[task.priority] || 'border-l-border'
      )}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors tracking-tight line-clamp-1">
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm font-medium text-secondary mt-2 line-clamp-2 leading-relaxed pr-8">
                {task.description}
              </p>
            )}
          </div>
          <div className="flex-shrink-0">
             <StatusBadge status={task.status} />
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center flex-wrap gap-x-5 gap-y-3 mt-5 pt-4 border-t border-muted">
          <PriorityBadge priority={task.priority} />
          
          {task.due_date && (
            <span className={cn(
              "flex items-center gap-1.5 text-xs font-medium",
              task.is_overdue ? "text-error" : "text-secondary"
            )}>
              <Calendar className="w-4 h-4" />
              {formatDate(task.due_date)}
            </span>
          )}

          {task.assigned_user && (
            <span className="flex items-center gap-2 text-xs font-medium text-secondary">
              <div className="w-6 h-6 rounded-[8px] bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] text-primary font-semibold">
                {task.assigned_user.name.charAt(0)}
              </div>
              {task.assigned_user.name}
            </span>
          )}

          {/* Comment + Attachment counts */}
          <div className="flex items-center gap-4 ml-auto">
            {(task.comments_count ?? 0) > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-secondary">
                <MessageSquare className="w-4 h-4" />
                {task.comments_count}
              </span>
            )}
            {(task.attachments_count ?? 0) > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-secondary">
                <Paperclip className="w-4 h-4" />
                {task.attachments_count}
              </span>
            )}
            <ArrowRight className="w-5 h-5 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary ml-2 hidden sm:block" />
          </div>
        </div>
      </div>
    </Link>
  );
}
