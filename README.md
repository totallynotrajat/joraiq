# JoraIQ.AI — Quiz-Based Learning & Analytics Platform

A full-stack learning and assessment platform built for the **JoraIQ.AI Full Stack Engineering Assessment**.

---

## Architecture Overview

```text
Next.js App Router (frontend/)
  ├── Supabase Auth client (sign-in / session)
  └── REST API client (src/lib/api.ts) ──► NestJS API (backend/)
                                             ├── JwtAuthGuard & RolesGuard (RBAC)
                                             ├── Supabase Auth token verification (/auth/supabase-session)
                                             └── Prisma ORM ──► Supabase PostgreSQL (RLS enabled)
```

All business logic, role enforcement, scoring, duplicate-submission prevention, analytics, and leaderboard ranking execute exclusively on the NestJS backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| **Backend** | Node.js 20, NestJS 10, TypeScript, Prisma ORM |
| **Authentication** | Supabase Auth + backend-verified JWT (`app_metadata.role`) |
| **Database** | Supabase PostgreSQL (with local SQLite fallback via `scripts/db-sync.js`) |
| **Local Containers** | Docker Compose (`Dockerfile.dev` + `docker-compose.yml`) |
| **Deployment & CI/CD** | Vercel Monorepo (`frontend/` & `backend/`) + GitHub Actions |

---

## Functional Modules

- **Module A — Authentication & User Management**: `TEACHER` and `STUDENT` roles backed by Supabase Auth + `public.users`, role-based portal validation and redirects, and `JwtAuthGuard` / `RolesGuard` protection.
- **Module B — Teacher Dashboard**: Create quizzes with 4-option MCQs (1 designated correct answer), assign quizzes to registered students, view completion status, cohort accuracy, and question-level analytics.
- **Module C — Student Dashboard**: View assigned quizzes and status, complete single-attempt quizzes (answer keys `isCorrect` are stripped from `/quizzes/:id/take`), enforce 1 submission per assignment (`409 Conflict` on duplicates), and display full score breakdown + completion status.
- **Module D — Leaderboard**: Standard Competition Ranking (`1, 1, 3` tie handling) sorted by accuracy, restricted to assigned students and the owning teacher, with the current student highlighted.

---

## Required Environment Variables

See [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example), and root [.env.example](.env.example).

| Variable | Scope | Description |
|---|---|---|
| `PORT` | Backend | API port (default `4000`) |
| `FRONTEND_URL` | Backend | Allowed CORS origin(s), comma-separated |
| `JWT_SECRET` | Backend | Secret used to sign JoraIQ API session tokens |
| `JWT_EXPIRES_IN` | Backend | Token lifetime (e.g. `7d`) |
| `DATABASE_URL` | Backend | Supabase transaction pooler URL (`:6543?pgbouncer=true`) or `file:./dev.db` |
| `DIRECT_URL` | Backend | Supabase session pooler URL (`:5432`) for Prisma schema pushes |
| `SUPABASE_URL` | Backend | Supabase project URL |
| `SUPABASE_ANON_KEY` | Backend | Supabase anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend | Server-only Supabase service role key (never expose to frontend) |
| `NEXT_PUBLIC_API_URL` | Frontend | Base URL of the NestJS API (default `http://localhost:4000`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Frontend | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Frontend | Supabase public anon key |

---

## Local Setup & Database Migrations

### Option 1: Docker Compose (Recommended)
```bash
cp .env.example .env
# Fill in your Supabase credentials in .env
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000` (Swagger docs: `http://localhost:4000/api/docs`)

### Option 2: Manual Setup
```bash
# 1. Backend
cd backend
npm install
cp .env.example .env   # Fill in Supabase keys + Postgres URLs (or use DATABASE_URL="file:./dev.db")
npm run db:push        # Automatically syncs schema.prisma provider and pushes tables
npm run seed           # Creates demo teacher & student accounts + sample quiz
npm run start:dev

# 2. Frontend (separate terminal)
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

---

## Reproducible Demo Seed & Credentials

Run `npm run seed` inside `backend/` to create reproducible demo accounts (provisioned in both Supabase Auth and `public.users`) plus a sample quiz (`Foundations of Distributed Systems`) with tied top scores:

| Role | Email | Password |
|---|---|---|
| `TEACHER` | `teacher@joraiq.demo` | `Password123!` |
| `STUDENT` | `student1@joraiq.demo` | `Password123!` |
| `STUDENT` | `student2@joraiq.demo` | `Password123!` |
| `STUDENT` | `student3@joraiq.demo` | `Password123!` |

---

## API Endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register user in Supabase Auth + DB |
| `POST` | `/auth/login` | Public | Email/password login with portal role check |
| `POST` | `/auth/supabase-session` | Public | Exchange verified Supabase access token for API JWT |
| `GET` | `/auth/me` | Authenticated | Retrieve current user profile |
| `GET` | `/users/students` | Teacher | List registered students for assignment |
| `POST` | `/quizzes` | Teacher | Create quiz with questions and 4 options |
| `GET` | `/quizzes/teacher` | Teacher | List quizzes authored by teacher |
| `GET` | `/quizzes/:id/teacher` | Teacher | Get quiz details with options |
| `DELETE` | `/quizzes/:id` | Teacher | Delete owned quiz |
| `POST` | `/quizzes/:id/assign` | Teacher | Assign quiz to selected student IDs |
| `GET` | `/quizzes/:id/assignments` | Teacher | View quiz assignment statuses |
| `GET` | `/student/quizzes` | Student | List assigned quizzes and status |
| `GET` | `/quizzes/:id/take` | Student | Fetch quiz questions without `isCorrect` keys |
| `POST` | `/quizzes/:id/submit` | Student | Grade submission server-side (`409` on duplicate) |
| `GET` | `/quizzes/:id/result` | Student | Retrieve completed score breakdown |
| `GET` | `/analytics/overview` | Teacher | Retrieve teacher-wide cohort overview |
| `GET` | `/quizzes/:id/analytics` | Teacher | Retrieve quiz completion & question accuracy |
| `GET` | `/quizzes/:id/leaderboard` | Assigned Student / Teacher | Retrieve 1224-ranked leaderboard |

---

## Automated Tests

The E2E suite in `backend/test/assessment.e2e-spec.ts` verifies all 5 mandatory requirements (server-side scoring + hidden keys, `409 Conflict` duplicate rejection, `403 Forbidden` unassigned quiz access, `403 Forbidden` teacher-only endpoints, and equal-rank competition ranking):

```bash
cd backend
npm test
```

---

## Deployment (Vercel Monorepo & GitHub Actions)

1. Import this repository into two Vercel projects:
   - Frontend project: Root Directory = `frontend` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Backend project: Root Directory = `backend` (all backend `.env` variables, with `FRONTEND_URL` set to your deployed frontend URL)
2. Set GitHub repository secrets for `.github/workflows/deploy.yml`:
   - `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_FRONTEND`, `VERCEL_PROJECT_ID_BACKEND`

---

## Assumptions, Trade-offs & Known Limitations

- **Supabase Auth + Backend JWT Hybrid**: Frontend authenticates with Supabase Auth (`auth.users`) and exchanges the verified Supabase token at `/auth/supabase-session` for a NestJS-signed JWT so `JwtAuthGuard` validates requests without hitting the Supabase Auth server on every API call.
- **Row Level Security**: All `public` tables in Supabase have RLS enabled with default-deny for `anon`/`authenticated` Data API access so answer keys (`options.isCorrect`) are unreachable outside NestJS.
- **Quiz Editing / Timers**: Quizzes are immutable once created (can be deleted and recreated) and do not enforce countdown timers.
- **Cold-Start / Remote DB Latency**: Serverless NestJS (`api/index.ts`) and remote Postgres queries incur ~0.5–1.5s latency depending on region proximity.
