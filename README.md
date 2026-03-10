# Task Management Platform

A full-stack task management system built with **Laravel 12** (REST API) and **Next.js 15** (React frontend), featuring real-time updates, file attachments, background job processing, and team collaboration.

**GitHub Repository:** [https://github.com/mdhhijjralnaim/task-manager.git](https://github.com/mdhhijjralnaim/task-manager.git)

## 🛠 Tech Stack

### Backend

- **Laravel 12** — PHP REST API framework
- **Laravel Sanctum** — Token-based API authentication
- **Laravel Reverb** — WebSocket server for real-time features
- **MySQL** — Relational database
- **Intervention Image** — Image thumbnail generation
- **Laravel Queue** — Background job processing

### Frontend

- **Next.js 15** (App Router) — React framework with SSR/SSG
- **TypeScript** — Type-safe development
- **Tailwind CSS** — Utility-first styling
- **Pusher.js** — WebSocket client for real-time updates
- **Axios** — HTTP client
- **Sonner** — Toast notifications
- **Lucide React** — Icon library

## 📋 Features

### Core Features

- ✅ User authentication (login/logout) with API tokens
- ✅ Workspace & Role Management (Admin/Manager can invite/manage members)
- ✅ Task CRUD operations with pagination
- ✅ Advanced filtering (status, priority, assignee, search)
- ✅ Sorting by multiple fields
- ✅ File upload with drag-and-drop interface
- ✅ Image thumbnail generation
- ✅ Secure File Scan (Simulation for virus protection)
- ✅ File download and deletion
- ✅ Real-time task comments
- ✅ Responsive design (mobile-friendly)
- ✅ Toast notifications for user feedback

### Background Processing

- ✅ Email notifications on task assignment
- ✅ Bulk task status updates via queue
- ✅ Asynchronous file processing (virus scan simulation + thumbnail)
- ✅ CSV report export

### Real-time Features

- ✅ Live task updates via WebSocket
- ✅ Real-time comment system
- ✅ Optimistic UI updates

## 🚀 Quick Start

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+

### Backend Setup

```bash
cd backend

# Install PHP dependencies
composer install

# Copy environment file and configure
cp .env.example .env
php artisan key:generate

# Configure your MySQL database in .env:
# DB_DATABASE=task_manager
# DB_USERNAME=root
# DB_PASSWORD=

# Run migrations and seed data
php artisan migrate:fresh --seed

# Create storage symlink
php artisan storage:link

# Start the server
php artisan serve
```

### Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Edit NEXT_PUBLIC_API_URL if needed

# Start development server
npm run dev
```

### Running Queue Workers

```bash
cd backend
php artisan queue:work --tries=3
```

### Running WebSocket Server (Real-time)

```bash
cd backend
php artisan reverb:start
```

## 🔑 Demo Credentials

| Role    | Name         | Email                  | Password |
| ------- | ------------ | ---------------------- | -------- |
| Admin   | Hijjral Naim | admin@taskmanager.test | password |
| Manager | Budi Santoso | budi@taskmanager.test  | password |
| Member  | Siti Aminah  | siti@taskmanager.test  | password |

---

_Note: All demo accounts use the password `password`._

## 📡 API Endpoints

### Authentication

| Method | Endpoint           | Description                              |
| ------ | ------------------ | ---------------------------------------- |
| POST   | `/api/auth/login`  | Login with email/password, returns token |
| POST   | `/api/auth/logout` | Revoke current token                     |
| GET    | `/api/auth/me`     | Get authenticated user profile           |

### Tasks

| Method | Endpoint                        | Description                                  |
| ------ | ------------------------------- | -------------------------------------------- |
| GET    | `/api/tasks`                    | List tasks (paginated, filterable, sortable) |
| POST   | `/api/tasks`                    | Create new task                              |
| GET    | `/api/tasks/{id}`               | Get task details                             |
| PUT    | `/api/tasks/{id}`               | Update task                                  |
| DELETE | `/api/tasks/{id}`               | Delete task                                  |
| POST   | `/api/tasks/bulk-update-status` | Bulk update task statuses                    |
| POST   | `/api/tasks/export`             | Export tasks (CSV)                           |

### Attachments

| Method | Endpoint                         | Description            |
| ------ | -------------------------------- | ---------------------- |
| POST   | `/api/tasks/{id}/attachments`    | Upload file attachment |
| GET    | `/api/attachments/{id}/download` | Download attachment    |
| DELETE | `/api/attachments/{id}`          | Delete attachment      |

### Comments

| Method | Endpoint                   | Description         |
| ------ | -------------------------- | ------------------- |
| GET    | `/api/tasks/{id}/comments` | List task comments  |
| POST   | `/api/tasks/{id}/comments` | Add comment to task |

### Query Parameters (GET /api/tasks)

- `status` — Filter by status (pending, in_progress, completed, cancelled)
- `priority` — Filter by priority (low, medium, high, urgent)
- `assigned_user_id` — Filter by assigned user
- `search` — Search in title and description
- `sort_by` — Sort field (title, status, priority, due_date, created_at)
- `sort_direction` — Sort order (asc, desc)
- `per_page` — Items per page (max 50)
- `page` — Page number

## 🧪 Testing

```bash
cd backend
php artisan test
```

**Test Coverage:**

- Authentication (login, logout, unauthorized access)
- Task CRUD (create, read, update, delete)
- Task filtering and sorting
- Task search functionality
- File upload and download
- File type validation
- Comment CRUD operations

## 📁 Project Structure

```
task-manager/
├── backend/                          # Laravel 12 REST API
│   ├── app/
│   │   ├── Enums/                   # TaskStatus, TaskPriority, UserRole
│   │   ├── Events/                  # TaskUpdated, TaskCommentCreated
│   │   ├── Http/
│   │   │   ├── Controllers/Api/     # Auth, Task, Attachment, Comment
│   │   │   ├── Requests/           # Form request validation
│   │   │   └── Resources/          # API resource transformers
│   │   ├── Jobs/                    # Background processing
│   │   ├── Models/                  # Eloquent models
│   │   ├── Notifications/          # Email notifications
│   │   └── Services/               # File upload, thumbnail services
│   ├── database/
│   │   ├── factories/              # Model factories for testing
│   │   ├── migrations/             # Database schema
│   │   └── seeders/                # Sample data
│   ├── routes/api.php              # API route definitions
│   └── tests/Feature/              # Feature tests
│
├── frontend/                        # Next.js 15 (App Router)
│   └── src/
│       ├── app/
│       │   ├── (authenticated)/    # Protected pages
│       │   │   ├── dashboard/     # Dashboard page
│       │   │   └── tasks/         # Task pages (list, create, detail)
│       │   └── login/             # Login page
│       ├── components/             # Reusable UI components
│       ├── hooks/                  # Custom hooks (useAuth, useTaskUpdates)
│       ├── lib/                    # API client, utilities
│       └── types/                  # TypeScript interfaces
│
├── documentation/
│   ├── architecture.md
│   └── setup-guide.md
└── README.md
```

## 🏗 Architecture Decisions

See [documentation/architecture.md](documentation/architecture.md) for detailed architecture decisions and rationale.
