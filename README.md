# OpsDesk – Cloud Operations & Incident Management Platform

**OpsDesk** is a full-stack MERN (MongoDB, Express, React, Node.js) cloud operations and incident management platform adapted from the open-source [Incidex](https://github.com/Sohxmdv/incidex) project.

**Repository:** [https://github.com/PriteshMantri03/OpsDesk](https://github.com/PriteshMantri03/OpsDesk)

---

## Purpose

OpsDesk provides engineering and operations teams with a structured workflow to manage production incidents from report to resolution:
- **Centralized incident reporting and tracking** with severity, category, tags, and lifecycle states.
- **Incident assignment and status management** with `resolvedAt` and `closedAt` lifecycle timestamps.
- **Team and user management** for organizing responders and administering workspace access.
- **Role-based access control (RBAC)** across `admin`, `manager`, `engineer`, and `viewer` roles.
- **Collaboration through incident comments** directly on incident detail pages.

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
- [Testing & Verification](#testing--verification)
- [Known Limitations](#known-limitations)
- [Attribution](#attribution)

---

## Implemented Features

### Authentication & Authorization
- User registration (`POST /api/auth/register`, defaulting to the `engineer` role) and login (`POST /api/auth/login`).
- JWT Bearer authentication with session persistence via `localStorage` (`incidex_token`) and `/api/auth/me` session bootstrapping. This preserves current behavior but leaves tokens accessible to JavaScript in the event of XSS; a future security change should migrate to short-lived access tokens with Secure, HttpOnly, SameSite cookies and appropriate CSRF protections.
- Logout support and protected route guards (`ProtectedRoute`, `RoleProtectedRoute`).
- Four RBAC roles: `admin`, `manager`, `engineer`, and `viewer`.

### Dashboard
- Live **Open Incidents** and **Critical Open** KPI cards.
- **Assigned to Me** incident list widget with click-through navigation to incident details (`/incidents/:id`).

### Incident Management
- **Create Incidents (`/incidents/new`):** Title, description, priority, category, optional team, optional assignee, and tags.
- **List, Filter & Search (`/incidents`):** Paginated table with URL-persisted `status`, `priority`, `search`, and `page` parameters; clearable Status and Priority filters; and server-side search across `title`, `reporter` (`firstName`, `lastName`, `email`), and exact MongoDB `_id`.
- **Incident Details (`/incidents/:id`):**
  - Inline editing of `title`, `description`, `category`, and `tags` (`admin`, `manager`, `engineer`).
  - Inline status updates (`open`, `in_progress`, `on_hold`, `resolved`, `closed`).
  - Inline user assignment and reassignment (`admin`, `manager`).
  - Comment creation and chronological comment thread display.

### Admin Management (`admin` role only)
- **Users Management (`/users`):** View all users (name, email, role, active status), update user roles, and deactivate/reactivate accounts (with self-demotion and self-deactivation guards).
- **Teams Management (`/teams`):** Create, edit, and delete teams (blocked by backend if incidents still reference the team), assign team leads, and add/remove team members.

### Backend Security Hardening
- `helmet` security headers and `1mb` JSON body size limit.
- Central startup validation for a strong, non-placeholder `JWT_SECRET`, MongoDB URI, and production HTTPS `CLIENT_ORIGIN`; validation errors never include secret values.
- `express-rate-limit` on all API requests (default 600 per 15 minutes), API write methods (default 120 per 15 minutes), and stricter `/api/auth/register` and `/api/auth/login` endpoints (default 15 per 15 minutes); limits return HTTP `429` and can be configured with `API_RATE_LIMIT_MAX`, `API_WRITE_RATE_LIMIT_MAX`, and `AUTH_RATE_LIMIT_MAX`.
- Email normalization (`trim().toLowerCase()`), email format validation, and minimum 8-character password enforcement.
- Inactive user login rejection (`403`) and duplicate email conflict handling (`409`).
- ObjectId, enum, active-assignee, positive-integer pagination, and maximum 100-item page-size validation across incident operations.
- Role-appropriate user response projections that exclude password hashes and unnecessary account metadata.
- RBAC enforcement on `PATCH /api/incidents/:id` (blocking `viewer` edits).
- Centralized malformed-JSON (`400`), `404`, and global error handlers without leaking stack traces.

---

## Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router v7, TanStack React Query v5, Axios, Lucide React |
| **Backend** | Node.js (CommonJS), Express 5, Mongoose 9, `jsonwebtoken`, `bcryptjs`, `helmet`, `express-rate-limit`, `cors`, `cookie-parser`, `dotenv` |
| **Database** | MongoDB (Atlas or Local) |
| **Tooling** | ESLint 10, Nodemon, Node.js built-in test runner (`node:test`) |

---

## Architecture

- **Frontend (`frontend/src/`):** Feature-based modular SPA separating `api/` wrappers, TanStack Query `hooks/`, UI `components/`, `pages/`, `layouts/`, and `routes/`. `AuthContext` manages user session state, while `apiClient` (`src/lib/axios.js`) attaches `Authorization: Bearer <token>` and clears the token on `401` responses.
- **Backend (`backend/src/`):** Layered Express REST API separating `server.js` (startup & DB connection), `app.js` (security middleware, CORS, routing, error handling), `middleware/authMiddleware.js` (`protect`, `authorize`), `routes/`, `controllers/`, and `models/` (`User`, `Team`, `Incident`, `Comment`).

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
Express REST API (Helmet -> CORS -> Rate Limit -> Auth/RBAC -> Controllers)
        │
        ▼
MongoDB (Mongoose Models)
```

---

## Project Structure

```text
OpsDesk/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── controllers/     (authController, commentController, incidentController, teamController, userController)
│   │   ├── middleware/      (authMiddleware)
│   │   ├── models/          (Comment, Incident, Team, User, index)
│   │   ├── routes/          (authRoutes, commentRoutes, incidentRoutes, teamRoutes, userRoutes)
│   │   └── utils/           (constants, generateToken)
│   └── tests/
│       └── security.test.js
└── frontend/
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/      (layout/, shared/, ui/)
        ├── contexts/        (authContext.jsx)
        ├── features/        (auth/, dashboard/, incidents/, teams/, users/)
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
- MongoDB (MongoDB Atlas or local MongoDB)

### Installation
```bash
git clone https://github.com/PriteshMantri03/OpsDesk.git
cd OpsDesk

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)
Create `backend/.env` based on [backend/.env.example](backend/.env.example) using your own local values:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

Replace the example MongoDB URI and JWT secret with deployment-specific values before starting the backend. `JWT_SECRET` must be a non-placeholder value of at least 32 characters. In production, `CLIENT_ORIGIN` must be a valid HTTPS origin without a path.

Optional API rate-limit overrides:

```env
API_RATE_LIMIT_MAX=600
API_WRITE_RATE_LIMIT_MAX=120
AUTH_RATE_LIMIT_MAX=15
```

### Frontend (`frontend/.env`, optional)
If omitted, `frontend/src/lib/axios.js` defaults to `http://localhost:5000/api`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## MongoDB Setup & First Admin User

1. Configure `MONGO_URI` in `backend/.env` to point to your MongoDB Atlas cluster or local MongoDB instance.
2. Note: `backend/src/server.js` sets `dns.setServers(["8.8.8.8", "8.8.4.4"])` at startup to prevent `mongodb+srv://` DNS SRV resolution issues on some Windows networks.
3. Start both servers and register your first account at `http://localhost:5173/register`. Public registration assigns the `"engineer"` role by default.
4. To access admin routes (`/users`, `/teams`), promote that first user's `role` field to `"admin"` in MongoDB (via Atlas Data Explorer or `mongosh`), then log out and log back in.

---

## Running the Application

Start the backend (`backend/`):
```bash
npm run dev      # development server with nodemon
# or
npm start        # production node src/server.js
```

Start the frontend (`frontend/`):
```bash
npm run dev      # Vite dev server at http://localhost:5173
```

---

## API Endpoints

All endpoints except `/`, `/api/auth/register`, and `/api/auth/login` require `Authorization: Bearer <token>`.

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /` | Public | Backend health check |
| **Auth** | `POST /api/auth/register` | Public (rate-limited) | Register user (`engineer` default) |
| **Auth** | `POST /api/auth/login` | Public (rate-limited) | Authenticate and return JWT |
| **Auth** | `GET /api/auth/me` | Authenticated | Get current user profile |
| **Incidents** | `POST /api/incidents` | `admin`, `manager`, `engineer` | Create incident |
| **Incidents** | `GET /api/incidents` | Authenticated | List incidents (`status`, `priority`, `assignee`, `search`, `page`, `limit`) |
| **Incidents** | `GET /api/incidents/:id` | Authenticated | Get single incident |
| **Incidents** | `PATCH /api/incidents/:id` | `admin`, `manager`, `engineer` | Update `title`, `description`, `category`, `tags` |
| **Incidents** | `PATCH /api/incidents/:id/status` | `admin`, `manager`, `engineer` | Update lifecycle `status` |
| **Incidents** | `PATCH /api/incidents/:id/assign` | `admin`, `manager` | Assign incident (`{ assigneeId }`) |
| **Incidents** | `DELETE /api/incidents/:id` | `admin`, `manager` | Delete incident |
| **Comments** | `POST /api/incidents/:incidentId/comments` | Authenticated | Add comment to incident |
| **Comments** | `GET /api/incidents/:incidentId/comments` | Authenticated | List comments for incident |
| **Comments** | `PATCH /api/comments/:id` | Author only | Edit comment |
| **Comments** | `DELETE /api/comments/:id` | Author, `admin`, `manager` | Delete comment |
| **Teams** | `GET /api/teams` | Authenticated | List all teams |
| **Teams** | `GET /api/teams/:id` | Authenticated | Get single team |
| **Teams** | `POST /api/teams` | `admin` | Create team |
| **Teams** | `PATCH /api/teams/:id` | `admin` | Update team `name`, `description`, `lead` |
| **Teams** | `PATCH /api/teams/:id/members` | `admin` | Add team member (`{ userId }`) |
| **Teams** | `DELETE /api/teams/:id/members/:userId` | `admin` | Remove team member |
| **Teams** | `DELETE /api/teams/:id` | `admin` | Delete team (blocked if incidents reference it) |
| **Users** | `GET /api/users` | Authenticated | List users (`role`, `isActive`) |
| **Users** | `GET /api/users/:id` | Authenticated | Get single user |
| **Users** | `PATCH /api/users/:id/role` | `admin` | Change user role |
| **Users** | `PATCH /api/users/:id/deactivate` | `admin` | Deactivate user |
| **Users** | `PATCH /api/users/:id/reactivate` | `admin` | Reactivate user |

---

## Authentication & Role Permissions

| Role | Incidents | Comments | Teams & Users |
| :--- | :--- | :--- | :--- |
| **`admin`** | Create, view, edit, status, assign, delete | Create, edit own, delete any | Full team & user management |
| **`manager`** | Create, view, edit, status, assign, delete | Create, edit own, delete any | Read-only (`GET`) |
| **`engineer`** | Create, view, edit, status | Create, edit/delete own | Read-only (`GET`) |
| **`viewer`** | View only | Create, edit/delete own | Read-only (`GET`) |

---

## Testing & Verification

### Commands
```bash
# Frontend (from frontend/)
npm run lint     # ESLint
npm run build    # Production Vite build

# Backend (from backend/)
npm test         # Security & RBAC test suite (node --test tests/*.test.js)
```

### Verified Results
- **Frontend ESLint (`npm run lint`):** Passed (`0` errors, `0` warnings).
- **Frontend Production Build (`npm run build`):** Passed (`1947` modules built to `frontend/dist/`).
- **Backend Syntax Checks (`node -c` across `backend/src/**/*.js` and `backend/tests/**/*.js`):** Passed.
- **Backend Automated Security Tests (`npm test`):** Tests cover Helmet headers, malformed JSON, registration/login validation, RBAC, bounded incident pagination, user response projections, startup environment validation, and API/auth rate limiting.
  - *Note:* Backend tests use mocked Mongoose model methods (`User`, `Incident`, `Comment`) against the Express app and do not represent full live MongoDB end-to-end automated testing.

---

## Known Limitations

- **JWT stored in `localStorage`:** Tokens are accessible to client-side scripts in the event of an XSS vulnerability. Authentication remains bearer-token based for compatibility; plan a future migration to Secure, HttpOnly, SameSite cookies with CSRF protections.
- **No token revocation before expiry:** Issued JWTs remain valid until `JWT_EXPIRES_IN`, though `protect` verifies `user.isActive` against MongoDB on each request.
- **In-memory rate limiter:** `express-rate-limit` uses its default in-memory store, which resets on server restart and does not share state across multiple instances.
- **UI-only attachment upload:** `AttachmentUpload` on `CreateIncidentForm` manages selected file metadata in local UI state only; files are not uploaded or persisted, and `IncidentDetailsPage` does not render `attachments`.
- **Placeholder pages & stubs:** `AnalyticsPage`, `ProfilePage`, and `SettingsPage` render empty-state placeholders; `DashboardPage` KPIs for *Avg. Time to Acknowledge*, *SLA Compliance*, and `ActivityFeed` are UI stubs with no backend data sources.
- **Missing UI controls for existing backend endpoints:** `DELETE /api/incidents/:id`, `PATCH /api/comments/:id`, and `DELETE /api/comments/:id` have no frontend UI controls; `IncidentMetaCard` displays `Team` as read-only and does not support clearing `Assignee` back to `null`.
- **Team-User sync & cascade deletion:** `teamController` (`addTeamMember` / `removeTeamMember`) updates `Team.members` without syncing `User.team`, and `deleteIncident` does not cascade-delete associated `Comment` documents.
- **Topbar buttons:** Search and Notifications buttons in `Topbar` have no handlers wired in `AppLayout`.

---

## Attribution

- **Upstream Attribution:** OpsDesk is adapted from **Incidex** by **Soham Dave** ([https://github.com/Sohxmdv/incidex](https://github.com/Sohxmdv/incidex)).
- **License Note:** No standalone `LICENSE` file is included in the repository; all rights and licensing terms remain subject to the original upstream repository.
