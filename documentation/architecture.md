# Architecture Decisions

## Overview

This document outlines the key architectural decisions made for the Task Management Platform.

## 1. Separation of Backend and Frontend

**Decision:** Use Laravel 12 as a pure REST API backend and Next.js 15 as a separate frontend application.

**Rationale:**

- **Clear separation of concerns** — Backend handles business logic, data, and API; frontend handles UI/UX
- **Independent scalability** — Backend and frontend can be scaled, deployed, and versioned independently
- **API-first design** — The REST API can serve multiple frontends (web, mobile, third-party integrations)
- **Assessment alignment** — The technical test explicitly requires RESTful API endpoints, which makes a separated architecture the appropriate choice

## 2. Authentication: Sanctum Token-Based

**Decision:** Use Laravel Sanctum with API tokens (Bearer tokens) instead of session-based auth.

**Rationale:**

- With a separate frontend (Next.js on port 3000, Laravel on port 8000), token-based auth avoids cross-domain cookie complexities
- Sanctum tokens are lightweight, simple, and well-integrated with Laravel
- Each token is stored in `personal_access_tokens` table – easy to manage and revoke
- Single-session enforcement: previous tokens are revoked on login

## 3. Enum Pattern for Status/Priority/Role

**Decision:** Use PHP 8.1+ backed enums (`TaskStatus`, `TaskPriority`, `UserRole`) instead of string constants.

**Rationale:**

- **Type safety** — Compile-time validation of values
- **Self-documenting** — Enums list all possible values in one place
- **Rich behavior** — Methods like `label()`, `color()`, `canManageTasks()` encapsulate related logic
- **Laravel integration** — Native enum casting in Eloquent models

## 4. Service Layer for File Handling

**Decision:** Separate `FileUploadService` and `ThumbnailService` from controllers.

**Rationale:**

- **Single Responsibility** — Controllers handle HTTP concerns; services handle business logic
- **Testability** — Services can be independently unit tested
- **Reusability** — Same service can be used from controllers, jobs, or commands
- **Dependency Injection** — Services declare their dependencies clearly via constructors

## 5. Form Request Validation

**Decision:** Use dedicated `FormRequest` classes for all API input validation.

**Rationale:**

- **Separation** — Validation rules are not mixed into controller methods
- **Reusability** — Same validation can be shared across multiple endpoints
- **Automatic 422 responses** — Laravel handles validation error formatting automatically
- **Custom messages** — Each request class defines user-friendly error messages

## 6. API Resources for Response Transformation

**Decision:** Use Laravel API Resources (`TaskResource`, `UserResource`, etc.) instead of returning models directly.

**Rationale:**

- **Controlled output** — Explicitly define which fields are exposed to the frontend
- **Relationship loading** — `whenLoaded()` prevents N+1 queries by only including loaded relationships
- **Computed fields** — Add derived data (e.g., `is_overdue`, `file_size_formatted`) without modifying models
- **Consistent API surface** — All API responses follow the same structure

## 7. Queue-Based Background Processing

**Decision:** Use Laravel Queue (database driver) for email notifications, file processing, and data export.

**Rationale:**

- **Response time** — HTTP requests return immediately, heavy work is deferred
- **Reliability** — Failed jobs can be retried automatically
- **No Redis dependency** — Database driver works without additional infrastructure
- **Job tagging** — Each job has tags for monitoring and debugging

## 8. Real-Time via Laravel Reverb + Pusher Protocol

**Decision:** Use Laravel Reverb as the WebSocket server and Pusher.js as the frontend client.

**Rationale:**

- **Native Laravel integration** — Reverb is first-party, built specifically for Laravel
- **Pusher protocol compatibility** — Can use the well-established Pusher.js client library
- **Channel-based architecture** — `tasks` channel for general updates, `task.{id}` for specific task comments
- **Event broadcasting** — Laravel's built-in `ShouldBroadcast` interface makes broadcasting seamless

## 9. Next.js App Router with Route Groups

**Decision:** Use Next.js App Router with `(authenticated)` route group for protected pages.

**Rationale:**

- **Layout nesting** — Auth layout (sidebar, navbar) wraps all protected pages without affecting login page
- **Clean URL structure** — Route groups don't appear in URLs
- **Server Components by default** — Better performance, `'use client'` only where needed
- **Modern React patterns** — React 18 features, Suspense boundaries, etc.

## 10. Database Indexing Strategy

**Decision:** Add composite indexes on most-queried columns.

**Indexes:**

- `tasks.status` — Single column for status filtering
- `tasks.priority` — Single column for priority filtering
- `tasks.assigned_user_id + status` — Composite for "my pending tasks" queries
- `tasks.status + priority` — Composite for dashboard filtering
- `task_comments.task_id + created_at` — Composite for chronological comment loading

**Rationale:** These indexes optimize the most common query patterns identified from the API specification.

## 11. Workspace & Role Management

**Decision:** Implement a RBAC (Role-Based Access Control) system with Admin, Manager, and Member roles.

**Rationale:**

- **Admin** — Full access to all tasks, users, and workspace settings.
- **Manager** — Can manage tasks and view users but cannot delete users or change system-wide settings.
- **Member** — Can view and update assigned tasks and add comments.

This is implemented via the `RoleMiddleware` in Laravel and role-based conditional rendering in Next.js.

## 12. Secure File Processing & Virus Scan

**Decision:** Implement a simulation of virus scanning for all uploaded attachments.

**Rationale:**

- Security bonus requirement to ensure uploaded files are safe.
- Asynchronous processing via `ProcessFileAttachment` job ensures a fast user response while heavy security checks run in the background.
- Automatic rejection of suspicious double extensions (e.g., `file.php.jpg`).
