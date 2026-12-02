# Learnora

**Online Learning & Course Enrollment Platform**  
*Discover Skills. Enroll. Grow.*

> **Development Status (Phase 6 — Full-Stack Auth & Student E2E Live Verified; Admin UI Implemented & Pending Live Admin Credentials):**
> - **Documentation & Planning:** Completed (`README.md`, `docs/01`–`docs/10`; pushed through `debd241`, updated through Phase 6)
> - **Environment Verification:** Completed (`Git 2.51.2.windows.1`, `Java JDK 23.0.2`, `Node.js v22.17.0`, `npm 11.21.3` / `11.6.2`, `MySQL Server 8.4.13` service `MySQL84` on `127.0.0.1:3306`; Maven Wrapper `3.3.4` configured per service)
> - **User/Auth Service (`:8080`):** **Implemented, H2-Tested (`22/22`) & Live Student Flow Verified** — `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, interactive controlled `ADMIN` bootstrap (`AdminBootstrapInitializer`, `@Profile("!test")`), restricted DB script (`04_create_auth_app_user.sql`), and secure launcher (`start-auth-service.ps1`)
> - **Course Service (`:8081`):** **Implemented, Live Catalog Verified & `ROLE_ADMIN` JWT Protected (`26/26` H2 tests)** — HS256 JWT filter (`jjwt 0.12.6`), public `GET`s (`200`), `POST`/`PUT`/`DELETE` (`401`/`403` live `STUDENT` verified; live `ADMIN` CRUD pending provisioned credentials), `4` live courses in `learnora_course_db`
> - **Enrollment Service (`:8082`):** **Implemented, H2-Tested (`17/17`) & Live Student MySQL Flow Verified** — `GET /api/enrollments/health` (`200`), `POST /api/enrollments` (`201` verified live against `learnora_enrollment_db` + `:8081` `RestClient` check), duplicate `409` guard, `GET /api/enrollments/my` (`200` live verified), `GET /api/enrollments/student/{studentId}` (`403` cross-student guard), restricted DB script (`05_create_enrollment_app_user.sql`), and secure launcher (`start-enrollment-service.ps1`)
> - **React Frontend (`frontend/learnora-frontend` on `:5173`):** **Phase 6 Microservices Integration Complete (`sessionStorage` JWT)** — `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, live `CourseDetailPage` enrollment, `StudentDashboardPage` (`/dashboard`), `MyEnrollmentsPage` (`/my-enrollments`), and Admin CRUD UI (`/admin`, `/admin/courses`, `/admin/courses/new`, `/admin/courses/:id/edit`). Live browser E2E Student flow & mobile (`390x844`) layout verified (`0` console errors); live `ADMIN` browser CRUD verification pending provisioned `ADMIN` credentials

---

## 1. Project Introduction

**Learnora** (`learnora-wipro-capstone`) is a full-stack online learning and course registration platform designed as a Wipro Capstone Project based on the requirements of the original *SkillConnect* case study.

The platform enables **Students** to register, log in, discover available training courses, search by course name or category, inspect complete course details, enroll in courses (with duplicate-enrollment prevention), and manage their enrollments. It enables **Administrators** to log in securely and manage the course catalog by adding, updating, viewing, and deleting courses.

> **Attribution Note:** *SkillConnect* is referenced only as the original Wipro case study specification. The application's brand name is **Learnora**, and Learnora is an independent capstone project not officially owned, certified, or endorsed by Wipro.

---

## 2. Problem Statement

Without a centralized learning registration system, training workflows suffer from fragmented course spreadsheets, manual sign-ups, unvalidated course references, and duplicate student registrations. Learnora solves this by providing a unified, role-secured web portal backed by independent, domain-focused microservices and isolated MySQL databases.

---

## 3. Objectives

1. Deliver a responsive **React JS** web application with clean Student and Admin experiences.
2. Separate backend capabilities into independent **Spring Boot** microservices (**Course Service** and **Enrollment Service** as mandatory services, plus **User/Auth Service** for dedicated authentication).
3. Enforce stateless **JWT authentication** and **role-based authorization** (`STUDENT` and `ADMIN`) via **Spring Security** and **BCrypt**.
4. Ensure reliable **REST-based inter-service communication** (`Enrollment Service` -> `Course Service`) and database-level duplicate-enrollment prevention in **MySQL**.
5. Produce complete technical documentation, database scripts, automated tests, and submission deliverables aligned with Wipro evaluation criteria.

---

## 4. Selected Technology Stack *(Planned)*

> Exact installed software versions will be verified against the local development environment at the start of Phase 2 before scaffolding.

| Layer | Selected Technologies |
| :--- | :--- |
| **Frontend** | React JS, Vite, JavaScript (ES6+), React Router, Axios, Tailwind CSS, Responsive CSS |
| **Backend** | Java, Spring Boot, Spring Web, Spring Data JPA, Spring Security, JWT (HS256), REST APIs, `RestClient`, Maven |
| **Database** | MySQL Server (3 isolated schemas: `learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db`) |
| **Testing** | JUnit 5, Mockito, Spring Boot Test (`MockMvc`) |
| **Version Control** | Git, GitHub (`learnora-wipro-capstone`) |

---

## 5. Proposed Architecture

```mermaid
flowchart LR
    UI["React + Vite SPA<br/>Port 5173"]
    Auth["User/Auth Service<br/>Port 8080"]
    Course["Course Service<br/>Port 8081"]
    Enroll["Enrollment Service<br/>Port 8082"]

    AuthDB[("learnora_auth_db<br/>MySQL :3306")]
    CourseDB[("learnora_course_db<br/>MySQL :3306")]
    EnrollDB[("learnora_enrollment_db<br/>MySQL :3306")]

    UI -->|"Auth + JWT"| Auth
    UI -->|"Catalog / Admin CRUD"| Course
    UI -->|"Enrollments"| Enroll
    Enroll -->|"REST Course Check"| Course

    Auth --- AuthDB
    Course --- CourseDB
    Enroll --- EnrollDB
```

---

## 6. Microservices Overview *(Planned)*

| Service | Port | Requirement Type | Database Owned | Core Responsibilities |
| :--- | :---: | :--- | :--- | :--- |
| **User/Auth Service** (`auth-service`) | `8080` | Optional Wipro MS *(Learnora Design Decision)* | `learnora_auth_db` (`users`) | Student registration, login, BCrypt hashing, HS256 JWT issuance, `/api/auth/me`, controlled local Admin bootstrap |
| **Course Service** (`course-service`) | `8081` | **Mandatory** Wipro MS #1 | `learnora_course_db` (`courses`) | Public course listing, detail lookup, search by name/category, Admin-only Add/Update/Delete |
| **Enrollment Service** (`enrollment-service`) | `8082` | **Mandatory** Wipro MS #2 | `learnora_enrollment_db` (`enrollments`) | Student enrollment creation, duplicate-enrollment prevention, student enrollment history, REST verification against Course Service |

---

## 7. Planned Features

### Student Features
- Public registration (`STUDENT` role only) and secure login
- Browse all courses with search by title and filter by category
- View full course details (title, category, description, duration, trainer, fee)
- One-click enrollment with confirmation modal and duplicate-enrollment protection
- "My Enrollments" view showing enrolled courses, enrollment date, and status
- Profile overview and logout

### Administrator Features
- Protected Admin login (`ADMIN` role)
- Admin Dashboard and Course Management table
- Add new courses with client- and server-side validation
- Update existing course details
- Delete courses with confirmation prompt

---

## 8. Folder Structure

### Current State (Phase 6 — Full-Stack Frontend + Microservices Integration)
```text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/           # Spring Boot 3.5.16 (:8080, register/login/me + HS256 JWT + 22 tests passing)
│   ├── course-service/         # Spring Boot 3.5.16 (:8081, MySQL catalog + ADMIN JWT + 26 tests passing)
│   └── enrollment-service/     # Spring Boot 3.5.16 (:8082, STUDENT JWT + RestClient + 17 tests passing)
├── frontend/
│   └── learnora-frontend/      # React + Vite + Tailwind + Motion SPA (:5173, Auth/Course/Enrollment Axios + JWT UI)
├── database/
│   ├── 01_init_databases.sql         # MySQL schemas & tables DDL
│   ├── 02_seed_sample_courses.sql    # Idempotent sample course seed SQL
│   ├── 03_create_course_app_user.sql # Restricted 'learnora_course_app' user script
│   ├── 04_create_auth_app_user.sql   # Restricted 'learnora_auth_app' user script
│   └── 05_create_enrollment_app_user.sql # Restricted 'learnora_enrollment_app' user script
├── scripts/
│   └── dev/
│       ├── start-auth-service.ps1       # Interactive secure launcher for :8080
│       ├── start-course-service.ps1     # Interactive secure launcher for :8081
│       └── start-enrollment-service.ps1 # Interactive secure launcher for :8082
├── docs/                       # Architecture & Blueprint documentation (01–10)
├── screenshots/
│   └── frontend/               # Verified browser screenshots (9 captures: catalog, auth, student flows)
├── .env.example                # Placeholder environment variables (no secrets)
├── .gitignore
└── README.md
```

---

## 9. Documentation Index

| # | Document | Summary |
| :---: | :--- | :--- |
| 01 | [Project Overview](file:///d:/Learnora/docs/01_PROJECT_OVERVIEW.md) | Identity, problem statement, objectives, scope boundaries, evaluation weights |
| 02 | [Requirements & Frontend IA](file:///d:/Learnora/docs/02_REQUIREMENTS.md) | Functional/non-functional requirements, routes, reusable components, user-flow diagrams |
| 03 | [Technology Stack](file:///d:/Learnora/docs/03_TECH_STACK.md) | Locked frontend, backend, database, and testing stack with exclusion rules |
| 04 | [System Architecture](file:///d:/Learnora/docs/04_SYSTEM_ARCHITECTURE.md) | Microservice diagram, ports, error propagation, JWT & BCrypt security design |
| 05 | [Database Design](file:///d:/Learnora/docs/05_DATABASE_DESIGN.md) | Three-database MySQL ownership model, ER diagram, table schemas, SQL script plan |
| 06 | [API Specification](file:///d:/Learnora/docs/06_API_SPECIFICATION.md) | Full REST endpoint contracts, JSON examples, status codes, standard error schema |
| 07 | [Development Roadmap](file:///d:/Learnora/docs/07_DEVELOPMENT_ROADMAP.md) | 10-phase roadmap, task IDs, priorities, dependencies, Dec 3–4, 2026 milestones |
| 08 | [Test Plan](file:///d:/Learnora/docs/08_TEST_PLAN.md) | Automated & live E2E test results across Auth, Course, Enrollment, and Frontend |
| 09 | [Wipro Compliance Matrix](file:///d:/Learnora/docs/09_WIPRO_COMPLIANCE_MATRIX.md) | Page-by-page mapping of Wipro guidelines and exact evaluation weights |
| 10 | [Decisions & Assumptions](file:///d:/Learnora/docs/10_DECISIONS_AND_ASSUMPTIONS.md) | Architectural decision log, explicit assumptions, and Phase 2 verification items |

---

## 10. Setup & Run Instructions *(All 3 Microservices & React Frontend Integrated)*

1. **Prerequisites:** Java `23.0.2`, Node.js `v22.17.0` / npm `11.21.3`, and MySQL Server `8.4.13` (`127.0.0.1:3306`). Backend services include Maven Wrapper (`.\mvnw.cmd`), so global Maven is not required.
2. **Initialize MySQL Databases & Restricted Users:** Run `database/01_init_databases.sql`, `03_create_course_app_user.sql`, `04_create_auth_app_user.sql`, and `05_create_enrollment_app_user.sql` interactively as a MySQL admin to provision `learnora_course_db`, `learnora_auth_db`, `learnora_enrollment_db`, and their least-privilege app users (`@127.0.0.1`, MySQL-generated random passwords).
3. **Run Auth Service (`:8080`):**
   ```powershell
   .\scripts\dev\start-auth-service.ps1
   # Or run tests (22/22 passing):
   cd D:\Learnora\backend\auth-service; .\mvnw.cmd test
   ```
   - **Optional Development `ADMIN` Bootstrap (Interactive):** When starting Auth Service with `.\scripts\dev\start-auth-service.ps1`, answer `Y` to *"Do you want to bootstrap a development ADMIN account? (Y/N)"* and enter a valid admin email plus a hidden password (`>= 8` characters via `Read-Host -AsSecureString`). The script places `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` only into the current launcher process environment, never writes or prints secrets, and clears all sensitive memory buffers and environment variables in `finally`. `AdminBootstrapInitializer` (`@Profile("!test")`) creates the `ADMIN` account only if that email does not already exist and never overwrites existing accounts or passwords; answering `N` leaves all Admin bootstrap variables unset.
   - **Public Registration vs. Admin Bootstrap:** Public self-registration (`POST /api/auth/register` and `/register`) uses `RegisterRequest` without a `role` field and `AuthServiceImpl` unconditionally assigns `Role.STUDENT`, so public registration can never create an `ADMIN` account.
4. **Run Course Service (`:8081`):**
   ```powershell
   # Enter the exact same JWT_SECRET used by Auth Service
   .\scripts\dev\start-course-service.ps1
   # Or run tests (26/26 passing):
   cd D:\Learnora\backend\course-service; .\mvnw.cmd test
   ```
5. **Run Enrollment Service (`:8082`):**
   ```powershell
   # Enter the exact same JWT_SECRET used by Auth & Course services
   .\scripts\dev\start-enrollment-service.ps1
   # Or run tests (17/17 passing):
   cd D:\Learnora\backend\enrollment-service; .\mvnw.cmd test
   ```
6. **Run React Frontend (`:5173`):**
   ```powershell
   cd D:\Learnora\frontend\learnora-frontend
   Copy-Item .env.example .env -ErrorAction Ignore
   npm install
   npm run build
   npm run dev
   ```
   - Frontend env vars (`.env`): `VITE_AUTH_API_BASE_URL=http://localhost:8080`, `VITE_COURSE_API_BASE_URL=http://localhost:8081`, `VITE_ENROLLMENT_API_BASE_URL=http://localhost:8082`.
   - **JWT Storage Note:** Tokens are held in browser `sessionStorage` (`learnora.authToken`) so sessions stay isolated per tab and clear on tab close (opening a new tab requires signing in again, and an `HttpOnly` cookie mechanism would be required to shield tokens from same-origin scripts).
7. **Verified Sample Courses in `learnora_course_db`:** *Java & Spring Boot Microservices* (`Java Development`, ₹4,999), *Modern React & Full-Stack Web Engineering* (`Web Development`, ₹3,999), *Applied Data Science & SQL Analytics* (`Data Science`, ₹5,499), and *Application Security & Network Defense* (`Cybersecurity`, ₹4,499).

---

## 11. API Documentation & Currently Implemented Endpoints

The complete REST API contract is defined in [06_API_SPECIFICATION.md](file:///d:/Learnora/docs/06_API_SPECIFICATION.md).

- **User/Auth Service (`:8080`) — Implemented (`22/22` H2 tests + live Student HTTP checks verified):**
  - `GET /api/auth/health`, `POST /api/auth/register` (`STUDENT` only), `POST /api/auth/login` (BCrypt + HS256 JWT), `GET /api/auth/me` (`Bearer <JWT>`)
- **Course Service (`:8081`) — Implemented (`26/26` H2 tests + live MySQL catalog & `401`/`403` checks verified):**
  - Public: `GET /api/courses/health`, `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/courses/search?title=&category=`
  - `ROLE_ADMIN` JWT Protected: `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`
- **Enrollment Service (`:8082`) — Implemented & H2-Tested (`17/17`; live MySQL run pending):**
  - Public: `GET /api/enrollments/health`
  - `ROLE_STUDENT` JWT Protected: `POST /api/enrollments`, `GET /api/enrollments/my`, `GET /api/enrollments/student/{studentId}` (`403` cross-student guard)

---

## 12. Project Submission Deliverables Tracker

| # | Required Wipro Deliverable | Current Status |
| :---: | :--- | :--- |
| 1 | Frontend source code (`frontend/learnora-frontend`) | `IMPLEMENTED (Phase 6 Integrated)` (`npm run build`, formatter unit tests `3/3`, desktop & mobile `390x844` QA, and live Student E2E against `:8080`/`:8081`/`:8082` verified; Admin CRUD UI implemented & build-verified, pending live `ADMIN` credentials) |
| 2 | Backend microservices source code (`backend/auth-service`, `backend/course-service`, `backend/enrollment-service`) | `IMPLEMENTED & H2/LIVE VERIFIED` (`auth` 22/22 + live Student checks, `course` 26/26 + live MySQL & `401`/`403`, `enrollment` 17/17 + live MySQL Student enrollment & history verified) |
| 3 | Database script (`database/`) | `IN_PROGRESS` (`01`–`05` scripts created and Auth, Course, & Enrollment MySQL schemas live; `04`/`05` interactive verification notes tracked) |
| 4 | `README.md` | `UPDATED (Phase 7A)` (documents full-stack integration, `.env` variables, `sessionStorage` JWT choice, optional development Admin bootstrap vs. Student registration, and verified E2E results) |
| 5 | API documentation / API list | `COMPLETED (Phase 1)` (`docs/06_API_SPECIFICATION.md`) |
| 6 | Screenshots of major screens | `UPDATED (Phase 6 Captures)` (`9` screenshots in `screenshots/frontend/`: `home-desktop.png`, `home-catalog.png`, `home-mobile.png`, `course-details.png`, `login.png`, `register.png`, `student-dashboard.png`, `my-enrollments.png`, `not-found.png`) |
| 7 | Test cases / results | `IN_PROGRESS` (`auth`: 22/22, `course`: 26/26, `enrollment`: 17/17 H2/MockMvc/Mockito + frontend formatters `3/3` + live Student E2E passed; live `ADMIN` CRUD E2E pending credentials) |
| 8 | Git repository link (`learnora-wipro-capstone`) | `ACTIVE` (`main` pushed at `debd241` -> https://github.com/aryanKDev/learnora-wipro-capstone) |
| 9 | Short project demonstration | `PLANNED` (Phase 10; Dec 4 final submission) |
