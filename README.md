# Learnora

**Online Learning & Course Enrollment Platform**  
*Discover Skills. Enroll. Grow.*

> **Development Status (Phase 2A Complete — Repository & Environment Prepared):**
> - **Documentation:** Completed (`README.md`, `docs/01`–`docs/10`, Phase 1.1 audit complete)
> - **Architecture Planning:** Completed (`PLANNED` blueprint approved for development)
> - **Environment Verification:** Verified (`Git 2.51.2.windows.1`, `Java JDK 23.0.2`, `Node.js v22.17.0`, `npm 11.6.2` installed; `Maven (mvn)`, `MySQL (mysql)`, and `GitHub CLI (gh)` not found on local PATH)
> - **Application Source Code:** Pending (No backend or frontend source code implemented yet)
> - **Testing:** Not started (`NOT RUN`)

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

### Current State (Phase 1 — Documentation Only)
```text
learnora-wipro-capstone/
├── docs/
│   ├── 01_PROJECT_OVERVIEW.md
│   ├── 02_REQUIREMENTS.md
│   ├── 03_TECH_STACK.md
│   ├── 04_SYSTEM_ARCHITECTURE.md
│   ├── 05_DATABASE_DESIGN.md
│   ├── 06_API_SPECIFICATION.md
│   ├── 07_DEVELOPMENT_ROADMAP.md
│   ├── 08_TEST_PLAN.md
│   ├── 09_WIPRO_COMPLIANCE_MATRIX.md
│   └── 10_DECISIONS_AND_ASSUMPTIONS.md
└── README.md
```

### Planned Full Repository Structure (Phases 2–10)
```text
learnora-wipro-capstone/
├── auth-service/           # Planned Spring Boot service (:8080)
├── course-service/         # Planned Spring Boot service (:8081)
├── enrollment-service/     # Planned Spring Boot service (:8082)
├── learnora-frontend/      # Planned React + Vite SPA (:5173)
├── database/               # Planned MySQL init & sample seed SQL scripts
├── docs/                   # Phase 1 Architecture & Blueprint documentation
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

## 10. Planned Setup Instructions *(Not Yet Runnable)*

> **Note:** Source code and SQL scripts have not been generated yet. The procedure below outlines the planned local execution workflow once Phases 2–7 are implemented:

1. **Verify Local Prerequisites:** Confirm compatible Java JDK, Maven, Node.js, npm, and MySQL Server installations.
2. **Initialize MySQL Databases:** Run the planned `database/01_init_databases.sql` (and optional sample course seed script) on local MySQL (`localhost:3306`) to create `learnora_auth_db`, `learnora_course_db`, and `learnora_enrollment_db`.
3. **Configure Environment Variables:** Set local externalized configuration (`JWT_SECRET`, database username/password, and optional initial admin bootstrap variables `LEARNORA_ADMIN_EMAIL` / `LEARNORA_ADMIN_PASSWORD` — never committed to Git).
4. **Start Backend Microservices:** Launch `auth-service` (`8080`), `course-service` (`8081`), and `enrollment-service` (`8082`) via Maven (`mvn spring-boot:run`).
5. **Start React Frontend:** Install npm dependencies in `learnora-frontend` and launch Vite dev server (`npm run dev` on `http://localhost:5173`).

---

## 11. Planned API Documentation Reference

The complete REST API contract—including path/query parameters, validation rules, status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`, `503`), JSON request/response examples, and uniform error schema—is defined in [06_API_SPECIFICATION.md](file:///d:/Learnora/docs/06_API_SPECIFICATION.md).

Summary of planned endpoints:
- **Auth Service (`:8080`):** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Course Service (`:8081`):** `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/courses/search`, `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`
- **Enrollment Service (`:8082`):** `POST /api/enrollments`, `GET /api/enrollments/student/{studentId}`

---

## 12. Project Submission Deliverables Tracker

| # | Required Wipro Deliverable | Planned Status |
| :---: | :--- | :--- |
| 1 | Frontend source code (`learnora-frontend`) | `PLANNED` |
| 2 | Backend microservices source code (`auth-service`, `course-service`, `enrollment-service`) | `PLANNED` |
| 3 | Database script (`database/`) | `PLANNED` (SQL blueprint documented in `05_DATABASE_DESIGN.md`) |
| 4 | `README.md` | `COMPLETED (Phase 1–2A)` (to be updated with live setup/results in Phase 9) |
| 5 | API documentation / API list | `COMPLETED (Phase 1)` (`docs/06_API_SPECIFICATION.md`) |
| 6 | Screenshots of major screens | `PLANNED` (Phase 9) |
| 7 | Test cases / results | `SPECIFIED / NOT RUN` (`docs/08_TEST_PLAN.md`; execution in Phase 8) |
| 8 | Git repository link (`learnora-wipro-capstone`) | `LOCAL REPO INITIALIZED (main)` — pending GitHub remote creation & push (`https://github.com/aryanKDev/learnora-wipro-capstone`) |
| 9 | Short project demonstration | `PLANNED` (Phase 10; Dec 4 final submission) |
