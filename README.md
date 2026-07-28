# TaskFlow Pro 🚀

**TaskFlow Pro** is a production-ready, full-stack Task Management SaaS application built with Next.js 15+ (using App Router, Turbopack, and Tailwind CSS v4) and NestJS. Real-time updates are driven by Socket.IO, with data storage managed via Prisma ORM on a PostgreSQL database.

**Developed by MOHIT SWARNKAR**

---

## 🏗️ Architecture Layout

The application is structured as a monorepo containing a separate frontend client and a backend server:

```
[Client App] (Next.js 15+, Zustand, Recharts, Framer Motion)
     │
     ├─ (REST API HTTP Requests) ──► [Backend API] (NestJS + Swagger + Prisma) ──► [PostgreSQL]
     │                                     ▲
     └─ (WebSocket Handshake) ─────────────┘ (Socket.IO Real-time Events Gateway)
```

---

## 📂 Folder Structure

```
taskflow-pro/
├── docker-compose.yml          # Local PostgreSQL Container Config
├── README.md                   # System Documentation
├── backend/                    # NestJS API Engine
│   ├── prisma/
│   │   └── schema.prisma       # Database Models (User, Task, Comment, Notification, ActivityLog)
│   ├── src/
│   │   ├── main.ts             # API Gateway Bootstrapper
│   │   ├── app.module.ts       # Main Application Binder
│   │   ├── auth/               # Passport JWT Authentication & Roles Guard
│   │   ├── tasks/              # Task CRUD, Metrics, and Bulk Operations
│   │   ├── comments/           # Task Comment Threads
│   │   ├── notifications/      # Realtime User Notifications
│   │   ├── realtime/           # Socket.IO Event Gateways
│   │   ├── activity-logs/      # Audit Activity Log Stream
│   │   └── common/filters/     # Exception and Database Validation Filters
│   └── package.json
└── frontend/                   # Next.js App Router Client
    ├── src/
    │   ├── app/                # Layout & App Router Pages (Dashboard, Tasks, About, Profile, Settings)
    │   ├── components/         # Reusable UI elements (Sidebar, Header, Toaster, ThemeProvider)
    │   ├── hooks/              # Custom Hooks (useSocket real-time hook)
    │   ├── lib/                # Global configurations (Axios Interceptors client)
    │   └── store/              # State management (useAuthStore, useTaskStore, useToastStore)
    └── package.json
```

---

## ⚡ Key Features

* **JWT Authentication**: Register, Login, Token Refresh flow, and Role-Based Access Control (Admin / User).
* **Interactive SaaS Dashboard**: Displays task counts (Total, Completed, Pending, Overdue, Today's tasks) and Recharts charts (weekly productivity, status shares, category loads).
* **Sophisticated Task Operations**: Supports Create, Update, Soft-delete/Restore, Duplicate, and Bulk Operations (Bulk delete, Bulk complete).
* **Realtime Syncing**: Emits socket events to sync tasks lists and dashboard widgets on connected clients instantly.
* **Audit Activity Logs**: Detailed chronological logs showing who performed what action on every task.
* **Responsive Styling**: Crafted using Tailwind CSS v4 and glassmorphism styling parameters. Matches systems themes (Light & Dark modes) dynamically.

---

## 🔧 Installation & Setup

### Prerequisites
* Node.js v20+
* NPM or PNPM
* Docker (Optional, for running PostgreSQL database container)

### Step 1: Clone the workspace
Ensure your project files are situated inside the `TaskFlow Pro/` directory.

### Step 2: Spin up local Database (Docker)
In the project root, run:
```bash
docker-compose up -d
```
This starts a PostgreSQL instance on `localhost:5432` with username `postgres`, password `postgres`, and database `taskflow_db`.

### Step 3: Configure Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Confirm that `.env` is configured (defaults are already written):
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow_db?schema=public"
   PORT=5000
   JWT_SECRET="taskflow_super_secret_jwt_key_2026"
   JWT_EXPIRES_IN="15m"
   JWT_REFRESH_SECRET="taskflow_super_secret_refresh_jwt_key_2026"
   JWT_REFRESH_EXPIRES_IN="7d"
   CORS_ORIGIN="http://localhost:3000"
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run Prisma database migrations to apply the schema:
   ```bash
   npx prisma db push
   ```
5. Generate the Prisma Client:
   ```bash
   npx prisma generate
   ```
6. Start the API Gateway:
   ```bash
   npm run start:dev
   ```
The backend server runs on `http://localhost:5000`. Swagger API docs are accessible at `http://localhost:5000/api/docs`.

### Step 4: Configure Frontend Client
1. Open a new terminal in the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environments if needed. (By default, the client talks to `http://localhost:5000`).
4. Start Next.js development server:
   ```bash
   npm run dev
   ```
Open `http://localhost:3000` in your web browser.

---

## 🛠️ API Documentation

The REST endpoints can be fully evaluated via the Swagger UI at `http://localhost:5000/api/docs`.

### Primary Endpoints
* **Authentication**: `/auth/register` (POST), `/auth/login` (POST), `/auth/refresh` (POST), `/auth/me` (GET)
* **Tasks**: `/tasks` (GET/POST), `/tasks/:id` (GET/PATCH/DELETE), `/tasks/:id/restore` (POST), `/tasks/:id/duplicate` (POST), `/tasks/bulk-delete` (POST), `/tasks/bulk-update-status` (POST)
* **Comments**: `/comments/tasks/:taskId` (GET/POST), `/comments/:id` (DELETE)
* **Notifications**: `/notifications` (GET), `/notifications/:id/read` (PATCH), `/notifications/read-all` (POST)
* **Users**: `/users` (GET), `/users/:id/role` (PATCH - Admin only)

---

## 🚀 Deployment Config

* **Frontend**: Deployable to **Vercel** or **Railway**. Set `NEXT_PUBLIC_API_URL` to your backend domain.
* **Backend**: Deployable to **Railway** or **Render**. Ensure environment secrets correspond to production PostgreSQL.
* **Database**: Set up PostgreSQL on **Supabase** or **Neon** and update `DATABASE_URL`.

---

**Developed by MOHIT SWARNKAR**

© 2026 MOHIT SWARNKAR. All rights reserved.
