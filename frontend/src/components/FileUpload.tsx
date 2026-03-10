'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, X, FileText, Image, Film } from 'lucide-react';
import api from '@/lib/api';
import { TaskAttachment } from '@/types';

interface FileUploadProps {
  taskId: number;
  onUploadComplete: (attachment: TaskAttachment) => void;
}

export default function FileUpload({ taskId, onUploadComplete }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true);
    setProgress(0);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) {
            setProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      });

      onUploadComplete(data.attachment);
      setProgress(100);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 1000);
    }
  }, [taskId, onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="w-5 h-5" />;
    if (mimeType.startsWith('video/')) return <Film className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50 scale-[1.02]'
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
            e.target.value = '';
          }}
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.mp4,.webm"
        />

        {uploading ? (
          <div className="space-y-2">
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-indigo-600 font-medium">{progress}% uploaded</p>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm text-slate-600">
              <span className="font-medium text-indigo-600">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-400">
              Images, PDFs, documents, videos (max 50MB)
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center justify-between bg-red-50 text-red-600 text-sm p-3 rounded-lg">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

// Attachment list item component
export function AttachmentItem({ attachment, onDelete }: { attachment: TaskAttachment; onDelete?: (id: number) => void }) {
  const handleDownload = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/attachments/${attachment.id}/download`, '_blank');
  };

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition group">
      <div className="flex items-center gap-3 min-w-0">
        {attachment.is_image ? (
          <Image className="w-5 h-5 text-green-500 flex-shrink-0" />
        ) : attachment.is_video ? (
          <Film className="w-5 h-5 text-purple-500 flex-shrink-0" />
        ) : (
          <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 truncate">{attachment.file_name}</p>
          <p className="text-xs text-slate-400">{attachment.file_size_formatted}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
        <button
          onClick={handleDownload}
          className="px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded transition"
        >
          Download
        </button>
        {onDelete && (
          <button
            onClick={() => onDelete(attachment.id)}
            className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded transition"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
