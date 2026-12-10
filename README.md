# Project Verification & Evaluation Portal

A full-stack **Stateless Frontend + Backend** application for student project submissions, faculty verification, grading, and Excel reporting.

---

## Architecture Overview

```text
USER
  │
  ▼
FRONTEND (React + Vite)  ── Presentation Layer
  │  Centralized HTTP client (frontend/src/services/)
  ▼
BACKEND API (Express)    ── Application, Validation & Auth Layer
  │  Routes -> Middleware -> Controllers -> Services -> Repositories
  ▼
MONGODB ATLAS            ── Persistent Data Layer
```

### Stateless Design
- **No server-side sessions**: Authentication uses signed Bearer JWTs (`Authorization: Bearer <token>`).
- **No shared in-memory workflow state**: Every API request contains all required credentials and parameters and is independently processable across horizontally scaled server instances.
- **Per-request file buffering**: Uploads use Multer `memoryStorage` and persist artifacts directly in MongoDB (no local disk dependency).

---

## Project Structure

```text
project_review-main/
├── frontend/
│   ├── public/                   # Static assets (logo.jpg)
│   ├── src/
│   │   ├── assets/               # Bundled assets
│   │   ├── components/           # Reusable UI components (Header, Navbar, Sidebar, PrivateRoute)
│   │   ├── config/               # Public frontend configuration (VITE_API_URL, upload limits)
│   │   ├── context/              # React AuthContext (session token & user state)
│   │   ├── hooks/                # Custom hooks (useAuth)
│   │   ├── layouts/              # Page layout wrappers (MainLayout)
│   │   ├── pages/                # Route views (Login, Register, StudentDashboard, TeacherDashboard, ProjectDetails)
│   │   ├── services/             # Centralized Axios API client, authService, projectService
│   │   ├── styles/               # Global CSS (index.css, App.css)
│   │   ├── utils/                # Client-side file helpers and formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example              # Public frontend environment template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/               # Environment loader & MongoDB connection manager
│   │   ├── controllers/          # Thin HTTP request/response handlers
│   │   ├── exceptions/           # Custom HTTP/domain error classes (AppError)
│   │   ├── middleware/           # Auth, RBAC, CORS, security headers, rate limiting, logging, Multer, error handling
│   │   ├── models/               # Mongoose schemas (User, Project)
│   │   ├── repositories/         # Data-access layer (userRepository, projectRepository)
│   │   ├── routes/               # Express route definitions
│   │   ├── services/             # Business logic (auth, projects, Excel export, uploads)
│   │   ├── utils/                # JWT helpers, batch normalizer, logger, Cloudinary helper
│   │   ├── validators/           # Request input validation and sanitization
│   │   ├── app.js                # Express app factory
│   │   └── server.js             # HTTP server entrypoint
│   ├── tests/                    # Automated unit and stateless HTTP integration tests
│   ├── .env.example              # Backend environment template
│   └── package.json
│
├── docs/
│   ├── DEPLOYMENT_GUIDE.md
│   └── PERFORMANCE_FIXES.md
├── .env.example
├── .gitignore
├── package.json                  # Root orchestration scripts
├── render.yaml                   # Render backend deployment manifest
├── vercel.json                   # Vercel frontend deployment manifest
└── README.md
```

---

## Installation

Install root, backend, and frontend dependencies:

```bash
npm install
npm run install:all
```

Or install each application independently:

```bash
npm --prefix backend install
npm --prefix frontend install
```

---

## Environment Configuration

### Backend (`backend/.env` or root `.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<db>?retryWrites=true&w=majority
JWT_SECRET=your_strong_secret
JWT_EXPIRES_IN=30d
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

> **Security rule:** Never place database URIs, `JWT_SECRET`, or private keys inside `frontend/.env` or `VITE_*` variables.

---

## Running the Applications

### Run Separately
```bash
# Terminal 1 - Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 - Frontend App (http://localhost:5173)
npm run dev:frontend
```

### Run Together from Root
```bash
npm run dev
```

### Build & Test
```bash
# Run backend automated tests
npm test

# Build frontend production bundle
npm run build
```

---

## API Endpoint Reference

| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Backend health and uptime check |
| `POST` | `/api/users/register` | Public (Rate-limited) | Register user & return JWT |
| `POST` | `/api/users/login` | Public (Rate-limited) | Authenticate user & return JWT |
| `GET` | `/api/users/me` | Bearer JWT | Get current authenticated user profile |
| `POST` | `/api/projects/submit` | Bearer JWT (`student`) | Submit project with multipart files |
| `PUT` | `/api/projects/update/:id` | Bearer JWT (Owner or `teacher`) | Update non-approved project |
| `GET` | `/api/projects/my` | Bearer JWT (`student`) | List projects created by or including student |
| `GET` | `/api/projects/all` | Bearer JWT (`teacher`) | List all submitted projects |
| `GET` | `/api/projects/:id` | Bearer JWT (Participant or `teacher`) | Fetch single project details |
| `PUT` | `/api/projects/evaluate/:id` | Bearer JWT (`teacher`) | Submit evaluation feedback, status, and marks |
| `PUT` | `/api/evaluations/:id` | Bearer JWT (`teacher`) | Alias evaluation endpoint |
| `GET` | `/api/projects/batches/unique` | Bearer JWT | List distinct sorted batch identifiers |
| `GET` | `/api/projects/export-excel/:id` | Bearer JWT (Participant or `teacher`) | Download single project `.xlsx` report |
| `GET` | `/api/projects/export-all` | Bearer JWT (`teacher`) | Download all projects `.xlsx` report |
| `DELETE` | `/api/projects/:id` | Bearer JWT (`teacher`) | Delete project record |
| `GET` | `/api/uploads/:filename` | Public | Stream stored artifact binary from MongoDB |

---

## Frontend-to-Backend Communication

1. `frontend/src/services/apiClient.js` initializes an Axios client with `VITE_API_URL` and automatically attaches `Authorization: Bearer <token>` from `localStorage`.
2. `authService.js` and `projectService.js` encapsulate all HTTP calls, `FormData` uploads, error normalization, and Excel blob downloads.
3. React pages (`StudentDashboard`, `TeacherDashboard`, `ProjectDetails`, `LoginPage`, `RegisterPage`) and `AuthContext` consume these services without containing direct Axios calls or backend logic.
