# Incidex – From Report to Resolution

Incidex is a full-stack MERN (MongoDB, Express, React, Node.js) Incident Management Platform designed to manage the incident lifecycle—from reporting, triage, and assignment to collaboration and resolution—with JWT authentication and Role-Based Access Control (RBAC).

---

## Table of Contents

- [Implemented Features](#implemented-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites & Local Setup](#prerequisites--local-setup)
- [Environment Variables](#environment-variables)
- [MongoDB Setup & First Admin User](#mongodb-setup--first-admin-user)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Authentication & Role Permissions](#authentication--role-permissions)
- [Testing & Build Commands](#testing--build-commands)
- [Known Limitations & Incomplete Features](#known-limitations--incomplete-features)
- [Attribution & License](#attribution--license)

---

## Implemented Features

### Authentication & Authorization
- User registration (`POST /api/auth/register`, defaults to `engineer` role) and login (`POST /api/auth/login`)
- JWT Bearer authentication with session persistence via `localStorage` (`incidex_token`) and `/api/auth/me` bootstrap
- Logout support
- Protected routes (`ProtectedRoute`) and admin-only route guarding (`RoleProtectedRoute`)
- Backend RBAC middleware (`protect`, `authorize`)

### Dashboard
- Live **Open Incidents** count and **Critical Open** count KPI cards
- **Assigned to Me** incident list widget with click-through navigation to incident details (`/incidents/:id`)
- TanStack React Query data fetching with loading and error states

### Incident Management
- Create incidents (`/incidents/new`) with title, description, priority, category, optional team, optional assignee, and tags
- Paginated incident list (`/incidents`) with URL-persisted `status`, `priority`, `search`, and `page` query parameters
- Clearable status and priority filter dropdowns
- Server-side search across incident `title`, `reporter` (`firstName`, `lastName`, `email`), and full MongoDB `_id`
- Incident details view (`/incidents/:id`) with:
  - Inline editing of `title`, `description`, `category`, and `tags` (for `admin`, `manager`, `engineer`)
  - Inline status updates (`open`, `in_progress`, `on_hold`, `resolved`, `closed`) with `resolvedAt` / `closedAt` timestamps
  - Inline user assignment/reassignment (for `admin`, `manager`)
  - Incident comments thread (create and view comments)

### Admin Management (`admin` role only)
- **Users Management (`/users`):** List all users with name, email, role, and active status; update user roles; deactivate and reactivate accounts (with self-demotion and self-deactivation guards)
- **Teams Management (`/teams`):** List teams; create, edit, and delete teams (blocked by backend if incidents still reference the team); add and remove team members
- Admin-only **Teams** and **Users** navigation links in the sidebar

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router v7, TanStack React Query v5, Axios, Lucide React |
| **Backend** | Node.js (CommonJS), Express 5, Mongoose 9, `jsonwebtoken`, `bcryptjs`, `cors`, `cookie-parser`, `dotenv` |
| **Database** | MongoDB (Atlas or Local) |
| **Tooling** | ESLint 10, Nodemon |

---

## Architecture

### Backend (`backend/src/`)
Follows a layered Express architecture:
- `server.js` loads environment variables, registers Mongoose schemas (`src/models/index.js`), connects to MongoDB (`src/config/db.js`), and binds the HTTP server.
- `app.js` configures CORS (`CLIENT_ORIGIN`), JSON body parsing, cookie parsing, `/api/*` route modules, and the root health check (`GET /`).
- `routes/` maps HTTP endpoints to `protect` / `authorize` middleware (`src/middleware/authMiddleware.js`) and `controllers/`.
- `models/` defines Mongoose schemas (`User`, `Team`, `Incident`, `Comment`) and password-hashing hooks.

### Frontend (`frontend/src/`)
Follows a feature-based architecture:
- `routes/` (`AppRouter.jsx`, `ProtectedRoute.jsx`, `RoleProtectedRoute.jsx`) manages public, authenticated, and role-gated routes.
- `contexts/authContext.jsx` manages authenticated `user` state, `login`, `register`, `logout`, and `/api/auth/me` session bootstrapping.
- `lib/axios.js` configures `apiClient` with a request interceptor attaching `Authorization: Bearer <token>` and a response interceptor clearing `incidex_token` on `401`.
- `features/` groups domain modules (`auth`, `dashboard`, `incidents`, `teams`, `users`) into `api/` wrappers, React Query `hooks/`, and UI `components/`.

```text
React Pages & Components
        │
        ▼
Feature Hooks (TanStack React Query)
        │
        ▼
Axios API Layer (src/lib/axios.js)
        │
        ▼
Express REST API (middleware -> controllers)
        │
        ▼
MongoDB (Mongoose Models)
```

---

## Project Structure

```text
incidex-main/
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── commentController.js
│       │   ├── incidentController.js
│       │   ├── teamController.js
│       │   └── userController.js
│       ├── middleware/
│       │   └── authMiddleware.js
│       ├── models/
│       │   ├── Comment.js
│       │   ├── Incident.js
│       │   ├── Team.js
│       │   ├── User.js
│       │   └── index.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── commentRoutes.js
│       │   ├── incidentRoutes.js
│       │   ├── teamRoutes.js
│       │   └── userRoutes.js
│       └── utils/
│           ├── constants.js
│           └── generateToken.js
└── frontend/
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        │   ├── layout/      (Sidebar, SidebarItem, Topbar)
        │   ├── shared/      (EmptyState, PageHeader)
        │   └── ui/          (Badge, Pagination, SearchInput, Select)
        ├── contexts/
        │   └── authContext.jsx
        ├── features/
        │   ├── auth/api/
        │   ├── dashboard/   (components, hooks)
        │   ├── incidents/   (api, components, hooks, constants.js)
        │   ├── teams/       (api, hooks)
        │   └── users/       (api, hooks)
        ├── layouts/         (AppLayout, AuthLayout)
        ├── lib/             (axios.js, queryClient.js)
        ├── pages/           (Dashboard, Incidents, IncidentDetails, CreateIncident, Login, Register, Users, Teams, Analytics, Profile, Settings, Unauthorized, NotFound)
        └── routes/          (AppRouter, ProtectedRoute, RoleProtectedRoute)
```

---

## Prerequisites & Local Setup

### Prerequisites
- Node.js 20+
- npm
- MongoDB (MongoDB Atlas cluster or local MongoDB instance)

### Installation
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)
Create `backend/.env` based on [backend/.env.example](backend/.env.example) using your own values:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### Frontend (`frontend/.env`, optional)
If omitted, `frontend/src/lib/axios.js` defaults to `http://localhost:5000/api`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## MongoDB Setup & First Admin User

1. Set `MONGO_URI` in `backend/.env` to a valid MongoDB Atlas or local connection string.
2. Note: `backend/src/server.js` configures `dns.setServers(["8.8.8.8", "8.8.4.4"])` at startup to avoid `mongodb+srv://` DNS resolution failures on some Windows networks.
3. Start the backend and frontend, then register your first account via `http://localhost:5173/register` (or `POST /api/auth/register`). Public registration always assigns the default `"engineer"` role.
4. To access admin-only features (`/users`, `/teams`, role management), promote that first user's `role` field to `"admin"` directly in MongoDB (e.g., via MongoDB Atlas Data Explorer or `mongosh`), then log out and log back in.

---

## Running the Application

Start the backend (from `backend/`):
```bash
npm run dev      # development with nodemon
# or
npm start        # production node src/server.js
```

Start the frontend (from `frontend/`):
```bash
npm run dev      # Vite dev server at http://localhost:5173
```

---

## API Endpoints

All endpoints except `/`, `/api/auth/register`, and `/api/auth/login` require `Authorization: Bearer <token>`.

### Health Check
- `GET /` — API health status

### Auth (`/api/auth`)
- `POST /api/auth/register` — Public. Register user (`{ firstName, lastName, email, password }`); assigns `engineer` role.
- `POST /api/auth/login` — Public. Authenticate (`{ email, password }`); returns JWT and user profile.
- `GET /api/auth/me` — Private. Returns currently authenticated user.

### Incidents (`/api/incidents`)
- `POST /api/incidents` — `admin`, `manager`, `engineer`. Create incident.
- `GET /api/incidents` — All authenticated roles. List incidents with `status`, `priority`, `assignee`, `search`, `page`, `limit`.
- `GET /api/incidents/:id` — All authenticated roles. Get incident details.
- `PATCH /api/incidents/:id` — Authenticated (`protect` only; see Known Limitations). Update `title`, `description`, `category`, `tags`.
- `PATCH /api/incidents/:id/status` — `admin`, `manager`, `engineer`. Update lifecycle `status`.
- `PATCH /api/incidents/:id/assign` — `admin`, `manager`. Assign incident (`{ assigneeId }`).
- `DELETE /api/incidents/:id` — `admin`, `manager`. Delete incident.

### Comments (`/api`)
- `POST /api/incidents/:incidentId/comments` — All authenticated roles. Add comment.
- `GET /api/incidents/:incidentId/comments` — All authenticated roles. List comments for an incident.
- `PATCH /api/comments/:id` — Author only (enforced in controller). Edit comment.
- `DELETE /api/comments/:id` — Author, `admin`, or `manager` (enforced in controller). Delete comment.

### Teams (`/api/teams`)
- `GET /api/teams` — All authenticated roles. List teams.
- `GET /api/teams/:id` — All authenticated roles. Get single team.
- `POST /api/teams` — `admin` only. Create team.
- `PATCH /api/teams/:id` — `admin` only. Update team `name`, `description`, `lead`.
- `PATCH /api/teams/:id/members` — `admin` only. Add member (`{ userId }`).
- `DELETE /api/teams/:id/members/:userId` — `admin` only. Remove member.
- `DELETE /api/teams/:id` — `admin` only. Delete team (blocked if incidents reference it).

### Users (`/api/users`)
- `GET /api/users` — All authenticated roles. List users (supports `role`, `isActive`).
- `GET /api/users/:id` — All authenticated roles. Get single user.
- `PATCH /api/users/:id/role` — `admin` only. Update user role.
- `PATCH /api/users/:id/deactivate` — `admin` only. Deactivate user.
- `PATCH /api/users/:id/reactivate` — `admin` only. Reactivate user.

---

## Authentication & Role Permissions

| Role | Incidents | Comments | Teams & Users |
| :--- | :--- | :--- | :--- |
| **admin** | Create, view, edit, status, assign, delete | Create, edit own, delete any | Full team & user management |
| **manager** | Create, view, edit, status, assign, delete | Create, edit own, delete any | Read-only (`GET`) |
| **engineer** | Create, view, edit, status | Create, edit/delete own | Read-only (`GET`) |
| **viewer** | View *(note: `PATCH /api/incidents/:id` currently lacks `authorize`)* | Create, edit/delete own | Read-only (`GET`) |

---

## Testing & Build Commands

### Frontend (`frontend/`)
```bash
npm run lint     # Run ESLint across src/
npm run build    # Build production bundle to frontend/dist/
npm run preview  # Preview production build locally
```

### Backend (`backend/`)
```bash
npm test         # Placeholder only ("Error: no test specified") — no automated test suite exists yet
```

---

## Known Limitations & Incomplete Features

- **Placeholder Pages:** `AnalyticsPage`, `ProfilePage`, and `SettingsPage` render empty-state placeholders with no backend endpoints.
- **Dashboard Placeholders:** `Avg. Time to Acknowledge`, `SLA Compliance`, and `ActivityFeed` on `DashboardPage` are UI stubs (`"—"` / `"Coming soon"`).
- **File Attachments:** `AttachmentUpload` on `CreateIncidentForm` is UI-only; files are not uploaded or persisted, and `IncidentDetailsPage` does not render `attachments`.
- **Missing Incident/Comment UI Actions:** Backend endpoints exist for `DELETE /api/incidents/:id`, `PATCH /api/comments/:id`, and `DELETE /api/comments/:id`, but have no frontend UI controls.
- **Team Reassignment & Unassignment:** `IncidentMetaCard` displays `Team` as read-only, and assignee cannot be cleared back to `null` via the UI.
- **Backend Gaps:**
  - `PATCH /api/incidents/:id` lacks `authorize(...)` RBAC middleware.
  - `teamController` (`addTeamMember` / `removeTeamMember`) updates `Team.members` without syncing `User.team`.
  - `deleteIncident` does not cascade-delete associated `Comment` documents.
  - `loginUser` does not check `user.isActive` before issuing a token (though `protect` blocks deactivated users on subsequent requests).
  - No rate limiting, `helmet`, or password-length validation on backend auth routes.
- **Case-Sensitive Import Path:** Several frontend files import `../contexts/AuthContext` while the file on disk is `frontend/src/contexts/authContext.jsx`; this works on Windows but will fail on case-sensitive filesystems (Linux/Docker) unless normalized.
- **No Automated Tests:** Neither `backend/` nor `frontend/` has unit or integration tests yet.

---

## Attribution & License

- **Original Upstream Author:** **Soham Dave** — GitHub: [https://github.com/Sohxmdv](https://github.com/Sohxmdv)
- **License:** MIT License
