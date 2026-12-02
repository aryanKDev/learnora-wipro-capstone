# Learnora

**Online Learning & Course Enrollment Platform**  
*Discover Skills. Enroll. Grow.*

> **Development Status (Phase 2B — Course Service Core Implemented & Tested; Pending MySQL Runtime & JWT Integration):**
> - **Documentation & Planning:** Completed (`README.md`, `docs/01`–`docs/10`, Phase 1.1 audit complete; pushed to `origin/main`)
> - **Environment Verification:** Completed (`Git 2.51.2.windows.1`, `Java JDK 23.0.2`, `Node.js v22.17.0`, `npm 11.6.2`, `MySQL Server 8.4.13` running on `127.0.0.1:3306`; Maven Wrapper `3.3.4` / Maven `3.10.2` configured per service)
> - **Implemented:** `backend/course-service` (`:8081`) REST CRUD & search APIs, JPA entity/repository, DTO validation, `GlobalExceptionHandler`, stateless/CORS `SecurityConfig`, plus `database/` SQL scripts, `.env.example`, and initial scaffolds for `auth-service` (`:8080`) & `enrollment-service` (`:8082`)
> - **Build & Tests Verified:** `course-service` `.\mvnw.cmd test` (`17` tests passed: `8` MockMvc, `7` Mockito unit, `2` H2 Spring Boot context/JPA) and `.\mvnw.cmd package -DskipTests` succeeded
> - **MySQL Runtime Verified:** **Pending** (live MySQL execution against `learnora_course_db` awaits runtime `DB_USERNAME`/`DB_PASSWORD` env vars)
> - **Pending Modules & Security:** Auth Service APIs & JWT issuance (`Phase 3`), `ADMIN` JWT protection on Course mutations (`Phase 4`), Enrollment Service APIs (`Phase 5`), React Frontend (`frontend/learnora-frontend`), and Auth/Enrollment/Frontend tests (`NOT RUN`)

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

### Current State (Phase 2B — Backend Scaffolds & Course Service Implemented)
```text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/           # Spring Boot 3.5.16 scaffold (:8080, /api/auth/health)
│   ├── course-service/         # Spring Boot 3.5.16 (:8081, CRUD + search + 17 tests passing)
│   └── enrollment-service/     # Spring Boot 3.5.16 scaffold (:8082, /api/enrollments/health)
├── frontend/
│   └── learnora-frontend/      # Directory created; React + Vite app pending
├── database/
│   ├── 01_init_databases.sql   # MySQL schemas & tables DDL
│   └── 02_seed_sample_courses.sql
├── docs/                       # Phase 1 Architecture & Blueprint documentation (01–10)
├── screenshots/                # Reserved for Phase 9 screen captures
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

## 10. Setup & Run Instructions *(Course Service Build Verified; Live MySQL Runtime Pending)*

1. **Prerequisites:** Java `23.0.2`, Node.js `v22.17.0` / npm `11.6.2`, and MySQL Server `8.4.13` (`127.0.0.1:3306`). Backend services include Maven Wrapper (`.\mvnw.cmd`), so global Maven is not required.
2. **Initialize MySQL Databases:** Run `database/01_init_databases.sql` (and optionally `database/02_seed_sample_courses.sql`) using your local MySQL `root` or configured user to ensure `learnora_auth_db`, `learnora_course_db`, and `learnora_enrollment_db` tables exist.
3. **Configure Environment Variables:** Copy `.env.example` patterns into your local shell or `.env` (never committed to Git):
   - `DB_USERNAME`, `DB_PASSWORD` (required for live MySQL connections)
   - Optional overrides: `COURSE_DB_URL`, `AUTH_DB_URL`, `ENROLLMENT_DB_URL`, `CORS_ALLOWED_ORIGINS` (`http://localhost:5173`), `JWT_SECRET` (required in Phase 3+)
4. **Verify & Run Course Service (`:8081`):**
   ```powershell
   cd D:\Learnora\backend\course-service
   .\mvnw.cmd test
   .\mvnw.cmd package -DskipTests
   .\mvnw.cmd spring-boot:run
   ```
5. **Auth Service (`:8080`), Enrollment Service (`:8082`), and React Frontend (`:5173`):** Scaffolding/implementation in progress in subsequent phases.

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
| 1 | Frontend source code (`frontend/learnora-frontend`) | `PLANNED` (Directory created) |
| 2 | Backend microservices source code (`backend/auth-service`, `backend/course-service`, `backend/enrollment-service`) | `IN_PROGRESS` (`course-service` CRUD implemented & H2-tested; `auth` & `enrollment` scaffolded) |
| 3 | Database script (`database/`) | `CREATED` (`01_init_databases.sql`, `02_seed_sample_courses.sql`; live execution pending) |
| 4 | `README.md` | `UPDATED (Phase 2B)` (to be finalized with live runtime & screenshots in Phase 9) |
| 5 | API documentation / API list | `COMPLETED (Phase 1)` (`docs/06_API_SPECIFICATION.md`) |
| 6 | Screenshots of major screens | `PLANNED` (Phase 9) |
| 7 | Test cases / results | `IN_PROGRESS` (`course-service`: 17 H2/MockMvc/Mockito tests passed; `08_TEST_PLAN.md` E2E cases `NOT RUN`) |
| 8 | Git repository link (`learnora-wipro-capstone`) | `ACTIVE` (`main` pushed at `20233ef` -> https://github.com/aryanKDev/learnora-wipro-capstone) |
| 9 | Short project demonstration | `PLANNED` (Phase 10; Dec 4 final submission) |
