# Learnora

**Discover Skills. Enroll. Grow.**

Learnora is a full-stack online learning and course enrollment platform featuring role-based student and admin experiences, independently deployed Spring Boot microservices, and persistent database-backed enrollment management.

- **Live Application:** [https://learnora-wipro-capstone.vercel.app/](https://learnora-wipro-capstone.vercel.app/)
- **GitHub Repository:** [https://github.com/aryanKDev/learnora-wipro-capstone](https://github.com/aryanKDev/learnora-wipro-capstone)
- **Tech Snapshot:** React 19 · Vite 6 · Tailwind CSS 4 · Java 23 · Spring Boot 3.5.16 · Spring Security (HS256 JWT) · MySQL 8.4 / TiDB Cloud Starter

---

## 1. Project Overview

Learnora centralizes course discovery, student registration/enrollment, and administrator catalog management in a decoupled microservice architecture built for the Wipro *SkillConnect* capstone specification.

- **Problem Addressed:** Replaces fragmented course lists and manual registration workflows with a searchable course catalog, role-protected administration, server-side course existence checks, and database-enforced duplicate enrollment prevention.
- **User Roles:**
  - **Students** register publicly (always assigned `STUDENT` role), browse and search courses, view full course details, enroll with confirmation, and track enrollments on their dashboard and **My Enrollments** page.
  - **Administrators** sign in using a controlled `ADMIN` account (never created via public signup) and manage the course catalog (`Create`, `Read`, `Update`, `Delete`).
- **Why Three Microservices:** Separating **Auth Service** (`8080`), **Course Service** (`8081`), and **Enrollment Service** (`8082`) isolates identity/JWT issuance, catalog management, and enrollment rules into independent Spring Boot codebases with separate database schemas.

*Learnora is an independent capstone project and is not owned, certified, or endorsed by Wipro.*

---

## 2. Live Application Links

| Component | Platform | Production URL | Health Endpoint |
| :--- | :--- | :--- | :--- |
| **Frontend** | Vercel Hobby | [https://learnora-wipro-capstone.vercel.app/](https://learnora-wipro-capstone.vercel.app/) | `/` |
| **Auth Service** | Render Free (Docker) | [https://learnora-wipro-capstone-1.onrender.com](https://learnora-wipro-capstone-1.onrender.com) | [`/api/auth/health`](https://learnora-wipro-capstone-1.onrender.com/api/auth/health) |
| **Course Service** | Render Free (Docker) | [https://learnora-wipro-capstone.onrender.com](https://learnora-wipro-capstone.onrender.com) | [`/api/courses/health`](https://learnora-wipro-capstone.onrender.com/api/courses/health) |
| **Enrollment Service** | Render Free (Docker) | [https://learnora-wipro-capstone-2.onrender.com](https://learnora-wipro-capstone-2.onrender.com) | [`/api/enrollments/health`](https://learnora-wipro-capstone-2.onrender.com/api/enrollments/health) |

> [!NOTE]
> **Free-Tier Hosting & Verification Status:** Render Free services spin down after 15 minutes of inactivity and may take ~45–60 seconds to cold-start on the first request. All three services share Render's 750 monthly free workspace instance-hours, so uptime pingers must not be used. **31 manual production smoke checks** have been completed and reported passed across the Vercel website and deployed Render services; no automated browser E2E suite exists against production (see [docs/11_CLOUD_DEPLOYMENT_RECORD.md](docs/11_CLOUD_DEPLOYMENT_RECORD.md)).

---

## 3. Core Features

### Student Features
- Public self-registration (`POST /api/auth/register`) with server-enforced `STUDENT` role and BCrypt password hashing.
- Email/password sign-in (`POST /api/auth/login`) issuing an HS256 JWT, plus session hydration via `GET /api/auth/me`.
- Public course catalog browsing (`/` and `/courses`), live case-insensitive title search, and category filtering.
- Course detail view (`/courses/:id`) with program fee, instructor, duration, and enrollment status.
- Course enrollment with confirmation modal; duplicate `(student_id, course_id)` attempts are prevented in the UI, service layer, and database (`409 Conflict`).
- Protected **Student Dashboard** (`/dashboard`) and **My Enrollments** (`/my-enrollments`) views.

### Admin Features
- Role-protected administrator login via `/login` and `/admin` routes (`ProtectedRoute` on frontend, `hasRole("ADMIN")` in Spring Security).
- Optional idempotent startup bootstrap for an initial `ADMIN` account when `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` are configured.
- Admin dashboard (`/admin`) with catalog summary metrics and quick links.
- Full course CRUD (`/admin/courses`, `/admin/courses/new`, `/admin/courses/:id/edit`) backed by `POST`, `PUT`, and `DELETE /api/courses`.

### Technical Features
- Three independent Spring Boot `3.5.16` microservices with isolated database schemas and no cross-database joins or foreign keys.
- Synchronous Enrollment -> Course verification via Spring `RestClient` (`CourseServiceClient`) with configurable connect/read timeouts and `404` / `503` handling.
- Stateless HS256 JWT validation (JJWT `0.12.6`) across all backend services and uniform JSON `ErrorResponse` payloads via `@RestControllerAdvice`.
- Jakarta Bean Validation on backend DTOs paired with client-side form validation.
- Responsive React UI with `MotionControl` accessibility preferences (`System`, `Full Motion`, `Reduced Motion`, `Motion Off`, and decorative motion pause).

---

## 4. Technology Stack

| Layer | Technologies & Verified Versions |
| :--- | :--- |
| **Frontend** | React `19.0.0`, Vite `6.2.0`, JavaScript (ES6+), React Router `7.4.1`, Axios `1.8.4`, Tailwind CSS `4.1.3`, Motion `12.9.2` (`motion/react`), Lenis `1.2.3`, Lucide React `0.487.0` |
| **Backend** | Java `23` (`23.0.2`), Spring Boot `3.5.16`, Spring Web, Spring Data JPA, Spring Security, Jakarta Bean Validation, JJWT `0.12.6`, Spring `RestClient`, Apache Maven `3.10.2` (Maven Wrapper `3.3.4`) |
| **Database** | MySQL `8.4` (local development, port `3306`) / TiDB Cloud Starter (MySQL-compatible cloud database, TLS port `4000`); isolated schemas `learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db` |
| **Authentication** | Stateless HS256 JWT (`Authorization: Bearer <ACCESS_TOKEN>`) and `BCryptPasswordEncoder` password hashing |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (in-memory MySQL mode), `MockRestServiceServer`, Node.js built-in test runner (`node --test`) |
| **Deployment** | Vercel Hobby (SPA), Render Free (Docker containers), TiDB Cloud Starter |

---

## 5. Architecture & Microservices

Learnora runs without a central API gateway, service discovery, or message broker. The React SPA communicates directly with each microservice over configured base URLs (`VITE_AUTH_API_BASE_URL`, `VITE_COURSE_API_BASE_URL`, `VITE_ENROLLMENT_API_BASE_URL`), and each microservice owns a dedicated database schema.

```mermaid
flowchart LR
    UI["React + Vite SPA<br/>(learnora-frontend :5173)"]
    Auth["Auth Service<br/>(auth-service :8080)"]
    Course["Course Service<br/>(course-service :8081)"]
    Enroll["Enrollment Service<br/>(enrollment-service :8082)"]

    AuthDB[("learnora_auth_db<br/>(users)")]
    CourseDB[("learnora_course_db<br/>(courses)")]
    EnrollDB[("learnora_enrollment_db<br/>(enrollments)")]

    UI -->|"Register / Login / /me (JWT)"| Auth
    UI -->|"Catalog Read & Admin CRUD"| Course
    UI -->|"Enroll & My Enrollments (JWT)"| Enroll
    Enroll -->|"GET /api/courses/{id} (RestClient)"| Course

    Auth --- AuthDB
    Course --- CourseDB
    Enroll --- EnrollDB
```

| Service | Directory | Local Port | Owned Schema | Core Responsibility |
| :--- | :--- | :---: | :--- | :--- |
| **Auth Service** | `backend/auth-service` | `8080` | `learnora_auth_db` | Student registration, BCrypt hashing, login, HS256 JWT issuance, `/api/auth/me`, optional `ADMIN` bootstrap |
| **Course Service** | `backend/course-service` | `8081` | `learnora_course_db` | Public course listing/search/detail endpoints and `ADMIN`-only create/update/delete |
| **Enrollment Service** | `backend/enrollment-service` | `8082` | `learnora_enrollment_db` | `STUDENT`-only enrollment, duplicate prevention, student enrollment queries, synchronous `RestClient` check against Course Service |

> For detailed sequence flows, error propagation, and database design, see [docs/04_SYSTEM_ARCHITECTURE.md](docs/04_SYSTEM_ARCHITECTURE.md) and [docs/05_DATABASE_DESIGN.md](docs/05_DATABASE_DESIGN.md).

---

## 6. Project Directory Structure

```text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/                 # Auth Service (Spring Boot + Dockerfile + tests)
│   ├── course-service/               # Course Service (Spring Boot + Dockerfile + tests)
│   └── enrollment-service/           # Enrollment Service (Spring Boot + Dockerfile + tests)
├── frontend/
│   └── learnora-frontend/            # React + Vite SPA + vercel.json + unit tests
├── database/
│   ├── 01_init_databases.sql         # Creates all 3 schemas, tables, constraints, and indexes
│   ├── 02_seed_sample_courses.sql    # Idempotently seeds the 4 catalog courses if empty
│   ├── 03_create_course_app_user.sql # Local MySQL user for Course Service
│   ├── 04_create_auth_app_user.sql   # Local MySQL user for Auth Service
│   └── 05_create_enrollment_app_user.sql # Local MySQL user for Enrollment Service
├── scripts/dev/                      # Interactive PowerShell launchers for local dev
├── docs/                             # Central documentation index & 01–11 technical specs
├── screenshots/frontend/             # Desktop and mobile UI screenshots
├── DEPLOYMENT_FREE.md                # Canonical Vercel + Render + TiDB deployment guide
└── .env.example                      # Backend environment variable placeholder template
```

---

## 7. Application Screenshots

| Home & Catalog | Course Details |
| :---: | :---: |
| ![Learnora Home Desktop](screenshots/frontend/home-desktop.png) | ![Learnora Course Details](screenshots/frontend/course-details.png) |
| **Student Dashboard** | **Admin Dashboard** |
| ![Learnora Student Dashboard](screenshots/frontend/student-dashboard.png) | ![Learnora Admin Dashboard](screenshots/frontend/admin-dashboard.png) |

All 10 captured screens (desktop, mobile `390x844`, login, register, catalog, enrollments, and 404 views) are indexed in [screenshots/README.md](screenshots/README.md).

---

## 8. API Overview

Swagger/OpenAPI is not integrated into the services; the canonical source-verified API specification covering all **15 endpoints** (with DTO validation rules, headers, status codes, and JSON payloads) is in [docs/06_API_SPECIFICATION.md](docs/06_API_SPECIFICATION.md).

| Service | Method | Endpoint | Access |
| :--- | :--- | :--- | :--- |
| **Auth** (`:8080`) | `GET` | `/api/auth/health` | Public |
| **Auth** (`:8080`) | `POST` | `/api/auth/register` | Public (always creates `STUDENT`) |
| **Auth** (`:8080`) | `POST` | `/api/auth/login` | Public |
| **Auth** (`:8080`) | `GET` | `/api/auth/me` | Authenticated JWT |
| **Course** (`:8081`) | `GET` | `/api/courses/health` | Public |
| **Course** (`:8081`) | `GET` | `/api/courses` | Public |
| **Course** (`:8081`) | `GET` | `/api/courses/{id}` | Public |
| **Course** (`:8081`) | `GET` | `/api/courses/search` | Public (`title`, `category` query params) |
| **Course** (`:8081`) | `POST` | `/api/courses` | `ADMIN` |
| **Course** (`:8081`) | `PUT` | `/api/courses/{id}` | `ADMIN` |
| **Course** (`:8081`) | `DELETE` | `/api/courses/{id}` | `ADMIN` |
| **Enrollment** (`:8082`) | `GET` | `/api/enrollments/health` | Public |
| **Enrollment** (`:8082`) | `POST` | `/api/enrollments` | `STUDENT` |
| **Enrollment** (`:8082`) | `GET` | `/api/enrollments/my` | `STUDENT` |
| **Enrollment** (`:8082`) | `GET` | `/api/enrollments/student/{studentId}` | `STUDENT` (must match JWT `userId`) |

---

## 9. Local Setup and Installation

### Prerequisites
- **Git**
- **Java JDK `23`** (`23.0.2` verified; Maven Wrapper `3.3.4` / Maven `3.10.2` is included in each service)
- **Node.js `22.x` & npm `11.x`** (`v22.17.0` / `11.21.3` verified)
- **MySQL Server `8.4`** (running locally on `127.0.0.1:3306`)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/aryanKDev/learnora-wipro-capstone.git
cd learnora-wipro-capstone
```

### Step 2 — Initialize Local MySQL (Local Development Only)

For local development against MySQL `8.4` (`127.0.0.1:3306`), run the scripts in `database/` in order as a MySQL administrator:

1. `database/01_init_databases.sql` — creates `learnora_auth_db`, `learnora_course_db`, and `learnora_enrollment_db` with tables, constraints, and indexes.
2. `database/02_seed_sample_courses.sql` — idempotently inserts the 4 starter courses if `courses` is empty.
3. `database/03_create_course_app_user.sql` — creates local MySQL user `'learnora_course_app'@'127.0.0.1'` with a MySQL-generated random password.
4. `database/04_create_auth_app_user.sql` — creates local MySQL user `'learnora_auth_app'@'127.0.0.1'` with a MySQL-generated random password.
5. `database/05_create_enrollment_app_user.sql` — creates local MySQL user `'learnora_enrollment_app'@'127.0.0.1'` with a MySQL-generated random password.

Record each generated password from scripts `03`–`05` when MySQL outputs it (never commit passwords to Git).

> [!IMPORTANT]
> **Production TiDB Cloud Separation:** Scripts `03`–`05` are strictly for **local MySQL** (`@'127.0.0.1'`). The deployed TiDB Cloud Starter database already has its three schemas and scoped production TiDB SQL users provisioned — never run local user-creation scripts against the production database.

### Step 3 — Install Frontend Dependencies

```powershell
cd frontend\learnora-frontend
Copy-Item .env.example .env -ErrorAction Ignore
npm install
cd ..\..
```

---

## 10. Environment Variables

Never commit `.env` files, database passwords, JWT secrets, or admin passwords. Placeholder templates are provided in [.env.example](.env.example) and [frontend/learnora-frontend/.env.example](frontend/learnora-frontend/.env.example).

### Frontend Variables (`frontend/learnora-frontend/.env`)

| Variable | Purpose | Required | Local Default / Placeholder | Consumed In |
| :--- | :--- | :---: | :--- | :--- |
| `VITE_AUTH_API_BASE_URL` | Base URL for Auth Service | Optional (has default) | `http://localhost:8080` | `src/services/authApi.js` |
| `VITE_COURSE_API_BASE_URL` | Base URL for Course Service | Optional (has default) | `http://localhost:8081` | `src/services/courseApi.js` |
| `VITE_ENROLLMENT_API_BASE_URL` | Base URL for Enrollment Service | Optional (has default) | `http://localhost:8082` | `src/services/enrollmentApi.js` |

### Backend Variables (`application.yml` & Runtime Environment)

| Variable | Service(s) | Purpose | Required | Default / Placeholder |
| :--- | :--- | :--- | :---: | :--- |
| `AUTH_DB_URL` / `DB_URL` | Auth | JDBC URL for `learnora_auth_db` | Optional locally | `jdbc:mysql://127.0.0.1:3306/learnora_auth_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `COURSE_DB_URL` / `DB_URL` | Course | JDBC URL for `learnora_course_db` | Optional locally | `jdbc:mysql://127.0.0.1:3306/learnora_course_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `ENROLLMENT_DB_URL` / `DB_URL` | Enrollment | JDBC URL for `learnora_enrollment_db` | Optional locally | `jdbc:mysql://127.0.0.1:3306/learnora_enrollment_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `AUTH_DB_USERNAME` / `COURSE_DB_USERNAME` / `ENROLLMENT_DB_USERNAME` (or `DB_USERNAME`) | Auth, Course, Enrollment | Database username | Yes | `YOUR_DB_USERNAME` |
| `AUTH_DB_PASSWORD` / `COURSE_DB_PASSWORD` / `ENROLLMENT_DB_PASSWORD` (or `DB_PASSWORD`) | Auth, Course, Enrollment | Database password | Yes | `YOUR_DB_PASSWORD` |
| `JWT_SECRET` | All 3 backend services | Shared HS256 signing/verification secret (≥ 32 UTF-8 bytes, identical across all 3 services) | Yes | `YOUR_JWT_SECRET_MIN_32_BYTES` |
| `JWT_EXPIRATION_MS` | Auth | JWT lifetime in milliseconds | Optional | `86400000` (24 hours) |
| `CORS_ALLOWED_ORIGINS` | All 3 backend services | Comma-separated allowed browser origins | Optional | `http://localhost:5173` |
| `LEARNORA_ADMIN_EMAIL` | Auth | Optional initial `ADMIN` bootstrap email | Optional | `YOUR_ADMIN_EMAIL` |
| `LEARNORA_ADMIN_PASSWORD` | Auth | Optional initial `ADMIN` bootstrap password (≥ 8 chars) | Optional | `YOUR_ADMIN_PASSWORD` |
| `JPA_DDL_AUTO` | All 3 backend services | Hibernate DDL mode (`none` in cloud production) | Optional | `update` |
| `SERVER_PORT` | All 3 backend services | HTTP listen port (mapped from `PORT` in Docker) | Optional | `8080` / `8081` / `8082` |
| `COURSE_SERVICE_BASE_URL` (canonical; compatibility alias `COURSE_SERVICE_URL`) | Enrollment | Base URL used by `CourseServiceClient` (`${COURSE_SERVICE_BASE_URL:${COURSE_SERVICE_URL:http://localhost:8081}}`; `.env.example` uses the `COURSE_SERVICE_URL` alias) | Optional | `http://localhost:8081` |
| `COURSE_SERVICE_CONNECT_TIMEOUT_MS` | Enrollment | `RestClient` connect timeout (ms) | Optional | `3000` (`15000` in Render) |
| `COURSE_SERVICE_READ_TIMEOUT_MS` | Enrollment | `RestClient` read timeout (ms) | Optional | `5000` (`60000` in Render) |

---

## 11. Running the Application

> **Startup Order:** Start **Course Service (`8081`)** before submitting enrollments via **Enrollment Service (`8082`)**, since `POST /api/enrollments` verifies courses synchronously via Course Service. Use `http://localhost:*` URLs for local runs and the deployed Render/Vercel URLs only for cloud environments.

### Option A — Interactive PowerShell Launchers (Recommended on Windows)

Open three separate PowerShell terminals at the repository root:

```powershell
.\scripts\dev\start-auth-service.ps1
```

```powershell
.\scripts\dev\start-course-service.ps1
```

```powershell
.\scripts\dev\start-enrollment-service.ps1
```

Each script prompts securely (`-AsSecureString`) for the service's MySQL password and the shared `JWT_SECRET`, and `start-auth-service.ps1` offers an optional prompt to bootstrap an initial `ADMIN` user.

### Option B — Direct Maven Wrapper Launch

In each service directory (`backend\auth-service`, `backend\course-service`, `backend\enrollment-service`), export the required environment variables in your shell session (never commit credentials) and run:

```powershell
.\mvnw.cmd spring-boot:run
```

### Start the Frontend

```powershell
cd frontend\learnora-frontend
npm run dev
```

Open `http://localhost:5173`.

---

## 12. Testing

### Automated Test Suites (Verified Passing)

| Suite | Command | Scope | Result |
| :--- | :--- | :--- | :--- |
| **Auth Service** | `cd backend\auth-service; .\mvnw.cmd -B test` | Registration, login, JWT generation/validation, `/me`, Admin bootstrap, exception handling (H2 + MockMvc + Mockito) | **22/22 passed** (`0` failed/skipped) |
| **Course Service** | `cd backend\course-service; .\mvnw.cmd -B test` | CRUD, search, validation, JWT & `ADMIN` role enforcement (H2 + MockMvc + Mockito) | **26/26 passed** (`0` failed/skipped) |
| **Enrollment Service** | `cd backend\enrollment-service; .\mvnw.cmd -B test` | Enrollment creation, duplicate `409`, invalid course `404`, cross-student `403`, `CourseServiceClient` `503` (H2 + MockMvc + `MockRestServiceServer`) | **17/17 passed** (`0` failed/skipped) |
| **Frontend Unit Tests** | `cd frontend\learnora-frontend; node --test src/utils/formatters.test.js` | Fee formatting (`INR`), date formatting, category emblem mapping | **3/3 passed** |
| **Frontend Build** | `cd frontend\learnora-frontend; npm run build` | Production Vite bundle verification | **Passed** |

### Manual Verification & Test Categories (Separate from Automated Suites)

| Category | Result / Status | Verified Scope |
| :--- | :--- | :--- |
| **Automated backend tests** | **65/65 passed** | Auth (`22/22`), Course (`26/26`), Enrollment (`17/17`) |
| **Automated frontend tests** | **3/3 passed** | `node --test src/utils/formatters.test.js` |
| **Browser regression tests (local)** | **6/6 passed** | Student registration/login, catalog search/filtering, enrollment (`201`/`409`/`404`/`400`), Admin course CRUD (`201`/`200`/`200` + `404` after delete), role/unauthenticated route guards, and desktop/mobile (`390x844`) rendering with zero console errors |
| **Manual production smoke tests** | **31 checks completed and reported passed** | Live manual testing via the Vercel production website (`https://learnora-wipro-capstone.vercel.app/`) and deployed Render services: student login & course browsing, student enrollment & My Enrollments persistence, Admin login & course CRUD, Student/Admin route protection, course search & empty search results, all 3 production health endpoints (`/api/auth/health`, `/api/courses/health`, `/api/enrollments/health`), course list / get-by-ID / invalid-ID API responses, and duplicate enrollment prevention (including a direct backend API test) |
| **Automated browser E2E suite against production** | **Not executed** | No automated browser E2E suite (such as Playwright or Cypress) exists in the repository |

- **Additional Verification Note:** Direct browser execution of an `ADMIN` user attempting `POST /api/enrollments` (`403 Forbidden`) was not run manually in the browser; that rule is covered by `EnrollmentIntegrationTest`. See [docs/08_TEST_PLAN.md](docs/08_TEST_PLAN.md) and [docs/11_CLOUD_DEPLOYMENT_RECORD.md](docs/11_CLOUD_DEPLOYMENT_RECORD.md).

---

## 13. Security Notes & Known Limitations

- **Password Hashing:** Auth Service hashes passwords using `BCryptPasswordEncoder` and never returns `passwordHash` in any DTO.
- **Role Enforcement:** `POST /api/auth/register` unconditionally assigns `Role.STUDENT`; `CourseController` write endpoints require `ROLE_ADMIN`; `EnrollmentController` endpoints require `ROLE_STUDENT` and derive `studentId` exclusively from the validated JWT `userId` claim.
- **Database Integrity:** `uk_users_email`, `chk_users_role`, `chk_courses_fee`, `uk_enrollments_student_course`, and `chk_enrollments_status` enforce constraints in storage alongside service-layer checks.
- **CORS & Secrets:** Secrets are externalized via environment variables. All three services configure `allowCredentials(true)` with explicit `CORS_ALLOWED_ORIGINS` (never `*`).
- **Known Limitations:**
  - **Client Token Storage:** The frontend stores the JWT in `sessionStorage` (`learnora.authToken`), scoping sessions per tab; it remains accessible to same-origin scripts (an `HttpOnly` cookie backend flow would be required for full XSS isolation).
  - **Shared HS256 Secret:** All three backend services validate tokens using the same symmetric `JWT_SECRET` rather than asymmetric RS256/JWKS keys.
  - **Stateless Logout:** Logging out clears client `sessionStorage`; there is no server-side token revocation list or refresh-token rotation.
  - **Local Docker Verification:** `docker` is not installed on the development workstation; the three `Dockerfile`s were verified by inspection, local Java 23 builds, and Render Docker deployment logs rather than a local `docker build` run.

---

## 14. Documentation Navigation

Start at the central documentation index: **[docs/README.md](docs/README.md)**

- **Architecture & Requirements:** [docs/04_SYSTEM_ARCHITECTURE.md](docs/04_SYSTEM_ARCHITECTURE.md) · [docs/02_REQUIREMENTS.md](docs/02_REQUIREMENTS.md) · [docs/03_TECH_STACK.md](docs/03_TECH_STACK.md)
- **Database & API Contracts:** [docs/05_DATABASE_DESIGN.md](docs/05_DATABASE_DESIGN.md) · [docs/06_API_SPECIFICATION.md](docs/06_API_SPECIFICATION.md)
- **Deployment & Cloud Record:** [DEPLOYMENT_FREE.md](DEPLOYMENT_FREE.md) · [docs/11_CLOUD_DEPLOYMENT_RECORD.md](docs/11_CLOUD_DEPLOYMENT_RECORD.md)
- **Testing & Capstone Tracking:** [docs/08_TEST_PLAN.md](docs/08_TEST_PLAN.md) · [docs/09_WIPRO_COMPLIANCE_MATRIX.md](docs/09_WIPRO_COMPLIANCE_MATRIX.md) · [docs/07_DEVELOPMENT_ROADMAP.md](docs/07_DEVELOPMENT_ROADMAP.md) · [docs/10_DECISIONS_AND_ASSUMPTIONS.md](docs/10_DECISIONS_AND_ASSUMPTIONS.md)
- **Frontend & Screenshots:** [frontend/learnora-frontend/README.md](frontend/learnora-frontend/README.md) · [screenshots/README.md](screenshots/README.md)
