# Setup & Deployment Guide

## Development Setup

### System Requirements

- PHP 8.2+ with extensions: `mbstring`, `gd` (or `imagick`), `pdo_mysql`, `xml`
- Composer 2.x
- Node.js 18+
- npm 9+
- MySQL 8.0+

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd task-manager
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Environment configuration
cp .env.example .env
php artisan key:generate

# Configure .env with your database credentials:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=task_manager
# DB_USERNAME=root
# DB_PASSWORD=

# Also set:
# FRONTEND_URL=http://localhost:3000
# QUEUE_CONNECTION=database

# Run migrations and seed
php artisan migrate:fresh --seed

# Create storage link for thumbnails
php artisan storage:link
```

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Environment configuration
cp .env.local.example .env.local
# Verify NEXT_PUBLIC_API_URL is correct
```

### Step 4: Start Development Servers

**Terminal 1 — Laravel API Server:**

```bash
cd backend
php artisan serve
# API running at http://localhost:8000
```

**Terminal 2 — Queue Worker:**

```bash
cd backend
php artisan queue:work --tries=3
```

**Terminal 3 — WebSocket Server (optional):**

```bash
cd backend
php artisan reverb:start
# WebSocket running at ws://localhost:8080
```

**Terminal 4 — Next.js Frontend:**

```bash
cd frontend
npm run dev
# Frontend running at http://localhost:3000
```

## Production Deployment

### Backend (Laravel)

1. Set `APP_ENV=production`, `APP_DEBUG=false`
2. Configure production database credentials
3. Run `composer install --no-dev --optimize-autoloader`
4. Run `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`
5. Run `php artisan migrate --force`
6. Configure a process manager (Supervisor) for queue workers
7. Set up a proper web server (Nginx/Apache)

### Frontend (Next.js)

1. Run `npm run build`
2. Deploy with `npm start` or use Vercel/Docker
3. Set `NEXT_PUBLIC_API_URL` to your production API URL
4. Configure reverse proxy if needed

### Supervisor Configuration (Queue Worker)

```ini
[program:task-manager-queue]
process_name=%(program_name)s_%(process_num)02d
command=php /path/to/backend/artisan queue:work --tries=3 --max-time=3600
autostart=true
autorestart=true
numprocs=2
redirect_stderr=true
stdout_logfile=/var/log/task-manager-queue.log
```

## 🔑 Demo Credentials

| Role    | Name         | Email                  | Password |
| ------- | ------------ | ---------------------- | -------- |
| Admin   | Hijjral Naim | admin@taskmanager.test | password |
| Manager | Budi Santoso | budi@taskmanager.test  | password |
| Member  | Siti Aminah  | siti@taskmanager.test  | password |

---

_Note: All demo accounts use the password `password`. These accounts are automatically created when running `php artisan migrate --seed`._

## 🧪 Testing

```bash
cd backend
php artisan test
```

**Test Coverage:**

- Authentication (login, logout, unauthorized access)
- Task CRUD (create, read, update, delete)
- Task filtering and sorting
- File upload and download
- Comment CRUD operations
