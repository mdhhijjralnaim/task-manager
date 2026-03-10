'use client';

import { TaskFilters } from '@/types';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskFilterPanelProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}

export default function TaskFilterPanel({ filters, onChange }: TaskFilterPanelProps) {
  const update = (key: string, value: string | number | undefined) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const hasActiveFilters = filters.status || filters.priority || filters.search || filters.assigned_user_id;

  const clearFilters = () => {
    onChange({
      sort_by: 'created_at',
      sort_direction: 'desc',
      per_page: 15,
      page: 1,
    });
  };

  const selectClass = "h-11 px-4 bg-muted border border-border rounded-lg text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition cursor-pointer appearance-none shadow-sm";

  return (
    <div className="bg-white rounded-[32px] border border-border p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.search || ''}
            onChange={(e) => update('search', e.target.value || undefined)}
            className="w-full h-11 pl-11 pr-5 bg-muted border border-border rounded-lg text-sm font-medium text-foreground placeholder:text-secondary/80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition shadow-sm"
          />
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-8 bg-border" />

        {/* Status */}
        <select
          value={filters.status || ''}
          onChange={(e) => update('status', e.target.value || undefined)}
          className={cn(selectClass, filters.status && 'border-primary/30 bg-primary/5 text-primary')}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        {/* Priority */}
        <select
          value={filters.priority || ''}
          onChange={(e) => update('priority', e.target.value || undefined)}
          className={cn(selectClass, filters.priority && 'border-primary/30 bg-primary/5 text-primary')}
        >
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        {/* Sort */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="size-11 bg-muted rounded-lg flex items-center justify-center shrink-0 border border-border">
            <SlidersHorizontal className="w-5 h-5 text-secondary" />
          </div>
          <select
            value={`${filters.sort_by || 'created_at'}-${filters.sort_direction || 'desc'}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split('-');
              onChange({ ...filters, sort_by: field, sort_direction: dir as 'asc' | 'desc', page: 1 });
            }}
            className={selectClass}
          >
            <option value="created_at-desc">Newest First</option>
            <option value="created_at-asc">Oldest First</option>
            <option value="due_date-asc">Due Soonest</option>
            <option value="priority-desc">Highest Priority</option>
            <option value="title-asc">Alphabetical (A-Z)</option>
          </select>
        </div>

        {/* Clear */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-2 h-11 px-4 text-sm font-medium text-error bg-error-light/50 hover:bg-error-light border border-error/20 rounded-lg transition shadow-sm shrink-0"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
