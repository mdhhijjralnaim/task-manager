'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { Task, TaskFilters, PaginatedResponse } from '@/types';
import TaskCard from '@/components/TaskCard';
import TaskFilterPanel from '@/components/TaskFilters';
import { useTaskUpdates } from '@/hooks/useTaskUpdates';
import { Plus, ChevronLeft, ChevronRight, LayoutList, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginatedResponse<Task>['meta'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [filters, setFilters] = useState<TaskFilters>({
    sort_by: 'created_at',
    sort_direction: 'desc',
    per_page: 15,
    page: 1,
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
      );
      const { data } = await api.get<PaginatedResponse<Task>>('/tasks', { params });
      setTasks(data.data);
      setMeta(data.meta);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Real-time updates
  useTaskUpdates({
    onTaskUpdate: (event) => {
      if (event.action === 'created') {
        setTasks((prev) => [event.task, ...prev]);
      } else if (event.action === 'updated' || event.action === 'status_changed') {
        setTasks((prev) =>
          prev.map((t) => (t.id === event.task.id ? event.task : t))
        );
      } else if (event.action === 'deleted') {
        setTasks((prev) => prev.filter((t) => t.id !== event.task.id));
      }
    },
  });

  // Group tasks by status for board view
  const boardColumns = [
    { key: 'pending', label: 'To Do', color: 'bg-secondary/40', text: 'text-secondary', tasks: tasks.filter(t => t.status === 'pending') },
    { key: 'in_progress', label: 'In Progress', color: 'bg-primary/20', text: 'text-primary', tasks: tasks.filter(t => t.status === 'in_progress') },
    { key: 'completed', label: 'Done', color: 'bg-success/20', text: 'text-success-dark', tasks: tasks.filter(t => t.status === 'completed') },
    { key: 'cancelled', label: 'Cancelled', color: 'bg-error/20', text: 'text-error-dark', tasks: tasks.filter(t => t.status === 'cancelled') },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-2 lg:p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight mb-2">Tasks</h1>
          <p className="font-medium text-secondary text-sm">
            {meta ? (
              <>You have <span className="font-semibold text-primary">{meta.total}</span> tasks matching your criteria</>
            ) : 'Loading...'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* View toggle */}
          <div className="hidden sm:flex items-center bg-muted border border-border rounded-full p-1 shadow-sm">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-all text-sm',
                viewMode === 'list' ? 'bg-white shadow-sm text-foreground border border-border/50' : 'text-secondary hover:text-foreground hover:bg-white/50 border border-transparent'
              )}
              title="List View"
            >
              <LayoutList className="w-5 h-5" />
              List
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-all text-sm',
                viewMode === 'board' ? 'bg-white shadow-sm text-foreground border border-border/50' : 'text-secondary hover:text-foreground hover:bg-white/50 border border-transparent'
              )}
              title="Board View"
            >
              <LayoutGrid className="w-5 h-5" />
              Board
            </button>
          </div>
          <Link
            href="/tasks/create"
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-all shadow-sm text-sm"
          >
            <Plus className="w-5 h-5" />
            New Task
          </Link>
        </div>
      </div>

      {/* Filters */}
      <TaskFilterPanel filters={filters} onChange={setFilters} />

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4" />
          <p className="text-secondary font-medium">Fetching tasks framework...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-border p-16 text-center shadow-sm max-w-2xl mx-auto mt-10">
          <div className="w-24 h-24 rounded-[32px] bg-muted flex items-center justify-center mx-auto mb-6 shadow-inset border border-border/50">
            <LayoutList className="w-12 h-12 text-secondary/50" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-3 tracking-tight">No tasks found</h3>
          <p className="text-secondary font-medium text-sm mb-8 max-w-sm mx-auto">It looks empty here. Try adjusting your search filters or start fresh by creating your first task.</p>
          <Link
            href="/tasks/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-hover transition-all shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Create Your First Task
          </Link>
        </div>
      ) : viewMode === 'list' ? (
        /* List view */
        <div className="grid gap-5">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        /* Board view (Kanban) */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 min-h-[500px] overflow-hidden">
          {boardColumns.map((col) => (
            <div key={col.key} className="bg-muted/30 rounded-[32px] p-4 sm:p-5 border border-border flex flex-col h-full shadow-sm max-h-[800px]">
              <div className="flex items-center gap-3 mb-6 px-1 shrink-0">
                <div className={`w-3 h-3 rounded-full ${col.color}`} />
                <h3 className={`font-semibold text-[15px] ${col.text} capitalize`}>{col.label}</h3>
                <span className="ml-auto text-xs font-semibold bg-white text-secondary px-3 py-1 rounded-full border border-border shadow-sm">
                  {col.tasks.length}
                </span>
              </div>
              <div className="space-y-4 overflow-y-auto pr-1 pb-4 scrollbar-hide flex-1">
                {col.tasks.map((task) => (
                  <TaskCard key={task.id} task={task} compact />
                ))}
                {col.tasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-40 bg-white/50 rounded-[20px] border border-dashed border-border/80">
                    <p className="text-sm font-bold text-secondary/60">Drop tasks here</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination (List Only) */}
      {viewMode === 'list' && meta && meta.last_page > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-[24px] border border-border px-6 py-5 shadow-sm gap-4 mt-8 lg:-mx-2">
          <p className="text-sm font-medium text-secondary order-2 sm:order-1">
            Displaying <span className="font-semibold text-foreground">{meta.from}-{meta.to}</span> out of <span className="font-semibold text-foreground">{meta.total}</span> entries
          </p>
          <div className="flex items-center gap-2 order-1 sm:order-2">
            <button
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
              disabled={meta.current_page === 1}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-secondary border border-border rounded-full hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            
            <div className="hidden md:flex items-center gap-1.5 mx-2">
               {Array.from({ length: Math.min(meta.last_page, 5) }, (_, i) => {
                 let page = i + 1;
                 // Quick pagination logic for middle pages if there are many pages
                 if (meta.current_page > 3 && meta.last_page > 5) {
                   page = meta.current_page - 2 + i;
                 }
                 if (page > meta.last_page) return null;
                 
                 return (
                   <button
                     key={page}
                     onClick={() => setFilters((f) => ({ ...f, page }))}
                     className={cn(
                       'w-10 h-10 text-sm font-bold rounded-full transition-all flex items-center justify-center shadow-sm',
                       meta.current_page === page
                         ? 'bg-primary text-white border-none'
                         : 'bg-white text-secondary border border-border hover:bg-muted'
                     )}
                   >
                     {page}
                   </button>
                 );
               })}
            </div>

            <button
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
              disabled={meta.current_page === meta.last_page}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-secondary border border-border rounded-full hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
