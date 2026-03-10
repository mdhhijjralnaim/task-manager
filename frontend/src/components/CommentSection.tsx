'use client';

import { useState, useRef, useEffect } from 'react';
import { TaskComment } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Send } from 'lucide-react';
import api from '@/lib/api';
import { timeAgo } from '@/lib/utils';

interface CommentSectionProps {
  taskId: number;
  comments: TaskComment[];
  onCommentAdded: (comment: TaskComment) => void;
}

export default function CommentSection({ taskId, comments, onCommentAdded }: CommentSectionProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/tasks/${taskId}/comments`, {
        comment: newComment.trim(),
      });

      onCommentAdded(data.comment);
      setNewComment('');
    } catch {
      // Handle error silently
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-slate-900">
        Comments ({comments.length})
      </h3>

      {/* Comments list */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              {/* Avatar */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                {comment.user?.name?.charAt(0).toUpperCase() || '?'}
              </div>
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-slate-900">
                    {comment.user?.name || 'Unknown'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {timeAgo(comment.created_at)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-0.5">{comment.comment}</p>
              </div>
            </div>
          ))
        )}
        <div ref={commentsEndRef} />
      </div>

      {/* New comment form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
          {user?.name?.charAt(0).toUpperCase() || '?'}
        </div>
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            maxLength={2000}
          />
          <button
            type="submit"
            disabled={!newComment.trim() || submitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
