# Learnora

**Online Learning & Course Enrollment Platform**  
*Discover Skills. Enroll. Grow.*

> **Development Status (Phase 2E — Live Course Catalog, MySQL 8.4.13 & Frontend E2E Verified; Auth, JWT & Enrollment Pending):**
> - **Documentation & Planning:** Completed (`README.md`, `docs/01`–`docs/10`, Phase 1.1 audit complete; pushed through `28b21fb`)
> - **Environment Verification:** Completed (`Git 2.51.2.windows.1`, `Java JDK 23.0.2`, `Node.js v22.17.0`, `npm 11.21.3` / `11.6.2`, `MySQL Server 8.4.13` service `MySQL84` on `127.0.0.1:3306`; Maven Wrapper `3.3.4` configured per service)
> - **Course Service (`:8081`) + Live MySQL (`learnora_course_db`):** **Verified** — `17` automated H2/MockMvc/Mockito tests passing (`0` failures, `0` errors), restricted `learnora_course_app` MySQL setup (`database/03_create_course_app_user.sql`) + secure launcher (`scripts/dev/start-course-service.ps1`), `4` real sample courses persisted via `POST /api/courses`, and live HTTP verification passed for `GET /api/courses/health`, `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/courses/search?title=react`, `GET /api/courses/search?category=Cybersecurity`, combined `title`+`category` search, and HTTP `404` on invalid course ID (`99999`)
> - **React Frontend (`frontend/learnora-frontend` on `:5173`):** **Public Catalog & Pending Auth/Enroll UI Verified** — real Axios integration against `:8081`, live rendering of all `4` MySQL-backed courses, category filtering, search + reset, Course Details (`/courses/:id`), live `404` handling, Motion Preferences (`System` / `Full Motion` / `Reduced Motion` / `Motion Off`), `npm run build` (`vite build` succeeded), browser QA completed, and `7` screenshots saved in `screenshots/frontend/`
> - **Pending Modules & Security:** Auth Service APIs & JWT issuance (`Phase 3`), `ADMIN` JWT protection on Course mutations (`Phase 4`), Enrollment Service APIs (`Phase 5`), protected Student/Admin dashboard flows, and Auth/Enrollment automated & E2E tests (`NOT RUN`)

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

### Current State (Phase 2E — Live Course Catalog & Frontend Public Experience Verified)
```text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/           # Spring Boot 3.5.16 scaffold (:8080, /api/auth/health)
│   ├── course-service/         # Spring Boot 3.5.16 (:8081, MySQL-backed catalog + 17 tests passing)
│   └── enrollment-service/     # Spring Boot 3.5.16 scaffold (:8082, /api/enrollments/health)
├── frontend/
│   └── learnora-frontend/      # React + Vite + Tailwind + Motion SPA (:5173, live Course API)
├── database/
│   ├── 01_init_databases.sql   # MySQL schemas & tables DDL
│   ├── 02_seed_sample_courses.sql # Idempotent sample course seed SQL
│   └── 03_create_course_app_user.sql # Restricted 'learnora_course_app' user script
├── scripts/
│   └── dev/
│       └── start-course-service.ps1 # Interactive secure launcher for :8081
├── docs/                       # Architecture & Blueprint documentation (01–10)
├── screenshots/
│   └── frontend/               # Verified Phase 2E browser screenshots (7 captures)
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
| 08 | [Test Plan](file:///d:/Learnora/docs/08_TEST_PLAN.md) | Pre-coding test suite specification across Auth, Course, Enrollment, Frontend (`NOT RUN`) |
| 09 | [Wipro Compliance Matrix](file:///d:/Learnora/docs/09_WIPRO_COMPLIANCE_MATRIX.md) | Page-by-page mapping of Wipro guidelines and exact evaluation weights |
| 10 | [Decisions & Assumptions](file:///d:/Learnora/docs/10_DECISIONS_AND_ASSUMPTIONS.md) | Architectural decision log, explicit assumptions, and Phase 2 verification items |

---

## 10. Setup & Run Instructions *(Course Service + Live MySQL + Frontend Catalog Verified)*

1. **Prerequisites:** Java `23.0.2`, Node.js `v22.17.0` / npm `11.21.3`, and MySQL Server `8.4.13` (`127.0.0.1:3306`). Backend services include Maven Wrapper (`.\mvnw.cmd`), so global Maven is not required.
2. **Initialize MySQL Databases & Restricted User:** Run `database/01_init_databases.sql` and `database/03_create_course_app_user.sql` interactively as a MySQL admin to provision `learnora_course_db` and the least-privilege `'learnora_course_app'@'127.0.0.1'` account (MySQL generates its random password once; never store passwords in tracked files).
3. **Run Course Service (`:8081`):**
   ```powershell
   # Option A: Secure interactive launcher (prompts password via Read-Host -AsSecureString)
   .\scripts\dev\start-course-service.ps1

   # Option B: Run automated H2/MockMvc/Mockito test suite (17/17 passing)
   cd D:\Learnora\backend\course-service
   .\mvnw.cmd test
   ```
4. **Run React Frontend (`:5173`):**
   ```powershell
   cd D:\Learnora\frontend\learnora-frontend
   npm install
   npm run build
   npm run dev
   ```
5. **Verified Sample Courses in `learnora_course_db`:** *Java & Spring Boot Microservices* (`Java Development`, ₹4,999), *Modern React & Full-Stack Web Engineering* (`Web Development`, ₹3,999), *Applied Data Science & SQL Analytics* (`Data Science`, ₹5,499), and *Application Security & Network Defense* (`Cybersecurity`, ₹4,499).
6. **Auth Service (`:8080`) & Enrollment Service (`:8082`):** Pending implementation in Phases 3–5.

---

## 11. API Documentation & Currently Implemented Endpoints

The complete REST API contract is defined in [06_API_SPECIFICATION.md](file:///d:/Learnora/docs/06_API_SPECIFICATION.md).

- **Course Service (`:8081`) — Implemented (Pending JWT `ADMIN` Guard on Mutations):**
  - `GET /api/courses/health`, `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/courses/search?title=&category=`, `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`
- **Auth Service (`:8080`) — Scaffold Only:** `GET /api/auth/health` (`register`, `login`, `me` pending Phase 3)
- **Enrollment Service (`:8082`) — Scaffold Only:** `GET /api/enrollments/health` (`POST /api/enrollments`, `GET /api/enrollments/student/{studentId}` pending Phase 5)

---

## 12. Project Submission Deliverables Tracker

| # | Required Wipro Deliverable | Current Status |
| :---: | :--- | :--- |
| 1 | Frontend source code (`frontend/learnora-frontend`) | `IMPLEMENTED (Phase 2E Catalog, Details, Motion & Auth-Pending UI)` (`npm run build` & live browser QA verified against `:8081`; Student/Admin protected pages pending Auth/Enrollment) |
| 2 | Backend microservices source code (`backend/auth-service`, `backend/course-service`, `backend/enrollment-service`) | `IN_PROGRESS` (`course-service` live MySQL CRUD/search verified & 17 H2 tests passing; JWT `ADMIN` guard, `auth`, & `enrollment` pending) |
| 3 | Database script (`database/`) | `VERIFIED (Course Schema Live)` (`01_init_databases.sql`, idempotent `02_seed_sample_courses.sql`, `03_create_course_app_user.sql`; 4 courses persisted in `learnora_course_db`) |
| 4 | `README.md` | `UPDATED (Phase 2E)` (documents live MySQL course catalog verification, frontend build/QA, and pending Auth/JWT/Enrollment items) |
| 5 | API documentation / API list | `COMPLETED (Phase 1)` (`docs/06_API_SPECIFICATION.md`) |
| 6 | Screenshots of major screens | `IN_PROGRESS (Phase 2E Frontend Captures)` (`7` screenshots in `screenshots/frontend/`: `home-desktop.png`, `home-catalog.png`, `home-mobile.png`, `course-details.png`, `login.png`, `register.png`, `not-found.png`) |
| 7 | Test cases / results | `IN_PROGRESS` (`course-service`: 17/17 H2/MockMvc/Mockito tests passed + live MySQL HTTP read/search/404 & frontend browser QA verified; Auth/Enrollment & `08_TEST_PLAN.md` full E2E `NOT RUN`) |
| 8 | Git repository link (`learnora-wipro-capstone`) | `ACTIVE` (`main` pushed at `20233ef` -> https://github.com/aryanKDev/learnora-wipro-capstone) |
| 9 | Short project demonstration | `PLANNED` (Phase 10; Dec 4 final submission) |
