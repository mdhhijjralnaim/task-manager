'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useTaskUpdates } from '@/hooks/useTaskUpdates';
import { Task, User, TaskComment } from '@/types';
import { StatusBadge, PriorityBadge } from '@/components/Badges';
import { formatDateTime } from '@/lib/utils';
import {
  ArrowLeft, Save, Trash2, Upload, Download, X as XIcon,
  Calendar, User as UserIcon, MessageSquare, Paperclip, Send,
  Edit3, Clock, FileText, Eye,
} from 'lucide-react';
import Link from 'next/link';

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: '',
    priority: '',
    assigned_user_id: '',
    due_date: '',
  });

  const fetchTask = useCallback(async () => {
    try {
      const [taskRes, commentsRes, usersRes] = await Promise.all([
        api.get(`/tasks/${taskId}`),
        api.get(`/tasks/${taskId}/comments`),
        api.get('/users'),
      ]);
      const taskData = taskRes.data.task || taskRes.data.data || taskRes.data;
      setTask(taskData);
      setComments(commentsRes.data.data || []);
      setUsers(usersRes.data.data || usersRes.data);
      setForm({
        title: taskData.title,
        description: taskData.description || '',
        status: taskData.status,
        priority: taskData.priority,
        assigned_user_id: taskData.assigned_user_id?.toString() || '',
        due_date: taskData.due_date || '',
      });
    } catch {
      toast.error('Task not found');
      router.push('/tasks');
    } finally {
      setLoading(false);
    }
  }, [taskId, router]);

  useEffect(() => { fetchTask(); }, [fetchTask]);

  // Real-time updates
  useTaskUpdates({
    taskId: Number(taskId),
    onTaskUpdate: (event) => {
      if (event.task.id === Number(taskId)) {
        if (event.action === 'deleted') {
          toast.info('This task was deleted');
          router.push('/tasks');
        } else {
          setTask(event.task);
        }
      }
    },
    onCommentCreated: (event) => {
      setComments((prev) => {
        if (prev.some(c => c.id === event.comment.id)) return prev;
        return [...prev, event.comment];
      });
    },
  });

  const handleSave = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        assigned_user_id: form.assigned_user_id ? Number(form.assigned_user_id) : null,
      };
      const { data } = await api.put(`/tasks/${taskId}`, payload);
      setTask(data.data || data);
      setEditing(false);
      toast.success('Task updated!');
    } catch {
      toast.error('Failed to update');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      router.push('/tasks');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const { data } = await api.post(`/tasks/${taskId}/comments`, { comment: commentText });
      const newComment = data.comment || data.data || data;
      setComments((prev) => {
        if (prev.some(c => c.id === newComment.id)) return prev;
        return [...prev, newComment];
      });
      setCommentText('');
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('File uploaded!');
      fetchTask();
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleDeleteAttachment = async (id: number) => {
    if (!confirm('Delete this attachment?')) return;
    try {
      await api.delete(`/attachments/${id}`);
      toast.success('Attachment deleted');
      fetchTask();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handlePreviewAttachment = async (id: number, fileName: string) => {
    try {
      const response = await api.get(`/attachments/${id}/preview`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      // Note: we don't strictly revoke here because the new tab needs it, 
      // but the browser cleans it up when the tab closes.
    } catch (err) {
      toast.error('Failed to preview attachment');
    }
  };

  const handleDownloadAttachment = async (id: number, fileName: string) => {
    try {
      const { saveAs } = await import('file-saver');
      const response = await api.get(`/attachments/${id}/download`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      saveAs(blob, fileName);
    } catch (err) {
      toast.error('Failed to download attachment');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!task) return null;

  const inputClass = "w-full px-4 py-3 bg-white border border-border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition";

  return (
    <div className="max-w-[1600px] mx-auto p-4 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link href="/tasks" className="size-10 flex items-center justify-center text-secondary hover:text-foreground hover:bg-muted border border-border rounded-xl transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex flex-col">
            <span className="text-secondary font-medium text-xs">Task #{task.id}</span>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-border rounded-lg text-sm font-medium text-secondary hover:text-foreground hover:bg-muted transition-all shadow-sm">
              <Edit3 className="w-4 h-4" /> Edit Task
            </button>
          ) : (
            <button onClick={handleSave} disabled={submitting} className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-all shadow-sm disabled:opacity-50">
              {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          )}
          <button onClick={handleDelete} className="p-2.5 text-secondary hover:text-error hover:bg-error/10 rounded-lg transition-colors border border-transparent hover:border-error/20">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main content grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left — main content */}
        <div className="flex-1 w-full space-y-6">
          {/* Title + Description */}
          <div className="bg-white rounded-[32px] border border-border shadow-sm p-6 lg:p-10">
            {editing ? (
              <div className="space-y-6">
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full text-3xl font-semibold text-foreground bg-transparent border-0 border-b-2 border-border focus:border-primary focus:ring-0 px-0 pb-3 transition"
                  placeholder="Task title..."
                />
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={`${inputClass} min-h-[200px] resize-y text-base`}
                  placeholder="Description..."
                  rows={8}
                />
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-semibold text-foreground tracking-tight">{task.title}</h1>
                <div className="w-12 h-1 bg-primary/20 rounded-full mt-6 mb-8" />
                {task.description ? (
                  <p className="text-base text-secondary/90 leading-relaxed whitespace-pre-wrap font-medium">{task.description}</p>
                ) : (
                  <p className="text-secondary/60 italic font-medium">No description provided for this task.</p>
                )}
              </>
            )}
          </div>

          {/* Attachments */}
          <div className="bg-white rounded-[32px] border border-border shadow-sm p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-3">
                <Paperclip className="w-5 h-5 text-secondary" />
                Attachments
                {task.attachments && task.attachments.length > 0 && (
                  <span className="text-xs font-bold bg-muted text-secondary px-2 py-0.5 rounded-full border border-border">{task.attachments.length}</span>
                )}
              </h2>
              <label className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 border border-border rounded-lg text-sm font-medium text-secondary hover:text-foreground cursor-pointer transition-all shadow-sm">
                <Upload className="w-4 h-4" />
                {uploadingFile ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploadingFile} />
              </label>
            </div>

            {(!task.attachments || task.attachments.length === 0) ? (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-border rounded-2xl bg-muted/20">
                <FileText className="w-10 h-10 text-secondary/40 mb-3" />
                <p className="text-sm font-medium text-secondary">No attachments have been added yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {task.attachments.map((att) => (
                  <div key={att.id} className="flex items-center gap-4 p-4 bg-muted/30 border border-border rounded-xl group hover:bg-muted/50 transition duration-300">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/20 overflow-hidden">
                      {att.is_image && att.thumbnail_url ? (
                        <img
                          src={(att.thumbnail_url?.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace('/api', '')}${att.thumbnail_url}` : (att.thumbnail_url || '')) || ''}
                          alt={att.file_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FileText className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{att.file_name}</p>
                      <p className="text-xs font-medium text-secondary mt-0.5">
                        {att.file_size ? `${(att.file_size / 1024).toFixed(1)} KB` : 'Unknown size'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); handlePreviewAttachment(att.id, att.file_name); }}
                        className="p-2 text-secondary hover:text-primary hover:bg-primary/10 rounded-lg transition"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4 pointer-events-none" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); handleDownloadAttachment(att.id, att.file_name); }}
                        className="p-2 text-secondary hover:text-primary hover:bg-primary/10 rounded-lg transition"
                        title="Download"
                      >
                        <Download className="w-4 h-4 pointer-events-none" />
                      </button>
                      <button
                        onClick={() => handleDeleteAttachment(att.id)}
                        className="p-2 text-secondary hover:text-error hover:bg-error/10 rounded-lg transition"
                        title="Delete"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="bg-white rounded-[32px] border border-border shadow-sm p-6 lg:p-8">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-3 mb-6">
              <MessageSquare className="w-5 h-5 text-secondary" />
              Comments
              {comments.length > 0 && (
                <span className="text-xs font-bold bg-muted text-secondary px-2 py-0.5 rounded-full border border-border">{comments.length}</span>
              )}
            </h2>

            {/* Comment list */}
            {comments.length > 0 && (
              <div className="space-y-6 mb-8 pb-8 border-b border-border max-h-[500px] overflow-y-auto pr-2">
                {comments.map((comment, index) => (
                  <div key={comment.id || `comment-${index}`} className="flex gap-4">
                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-sm text-primary font-bold flex-shrink-0 border border-primary/20">
                      {comment.user?.name?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1 min-w-0 bg-muted/30 rounded-2xl p-4 border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-foreground">{comment.user?.name || 'Unknown User'}</span>
                        <span className="text-xs font-medium text-secondary">{formatDateTime(comment.created_at)}</span>
                      </div>
                      <p className="text-[15px] font-medium text-secondary leading-relaxed whitespace-pre-wrap">{comment.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* New comment form */}
            <form onSubmit={handleComment} className="flex gap-4 items-start">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-sm text-primary font-bold flex-shrink-0 border border-primary/20">
                {currentUser?.name?.charAt(0) || '?'}
              </div>
              <div className="flex-1 relative">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full px-5 py-3.5 bg-white border border-border rounded-[20px] text-sm font-medium placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition resize-none min-h-[60px]"
                  placeholder="Write a comment..."
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleComment(e);
                    }
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="mt-1 p-3 bg-primary text-white rounded-xl hover:bg-primary-hover transition shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right sidebar — metadata */}
        <div className="w-full lg:w-[380px] shrink-0 space-y-6">
          {/* Properties panel */}
          <div className="bg-white rounded-[32px] border border-border p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-6 pl-2">Task Meta</h3>
            <div className="space-y-5">
              {/* Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-2xl border border-border">
                <span className="text-sm font-bold text-secondary flex items-center gap-2">Status</span>
                {editing ? (
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="text-sm font-medium px-3 py-1.5 bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                ) : (
                  <StatusBadge status={task.status} />
                )}
              </div>

              {/* Priority */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-2xl border border-border">
                <span className="text-sm font-bold text-secondary flex items-center gap-2">Priority</span>
                {editing ? (
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="text-sm font-medium px-3 py-1.5 bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                ) : (
                  <PriorityBadge priority={task.priority} />
                )}
              </div>

              <div className="border-t border-slate-100" />

              {/* Assignee */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-2xl border border-border">
                <span className="text-sm font-bold text-secondary flex items-center gap-2">
                  <UserIcon className="w-4 h-4" /> Assignee
                </span>
                {editing ? (
                  <select
                    value={form.assigned_user_id}
                    onChange={(e) => setForm({ ...form, assigned_user_id: e.target.value })}
                    className="text-sm font-medium px-3 py-1.5 bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm max-w-[160px]"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm text-foreground font-semibold flex items-center gap-2">
                    {task.assigned_user?.name && (
                      <span className="size-6 rounded-md bg-primary/10 border border-primary/20 text-[10px] flex items-center justify-center text-primary font-bold">
                        {task.assigned_user.name.charAt(0)}
                      </span>
                    )}
                    {task.assigned_user?.name || 'Unassigned'}
                  </span>
                )}
              </div>

              {/* Due Date */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-2xl border border-border">
                <span className="text-sm font-bold text-secondary flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Due Date
                </span>
                {editing ? (
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="text-sm font-medium px-3 py-1.5 bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
                  />
                ) : (
                  <span className={`text-sm font-semibold ${task.is_overdue ? 'text-error' : 'text-foreground'}`}>
                    {task.due_date ? formatDateTime(task.due_date).split(',')[0] : 'None'}
                  </span>
                )}
              </div>

              <div className="border-t border-border mt-2 pt-4 px-2.5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-secondary flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Created
                  </span>
                  <span className="text-sm font-semibold text-foreground">{formatDateTime(task.created_at)}</span>
                </div>

                {/* Creator */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-secondary pl-6">Created by</span>
                  <span className="text-sm text-foreground font-semibold">{task.creator?.name || 'System'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick actions edit mode*/}
          {editing && (
            <div className="flex gap-4 p-4 bg-primary/5 rounded-[32px] border border-primary/20">
              <button
                onClick={() => { setEditing(false); fetchTask(); }}
                className="flex-1 px-4 py-3 bg-white border border-border rounded-xl text-sm font-bold text-secondary hover:bg-muted hover:text-foreground transition shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={submitting}
                className="flex-1 px-4 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary-hover transition shadow-md shadow-primary/20 disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
