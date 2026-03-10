// TypeScript interfaces for the Task Management Platform

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "manager" | "member";
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  is_overdue: boolean;
  assigned_user: User | null;
  creator: User | null;
  attachments_count?: number;
  comments_count?: number;
  attachments?: TaskAttachment[];
  comments?: TaskComment[];
  created_at: string;
  updated_at: string;
}

export interface TaskAttachment {
  id: number;
  file_name: string;
  file_size: number;
  file_size_formatted: string;
  mime_type: string;
  is_image: boolean;
  is_video: boolean;
  is_document: boolean;
  thumbnail_url: string | null;
  download_url: string;
  uploader: User | null;
  uploaded_at: string;
}

export interface TaskComment {
  id: number;
  comment: string;
  user: User | null;
  created_at: string;
}

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigned_user_id?: number;
  search?: string;
  overdue?: boolean;
  sort_by?: string;
  sort_direction?: "asc" | "desc";
  per_page?: number;
  page?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}
