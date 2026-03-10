'use client';

import { cn } from '@/lib/utils';

interface BadgeProps {
  status?: string;
  priority?: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-slate-100 text-slate-600' },
  in_progress: { label: 'In Progress', className: 'bg-blue-50 text-blue-700' },
  completed: { label: 'Completed', className: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-500' },
};

const PRIORITY_CONFIG: Record<string, { label: string; dot: string; className: string }> = {
  low: { label: 'Low', dot: 'bg-slate-400', className: 'bg-slate-50 text-slate-600' },
  medium: { label: 'Medium', dot: 'bg-yellow-500', className: 'bg-yellow-50 text-yellow-700' },
  high: { label: 'High', dot: 'bg-orange-500', className: 'bg-orange-50 text-orange-700' },
  urgent: { label: 'Urgent', dot: 'bg-red-500', className: 'bg-red-50 text-red-700' },
};

export function StatusBadge({ status = 'pending' }: BadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-wide', config.className)}>
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority = 'medium' }: BadgeProps) {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold', config.className)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  );
}
