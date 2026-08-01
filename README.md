# TaskFlow Pro 🚀

**TaskFlow Pro** is an enterprise-grade, production-ready, full-stack Task & Project Management SaaS platform built using the MERN stack. Designed with a clean MVC Clean Architecture backend and a modern glassmorphic Next.js frontend, this application provides teams with real-time updates, security protection, and rich analytics widgets.

**Developed by MOHIT SWARNKAR**

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Next.js Frontend Client              │
│  (React 19, Zustand, Framer Motion, Recharts, Tailwind)│
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
      (REST HTTP APIs)            (Socket.IO WebSockets)
             │                           │
┌────────────▼───────────────────────────▼───────────────┐
│                    Express.js MVC API                  │
│       (Helmet, Winston, rate-limits, validation)       │
└──────────────────────────┬─────────────────────────────┘
                           │
                     (Mongoose ODM)
                           │
 ┌─────────────────────────▼─────────────────────────────┐
 │                    MongoDB Database                    │
 │    (Local Instance / Atlas Cloud, structured indexes)  │
 └───────────────────────────────────────────────────────┘
```

---

## ⚡ Key Features

*   **JWT Multi-Token Authentication**: Features registration, login with password hashing, secure token refresh flow (Access/Refresh Tokens), email verification, forgot/reset password pages, and role-based permissions (Admin / User).
*   **Tasks Board View Modes**: Exposes 4 distinct layouts for tracking sprint backlogs:
    *   **Kanban Board with Drag & Drop**: Fully interactive sprint board with HTML5 Drag & Drop capability to quickly transition task statuses.
    *   **Interactive Month Calendar**: Pure React month grid displaying task deadlines as colored, clickable pills. Allows clicking empty dates to create a task with pre-filled due date!
    *   **Compact List View**: Streamlined row cards focusing on descriptions, categories, assignees, and quick controls.
    *   **Tabular Table View**: Structured data table showing sorting indexes, status colors, priority tags, and row actions.
*   **Task Management (CRUD+)**: Pagination, sorting, filter mappings, labels/tags, soft deletion (trash bin), duplicating, and bulk status/delete actions.
*   **Project & Team Spaces**: Create workspaces, invite teammates via email, assign members to tasks, and filter dashboard and task consoles per project.
*   **Profile Settings Panel**: Integrated form system using React Hook Form + Zod for:
    *   **Profile Edits**: Change display name, phone, and upload/crop profile avatar pictures (Multer + Cloudinary / Local storage upload).
    *   **Account Security**: Change account password securely.
*   **Nodemailer Integration**: Automatically sends system emails for account verification, password resets, and team workspace invitations.
*   **Robust Security Shield**: Pre-configured Helmet headers, Express rate-limiters, MongoDB Query Sanitization, and CORS options.
*   **Automated Testing Suite**: Full API integration testing suite using Jest & Supertest to verify server performance.
*   **Swagger API Playground**: Automatic endpoint documentation sandbox available at `/api-docs`.

---

## 📂 Project Structure

```
taskflow-pro/
├── README.md                   # Global System Manual
├── docker-compose.yml          # Container configuration (MongoDB)
├── server.js (Root)            # Connection verification helper
├── backend/                    # Express.js REST API
│   ├── config/                 # DB, Swagger, Email, and Upload Configs
│   ├── controllers/            # Request Handlers (Auth, User, Task, Project, Comment)
│   ├── middleware/             # Auth JWT, RBAC, Validation & Error Catchers
│   ├── models/                 # Mongoose Schemas (User, Task, Project, Comment, Alert)
│   ├── routes/                 # Express Endpoint Routers
│   ├── services/               # Nodemailer & Cloudinary Uplink Engines
│   ├── validators/             # express-validator Rules
│   ├── utils/                  # Winston logger, custom ApiError, and ApiResponse helpers
│   ├── uploads/                # Local attachment uploads fallback
│   ├── logs/                   # System error and combined log files
│   ├── app_test_instance.js    # Port-free Express App setup for Supertest
│   ├── test/                   # Jest API integration tests
│   └── server.js               # Express Server & Socket.io bootstrapper
└── frontend/                   # Next.js 16 Client App
    ├── src/
    │   ├── app/                # Next.js App Router (Dashboard, Tasks, Projects, Settings, Verify Email)
    │   ├── components/         # Glassmorphic UI (Sidebar, Header, Cards)
    │   ├── store/              # Zustand Stores (Auth, Task, Project)
    │   └── lib/                # Axios instance with Interceptors
    └── package.json
```

---

## 🔧 Installation & Setup

### Prerequisites
*   Node.js v20+
*   NPM or PNPM
*   MongoDB installed locally and running on port `27017`

### Step 1: Start MongoDB
Ensure MongoDB is running locally. Connection target:
`mongodb://127.0.0.1:27017/taskflowpro`

### Step 2: Configure Environment Variables

Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflowpro
ACCESS_TOKEN_SECRET=taskflow_access_super_secret_key_2026
ACCESS_TOKEN_EXPIRY=1h
REFRESH_TOKEN_SECRET=taskflow_refresh_super_secret_key_2026
REFRESH_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:3000

# Optional Email Configuration (Nodemailer defaults to Ethereal mock in dev)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
FROM_EMAIL="TaskFlow Pro" <noreply@taskflowpro.com>

# Optional Upload Configuration (Defaults to Local Storage fallback)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Create `frontend/.env`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Step 3: Run the Application

#### Start Backend:
```bash
cd backend
npm install
npm run dev
```

#### Start Frontend:
```bash
cd frontend
npm install
npm run dev
```

Visit the application at `http://localhost:3000`.
Access Swagger API Docs at `http://localhost:5000/api-docs`.

---

## 🧪 Testing Backend APIs
We use **Jest** and **Supertest** for testing our backend routes.

To run the automated test suite, ensure MongoDB is active, then execute:
```bash
cd backend
npm run test
```

---

## 🚀 Deployment Guide

### Database (MongoDB Atlas)
1.  Create an account on MongoDB Atlas.
2.  Deploy a free Shared cluster.
3.  Whitelist client IP addresses and configure database users.
4.  Copy the connection string and supply it as `MONGO_URI`.

### Backend (Render / Heroku)
1.  Connect your repository to Render.
2.  Deploy as a **Web Service**.
3.  Set build command: `npm install`
4.  Set start command: `node server.js`
5.  Load all environment variables.

### Frontend (Vercel)
1.  Link your repository in Vercel.
2.  Deploy as a **Next.js Project** (Root directory: `frontend`).
3.  Provide `NEXT_PUBLIC_API_URL` pointing to your deployed backend URL.
