# Learnora

**Online Learning & Course Enrollment Platform** — *Discover Skills. Enroll. Grow.*

## 1. Project Introduction

Learnora is a full-stack course discovery and enrollment web application built with a React frontend, three independent Spring Boot microservices, and isolated MySQL schemas. It implements the functional requirements of the Wipro *SkillConnect* case study specification.

*Learnora is an independent capstone project and is not owned, certified, or endorsed by Wipro.*

---

## 2. Features

### Student
- Public self-registration (`POST /api/auth/register`), with the `STUDENT` role assigned unconditionally on the backend.
- Email/password login (`POST /api/auth/login`) returning an HS256 JWT and user summary, plus session hydration via `GET /api/auth/me`.
- Public catalog browsing, case-insensitive title search, category filtering, and course detail pages.
- Course enrollment with confirmation modal; Enrollment Service checks that the course exists in Course Service and blocks duplicate `(student_id, course_id)` enrollments with `409 Conflict`.
- Student dashboard and **My Enrollments** page showing enrollment dates, status, and course metadata.

### Administrator
- Protected `ADMIN` login and role-guarded `/admin` routes (`ProtectedRoute` on the frontend, `hasRole("ADMIN")` in Spring Security).
- Optional idempotent startup bootstrap for an initial `ADMIN` account when `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` are set.
- Full course catalog CRUD (`POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`) with Bean Validation and confirmation dialogs.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, JavaScript (ES6+), React Router 7, Axios, Tailwind CSS 4, Motion (`motion/react`), Lenis, Lucide React |
| **Backend** | Java 23, Spring Boot 3.5.16, Spring Web, Spring Data JPA, Spring Security, Bean Validation, JJWT 0.12.6, Spring `RestClient`, Maven Wrapper 3.10.2 |
| **Database** | MySQL 8.4 (local) / TiDB Cloud Starter (MySQL-compatible cloud database) |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (in-memory MySQL mode), `MockRestServiceServer`, Node.js built-in test runner |
| **Deployment** | Vercel Hobby (SPA), Render Free (Docker containers), TiDB Cloud Starter |

---

## 4. Architecture and Microservices

Learnora uses three independent Spring Boot services without a central API gateway. Each service owns its own database schema, and the React frontend communicates directly with each service over configured base URLs (`VITE_AUTH_API_BASE_URL`, `VITE_COURSE_API_BASE_URL`, `VITE_ENROLLMENT_API_BASE_URL`).

```mermaid
flowchart LR
    UI["React + Vite SPA<br/>(learnora-frontend)"]
    Auth["Auth Service<br/>(auth-service :8080)"]
    Course["Course Service<br/>(course-service :8081)"]
    Enroll["Enrollment Service<br/>(enrollment-service :8082)"]

    AuthDB[("learnora_auth_db")]
    CourseDB[("learnora_course_db")]
    EnrollDB[("learnora_enrollment_db")]

    UI -->|"Register / Login / Profile"| Auth
    UI -->|"Catalog Read & Admin CRUD"| Course
    UI -->|"Enroll & My Enrollments"| Enroll
    Enroll -->|"GET /api/courses/{id} (RestClient)"| Course

    Auth --- AuthDB
    Course --- CourseDB
    Enroll --- EnrollDB
```

| Service | Directory | Local Port | Owned Schema | Responsibility |
| :--- | :--- | :---: | :--- | :--- |
| **Auth Service** | `backend/auth-service` | `8080` | `learnora_auth_db` | Registration, BCrypt hashing, login, HS256 JWT issuance, `/api/auth/me`, optional Admin bootstrap |
| **Course Service** | `backend/course-service` | `8081` | `learnora_course_db` | Public course listing/search/detail endpoints and `ADMIN`-only create/update/delete |
| **Enrollment Service** | `backend/enrollment-service` | `8082` | `learnora_enrollment_db` | `STUDENT`-only enrollment, duplicate prevention, student enrollment queries, synchronous `RestClient` check against Course Service |

When a student submits `POST /api/enrollments`, Enrollment Service extracts `studentId` from the validated JWT principal, calls `GET /api/courses/{id}` on Course Service (`CourseServiceClient`) to verify the course exists, checks `existsByStudentIdAndCourseId`, and catches database unique-constraint violations as `409 Conflict`.

### Repository Structure

```text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/                 # Auth Service + Dockerfile
│   ├── course-service/               # Course Service + Dockerfile
│   └── enrollment-service/           # Enrollment Service + Dockerfile
├── frontend/
│   └── learnora-frontend/            # React + Vite SPA + vercel.json
├── database/
│   ├── 01_init_databases.sql         # Schemas and tables
│   ├── 02_seed_sample_courses.sql    # Idempotent sample courses
│   ├── 03_create_course_app_user.sql # Local MySQL user for Course Service
│   ├── 04_create_auth_app_user.sql   # Local MySQL user for Auth Service
│   └── 05_create_enrollment_app_user.sql # Local MySQL user for Enrollment Service
├── scripts/dev/                      # Interactive PowerShell launchers
├── docs/                             # Architecture, DB, API, test, and deployment docs (01–11)
├── screenshots/frontend/             # Desktop and mobile UI captures
├── DEPLOYMENT_FREE.md                # Vercel + Render + TiDB free deployment guide
└── .env.example
```

---

## 5. Database Structure

The three services own separate logical schemas with no cross-database joins or foreign keys:

- **`learnora_auth_db.users`** — `id`, `full_name`, `email` (unique `uk_users_email`), `password_hash`, `role` (`CHECK (role IN ('STUDENT', 'ADMIN'))`), `created_at`.
- **`learnora_course_db.courses`** — `id`, `title` (`idx_courses_title`), `category` (`idx_courses_category`), `description`, `duration`, `trainer`, `fee` (`DECIMAL(10,2)`, `CHECK (fee >= 0)`), `created_at`, `updated_at`.
- **`learnora_enrollment_db.enrollments`** — `id`, `student_id`, `course_id`, `enrollment_date`, `status` (`CHECK (status IN ('ENROLLED', 'CANCELLED'))`), unique constraint `uk_enrollments_student_course (student_id, course_id)`, and `idx_enrollments_student_id`.

Because `enrollments` stores logical `student_id` and `course_id` values rather than foreign keys, deleting a course in Course Service leaves existing enrollment rows intact and the frontend displays a fallback notice if `GET /api/courses/{id}` returns `404`.

---

## 6. Application Screenshots

| Home & Catalog | Course Details |
| :---: | :---: |
| ![Learnora Home Desktop](screenshots/frontend/home-desktop.png) | ![Learnora Course Details](screenshots/frontend/course-details.png) |
| **Student Dashboard** | **Admin Dashboard** |
| ![Learnora Student Dashboard](screenshots/frontend/student-dashboard.png) | ![Learnora Admin Dashboard](screenshots/frontend/admin-dashboard.png) |

All 10 captured screens (including mobile `390x844`, login, register, catalog, enrollments, and 404 views) are indexed in [screenshots/README.md](screenshots/README.md) and stored in [screenshots/frontend/](screenshots/frontend/).

---

## 7. API Overview

Full request/response payloads and error schemas are documented in [docs/06_API_SPECIFICATION.md](docs/06_API_SPECIFICATION.md).

### Auth Service (`backend/auth-service`)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `GET` | `/api/auth/health` | Public |
| `POST` | `/api/auth/register` | Public (always creates `STUDENT`) |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated JWT |

### Course Service (`backend/course-service`)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `GET` | `/api/courses/health` | Public |
| `GET` | `/api/courses` | Public |
| `GET` | `/api/courses/{id}` | Public |
| `GET` | `/api/courses/search` | Public (`title`, `category` query params) |
| `POST` | `/api/courses` | `ADMIN` |
| `PUT` | `/api/courses/{id}` | `ADMIN` |
| `DELETE` | `/api/courses/{id}` | `ADMIN` |

### Enrollment Service (`backend/enrollment-service`)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `GET` | `/api/enrollments/health` | Public |
| `POST` | `/api/enrollments` | `STUDENT` |
| `GET` | `/api/enrollments/my` | `STUDENT` |
| `GET` | `/api/enrollments/student/{studentId}` | `STUDENT` (must match JWT `userId`) |

---

## 8. Prerequisites and Installation

### Verified Local Toolchain
- **Java JDK:** `23.0.2` (Maven Wrapper `3.10.2` is included in each service)
- **Node.js / npm:** `v22.17.0` / `11.21.3`
- **MySQL Server:** `8.4` (for local development)

### 1. Initialize Local MySQL
Run the scripts in `database/` in order as a MySQL administrator (`127.0.0.1:3306`):

1. `database/01_init_databases.sql` — creates the three schemas and tables.
2. `database/02_seed_sample_courses.sql` — inserts 4 starter courses if `courses` is empty.
3. `database/03_create_course_app_user.sql` — creates `'learnora_course_app'@'127.0.0.1'` with a MySQL-generated random password.
4. `database/04_create_auth_app_user.sql` — creates `'learnora_auth_app'@'127.0.0.1'` with a MySQL-generated random password.
5. `database/05_create_enrollment_app_user.sql` — creates `'learnora_enrollment_app'@'127.0.0.1'` with a MySQL-generated random password.

Record each generated password when running scripts `03`–`05` so you can pass them to the service launchers.

### 2. Start the Backend Services
Open three separate PowerShell terminals at the repository root and run:

```powershell
.\scripts\dev\start-auth-service.ps1
```

```powershell
.\scripts\dev\start-course-service.ps1
```

```powershell
.\scripts\dev\start-enrollment-service.ps1
```

Each script prompts securely for that service's MySQL password and the shared `JWT_SECRET` (minimum 32 UTF-8 bytes, identical across all three services). `start-auth-service.ps1` also offers an optional prompt to bootstrap an initial `ADMIN` user.

### 3. Start the Frontend

```powershell
cd frontend\learnora-frontend
Copy-Item .env.example .env -ErrorAction Ignore
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## 9. Environment Configuration

Copy [.env.example](.env.example) (backend reference) and `frontend/learnora-frontend/.env.example` (frontend) for local use. Never commit `.env` files or secrets.

### Frontend (`frontend/learnora-frontend/.env`)
- `VITE_AUTH_API_BASE_URL` (default `http://localhost:8080`)
- `VITE_COURSE_API_BASE_URL` (default `http://localhost:8081`)
- `VITE_ENROLLMENT_API_BASE_URL` (default `http://localhost:8082`)

### Backend (`application.yml` Placeholders)
- **Database:** `AUTH_DB_URL`, `COURSE_DB_URL`, `ENROLLMENT_DB_URL` (or `DB_URL`), `AUTH_DB_USERNAME` / `COURSE_DB_USERNAME` / `ENROLLMENT_DB_USERNAME` (or `DB_USERNAME`), `AUTH_DB_PASSWORD` / `COURSE_DB_PASSWORD` / `ENROLLMENT_DB_PASSWORD` (or `DB_PASSWORD`), `JPA_DDL_AUTO` (defaults to `update` locally; set to `none` in cloud production).
- **Security & CORS:** `JWT_SECRET` (required, ≥ 32 UTF-8 bytes), `JWT_EXPIRATION_MS` (default `86400000`), `CORS_ALLOWED_ORIGINS` (default `http://localhost:5173`), optional `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` (≥ 8 chars, Auth Service only).
- **Server & Inter-Service:** `SERVER_PORT` (defaults `8080`/`8081`/`8082`; mapped from `PORT` in Docker), `COURSE_SERVICE_BASE_URL` (default `http://localhost:8081`), `COURSE_SERVICE_CONNECT_TIMEOUT_MS` (default `3000`), `COURSE_SERVICE_READ_TIMEOUT_MS` (default `5000`).

---

## 10. Testing

### Automated Test Suites (Verified Passing)

| Suite | Command | Result |
| :--- | :--- | :--- |
| **Auth Service** | `cd backend\auth-service && .\mvnw.cmd -B test` | **22/22 passed** (`0` failed/skipped) |
| **Course Service** | `cd backend\course-service && .\mvnw.cmd -B test` | **26/26 passed** (`0` failed/skipped) |
| **Enrollment Service** | `cd backend\enrollment-service && .\mvnw.cmd -B test` | **17/17 passed** (`0` failed/skipped) |
| **Frontend Unit Tests** | `cd frontend\learnora-frontend && node --test src/utils/formatters.test.js` | **3/3 passed** |
| **Frontend Build** | `cd frontend\learnora-frontend && npm run build` | **Passed** (`vite build`, 2,108 modules) |

- **Total automated tests:** **65/65 backend tests** (JUnit 5, Mockito, MockMvc, H2 in-memory MySQL mode, and `MockRestServiceServer` for Enrollment → Course HTTP tests) and **3/3 frontend unit tests**.
- **Manual browser regression (separate from automated tests):** **6/6 verified** against running local services and MySQL 8.4 — Student registration/login, catalog search/filtering, enrollment (`201`/`409`/`404`/`400`), Admin course CRUD (`201`/`200`/`200` + `404` after delete), role/unauthenticated route guards, and desktop/mobile (`390x844`) rendering with zero console errors.
- **Remaining live check:** Direct browser execution of an `ADMIN` user attempting `POST /api/enrollments` (expected `403 Forbidden`) was not run manually in the browser; that rule is covered by `EnrollmentIntegrationTest`.

---

## 11. Deployment & Live URLs

**Deployment status — 4 December 2026:** The production frontend and all three backend services have been deployed. The CORS allowlist on each Render service has been updated to the Vercel production origin.

| Component | Platform | Production URL | Health endpoint |
|---|---|---|---|
| **Frontend** | Vercel Hobby | [https://learnora-wipro-capstone.vercel.app](https://learnora-wipro-capstone.vercel.app) | `/` |
| **Auth Service** | Render Free | [https://learnora-wipro-capstone-1.onrender.com](https://learnora-wipro-capstone-1.onrender.com) | [`/api/auth/health`](https://learnora-wipro-capstone-1.onrender.com/api/auth/health) |
| **Course Service** | Render Free | [https://learnora-wipro-capstone.onrender.com](https://learnora-wipro-capstone.onrender.com) | [`/api/courses/health`](https://learnora-wipro-capstone.onrender.com/api/courses/health) |
| **Enrollment Service** | Render Free | [https://learnora-wipro-capstone-2.onrender.com](https://learnora-wipro-capstone-2.onrender.com) | [`/api/enrollments/health`](https://learnora-wipro-capstone-2.onrender.com/api/enrollments/health) |

### Production frontend configuration

Vercel Production and Preview use these public build-time variables:

| Variable | Production value |
|---|---|
| `VITE_AUTH_API_BASE_URL` | `https://learnora-wipro-capstone-1.onrender.com` |
| `VITE_COURSE_API_BASE_URL` | `https://learnora-wipro-capstone.onrender.com` |
| `VITE_ENROLLMENT_API_BASE_URL` | `https://learnora-wipro-capstone-2.onrender.com` |

All Render services use `CORS_ALLOWED_ORIGINS=https://learnora-wipro-capstone.vercel.app` (no trailing slash). Enrollment Service calls Course Service at `https://learnora-wipro-capstone.onrender.com` using `COURSE_SERVICE_BASE_URL`.

### Cloud database

TiDB Cloud Starter hosts the separate `learnora_auth_db`, `learnora_course_db`, and `learnora_enrollment_db` schemas. The Course Service cloud database contains the four verified catalog records copied from the local catalog. Auth Service startup logs confirmed creation of the configured initial ADMIN account. No database password, JWT secret, TiDB root credential, or administrator password is stored in this repository.

### Deployment and verification notes

- **Frontend:** Vercel Hobby; root directory `frontend/learnora-frontend`; Vite build `npm run build`; output `dist`.
- **Backend:** Three independent Docker web services on Render Free. Each connects to its own TiDB schema over TLS.
- **Free-tier behavior:** Render Free services can spin down after inactivity and may take around 45–60 seconds to cold-start. The 750 monthly instance-hours are shared across the workspace and all three services; do not use uptime pingers.
- **Verification boundary:** Backend automated tests (65/65), frontend unit tests (3/3), local browser regression (6/6), and the local production build passed. These do not substitute for browser-based end-to-end testing against the public Vercel/Render deployment. That public-cloud smoke test remains pending.

See [DEPLOYMENT_FREE.md](DEPLOYMENT_FREE.md) for deployment configuration and [docs/11_CLOUD_DEPLOYMENT_RECORD.md](docs/11_CLOUD_DEPLOYMENT_RECORD.md) for service URLs, environment names, resource overrides, free-tier notes, and cloud verification status.

## 12. Known Limitations

- **Token Storage:** The frontend stores the JWT in `sessionStorage` (`learnora.authToken`), which isolates sessions per tab but remains accessible to same-origin scripts; switching to `HttpOnly` cookies would require backend cookie auth.
- **Shared Symmetric Signing Key:** All three backend services validate tokens using the same HS256 `JWT_SECRET`; asymmetric (RS256/EdDSA) signing would better isolate verification from issuance.
- **Stateless Logout:** Logging out clears `sessionStorage` on the client; there is no server-side token revocation list or refresh-token rotation.
- **Render Free Tier Behavior:** Services spin down after 15 minutes of inactivity (~45–60s cold starts) and share 750 workspace instance-hours/month across all three services, so uptime pingers must not be used.
- **Local Docker Verification:** `docker` is not installed on the development workstation, so the three `Dockerfile`s have been verified by inspection and local Java 23/Maven builds rather than a local `docker build` run.

---

## Additional Documentation

Detailed design and reference documents are in [docs/](docs/), including the [Cloud Deployment Record](docs/11_CLOUD_DEPLOYMENT_RECORD.md):
- [01_PROJECT_OVERVIEW.md](docs/01_PROJECT_OVERVIEW.md) · [02_REQUIREMENTS.md](docs/02_REQUIREMENTS.md) · [03_TECH_STACK.md](docs/03_TECH_STACK.md) · [04_SYSTEM_ARCHITECTURE.md](docs/04_SYSTEM_ARCHITECTURE.md) · [05_DATABASE_DESIGN.md](docs/05_DATABASE_DESIGN.md)
- [06_API_SPECIFICATION.md](docs/06_API_SPECIFICATION.md) · [07_DEVELOPMENT_ROADMAP.md](docs/07_DEVELOPMENT_ROADMAP.md) · [08_TEST_PLAN.md](docs/08_TEST_PLAN.md) · [09_WIPRO_COMPLIANCE_MATRIX.md](docs/09_WIPRO_COMPLIANCE_MATRIX.md) · [10_DECISIONS_AND_ASSUMPTIONS.md](docs/10_DECISIONS_AND_ASSUMPTIONS.md) · [11_CLOUD_DEPLOYMENT_RECORD.md](docs/11_CLOUD_DEPLOYMENT_RECORD.md)
