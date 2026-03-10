'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import { User } from '@/types';
import { ArrowLeft, User as UserIcon, Calendar, Flag, Activity, Save } from 'lucide-react';
import Link from 'next/link';

export default function CreateTaskPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    assigned_user_id: '',
    due_date: '',
  });

  useEffect(() => {
    api.get('/users').then((res) => setUsers(res.data.data || res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        assigned_user_id: form.assigned_user_id ? Number(form.assigned_user_id) : undefined,
      };
      const { data } = await api.post('/tasks', payload);
      toast.success('Task created successfully!');
      router.push(`/tasks/${data.data?.id || data.id}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
      if (axiosErr.response?.data?.errors) {
        const firstError = Object.values(axiosErr.response.data.errors).flat()[0];
        toast.error(firstError);
      } else {
        toast.error(axiosErr.response?.data?.message || 'Failed to create task');
      }
    } finally {
      setLoading(false);
    }
  };

  const optionClass = "flex-1 block w-full bg-transparent border-0 py-2.5 px-3 text-sm font-bold text-foreground focus:ring-0 cursor-pointer appearance-none text-right";
  const selectWrapperClass = "flex items-center justify-between px-5 py-3 bg-muted/50 hover:bg-muted border border-border rounded-2xl transition-all focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary";

  return (
    <div className="h-full max-w-[1600px] mx-auto p-4 lg:p-8">
      {/* Header Form Actions */}
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
          <div className="flex items-center gap-4">
            <Link
              href="/tasks"
              className="size-10 flex items-center justify-center text-secondary hover:text-foreground hover:bg-muted border border-border rounded-xl transition-all shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex flex-col">
               <span className="text-secondary font-medium text-xs">Workspace</span>
               <h1 className="text-xl font-semibold text-foreground">Draft New Task</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/tasks"
              className="hidden sm:flex items-center justify-center px-5 py-2.5 text-sm font-medium text-secondary bg-white border border-border rounded-lg hover:bg-muted transition-all"
            >
              Discard
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? 'Saving...' : 'Create Task'}
            </button>
          </div>
        </div>

        {/* Split Content Area */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Main Editor (Left) */}
          <div className="flex-1 w-full flex flex-col gap-6 bg-white p-6 lg:p-10 rounded-[32px] border border-border shadow-sm">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full text-3xl lg:text-4xl font-semibold text-foreground placeholder:text-secondary/30 border-0 bg-transparent focus:ring-0 p-0 leading-tight"
              placeholder="Task Title"
              required
            />
            <div className="w-12 h-1 bg-primary/20 rounded-full" />
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full min-h-[300px] text-lg font-medium text-foreground placeholder:text-secondary/40 border-0 bg-transparent focus:ring-0 p-0 resize-none leading-relaxed mt-4"
              placeholder="Add description... Just start typing to explain the task requirements and details."
            />
          </div>

          {/* Settings Sidebar (Right) */}
          <div className="w-full lg:w-[380px] shrink-0 bg-white p-6 rounded-[32px] border border-border shadow-sm flex flex-col gap-4">
            <h3 className="font-semibold text-sm text-foreground mb-1 pl-2">Task Details</h3>

            {/* Status Option */}
            <div className={selectWrapperClass}>
              <div className="flex items-center gap-3 text-secondary w-1/3 shrink-0">
                <Activity className="size-4" />
                <span className="text-sm font-medium">Status</span>
              </div>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={optionClass}
              >
                <option value="pending">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Priority Option */}
            <div className={selectWrapperClass}>
              <div className="flex items-center gap-3 text-secondary w-1/3 shrink-0">
                <Flag className="size-4" />
                <span className="text-sm font-medium">Priority</span>
              </div>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className={optionClass}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Assignee Option */}
            <div className={selectWrapperClass}>
              <div className="flex items-center gap-3 text-secondary w-1/3 shrink-0">
                <UserIcon className="size-4" />
                <span className="text-sm font-medium">Assignee</span>
              </div>
              <select
                value={form.assigned_user_id}
                onChange={(e) => setForm({ ...form, assigned_user_id: e.target.value })}
                className={optionClass}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            {/* Due Date Option */}
            <div className={selectWrapperClass}>
              <div className="flex items-center gap-3 text-secondary w-[40%] shrink-0">
                <Calendar className="size-4" />
                <span className="text-sm font-medium">Due Date</span>
              </div>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="flex-1 w-full bg-transparent border-0 py-2.5 px-3 text-sm font-bold text-foreground focus:ring-0 cursor-pointer text-right min-w-0"
              />
            </div>

          </div>
        </div>
      </form>
    </div>
  );
}
