# Learnora

**Online Learning & Course Enrollment Platform**  
*Discover Skills. Enroll. Grow.*

> **Project Status — Phase 8: Final Regression & Submission Audit Complete**
>
> Learnora is implemented as a React frontend backed by three independent Spring Boot microservices and three isolated MySQL schemas.
>
> - **Auth Service (:8080):** Implemented; BCrypt password hashing, STUDENT-only public registration, HS256 JWT login/profile, and controlled development ADMIN bootstrap. Live health, registration, login, profile, and invalid-token checks passed.
> - **Course Service (:8081):** Implemented; public catalog/search/detail endpoints and ADMIN-protected create/update/delete operations. Live catalog checks and Admin UI CRUD passed.
> - **Enrollment Service (:8082):** Implemented; STUDENT-protected enrollment and personal enrollment history, duplicate protection, and REST validation against Course Service. Live student enrollment, duplicate rejection, ownership isolation, and missing-course handling passed.
> - **React frontend (:5173):** Integrated with all three services. Student registration/login, course discovery, enrollment, My Enrollments, and Admin course management were verified in the browser. Desktop and mobile checks reported no console errors.
> - **Automated regression:** 65/65 backend tests and 3/3 frontend unit tests passed; all three Maven clean-package builds and the Vite production build succeeded.
> - **Remaining verification note:** Live ADMIN access to the Enrollment Service (expected HTTP 403) was not executed through the browser runtime. The corresponding automated security tests passed.
> - **Repository:** Public GitHub repository, latest project commit: [7f95085](https://github.com/aryanKDev/learnora-wipro-capstone/commit/7f950851223ab7b3c18ec20a5ef975f25da1f779).

---

## 1. Project Introduction

**Learnora** is a full-stack online learning and course enrollment platform developed as a Wipro Capstone Project based on the original *SkillConnect* case study requirements.

The platform enables **Students** to register, log in, discover and search training courses, view course details, enroll, and manage their enrollments. It enables **Administrators** to log in and manage the course catalog by adding, updating, viewing, and deleting courses.

> **Attribution:** SkillConnect is referenced as the original Wipro case study specification. Learnora is an independent capstone project and is not officially owned, certified, or endorsed by Wipro.

## 2. Problem Statement

Training workflows can rely on fragmented spreadsheets, manual sign-ups, unvalidated course references, and duplicate student registrations. Learnora provides a unified web portal backed by independent, domain-focused microservices and isolated MySQL databases.

## 3. Objectives

1. Deliver a responsive React web application with Student and Admin experiences.
2. Separate backend capabilities into independent Spring Boot microservices: Course Service and Enrollment Service as the mandatory services, plus a dedicated User/Auth Service.
3. Enforce stateless JWT authentication and role-based authorization for STUDENT and ADMIN using Spring Security and BCrypt.
4. Provide REST-based inter-service communication from Enrollment Service to Course Service.
5. Prevent duplicate student-course enrollments at application and database levels.
6. Provide technical documentation, database scripts, automated tests, screenshots, and submission evidence.

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, JavaScript (ES6+), React Router, Axios, Tailwind CSS, Motion |
| **Backend** | Java, Spring Boot, Spring Web, Spring Data JPA, Spring Security, JJWT 0.12.6, REST APIs, RestClient, Maven Wrapper |
| **Database** | MySQL 8.4; isolated schemas: learnora_auth_db, learnora_course_db, learnora_enrollment_db |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, H2, MockRestServiceServer, Node.js test runner |
| **Version Control** | Git and GitHub |

## 5. Implemented Architecture

~~~mermaid
flowchart LR
    UI["React + Vite SPA<br/>Port 5173"]
    Auth["User/Auth Service<br/>Port 8080"]
    Course["Course Service<br/>Port 8081"]
    Enroll["Enrollment Service<br/>Port 8082"]

    AuthDB[("learnora_auth_db")]
    CourseDB[("learnora_course_db")]
    EnrollDB[("learnora_enrollment_db")]

    UI -->|"Registration / Login / JWT"| Auth
    UI -->|"Catalog / Admin CRUD"| Course
    UI -->|"Student Enrollments"| Enroll
    Enroll -->|"REST course existence check"| Course

    Auth --- AuthDB
    Course --- CourseDB
    Enroll --- EnrollDB
~~~

Each service owns its database schema. Enrollment Service does not use cross-database foreign keys; it verifies course existence through Course Service REST communication.

## 6. Microservices

| Service | Port | Requirement | Database | Responsibilities |
| :--- | :---: | :--- | :--- | :--- |
| **User/Auth Service** (auth-service) | 8080 | Additional Learnora service | learnora_auth_db | Student registration, login, BCrypt hashing, HS256 JWT issuance, current-user profile, controlled local Admin bootstrap |
| **Course Service** (course-service) | 8081 | Mandatory Wipro MS #1 | learnora_course_db | Public course listing, detail lookup, search, Admin-only create/update/delete |
| **Enrollment Service** (enrollment-service) | 8082 | Mandatory Wipro MS #2 | learnora_enrollment_db | Student enrollment, duplicate prevention, personal enrollment history, REST verification against Course Service |

## 7. Implemented Features

### Student
- Public registration with STUDENT role enforced by the backend.
- Secure login and current-user profile retrieval.
- Browse courses, search by title, and filter by category.
- View complete course details.
- Enroll with confirmation and duplicate-enrollment prevention.
- View personal enrollments, enrollment dates, and status.
- Student dashboard, session handling, and logout.

### Administrator
- Protected ADMIN login and role-aware navigation.
- Admin dashboard and course management.
- Add courses with validation.
- Update existing course details.
- Delete courses with a confirmation step.
- Backend authorization protects all course write operations.

## 8. Repository Structure

~~~text
learnora-wipro-capstone/
├── backend/
│   ├── auth-service/                 # Spring Boot Auth Service (:8080)
│   ├── course-service/               # Spring Boot Course Service (:8081)
│   └── enrollment-service/           # Spring Boot Enrollment Service (:8082)
├── frontend/
│   └── learnora-frontend/            # React + Vite application (:5173)
├── database/
│   ├── 01_init_databases.sql
│   ├── 02_seed_sample_courses.sql
│   ├── 03_create_course_app_user.sql
│   ├── 04_create_auth_app_user.sql
│   └── 05_create_enrollment_app_user.sql
├── scripts/
│   └── dev/
│       ├── start-auth-service.ps1
│       ├── start-course-service.ps1
│       └── start-enrollment-service.ps1
├── docs/                             # Project documentation (01–10)
├── screenshots/
│   └── frontend/                     # Major desktop and mobile screens
├── .env.example
├── .gitignore
└── README.md
~~~

## 9. Documentation

| # | Document | Contents |
| :---: | :--- | :--- |
| 01 | [Project Overview](docs/01_PROJECT_OVERVIEW.md) | Identity, problem statement, objectives, scope, evaluation weights |
| 02 | [Requirements & Frontend IA](docs/02_REQUIREMENTS.md) | Functional and non-functional requirements, routes, user flows |
| 03 | [Technology Stack](docs/03_TECH_STACK.md) | Frontend, backend, database, and testing stack |
| 04 | [System Architecture](docs/04_SYSTEM_ARCHITECTURE.md) | Microservices, ports, inter-service communication, security |
| 05 | [Database Design](docs/05_DATABASE_DESIGN.md) | MySQL ownership model, ER diagram, table schemas |
| 06 | [API Specification](docs/06_API_SPECIFICATION.md) | REST endpoints, request/response examples, status codes |
| 07 | [Development Roadmap](docs/07_DEVELOPMENT_ROADMAP.md) | Phases, tasks, priorities, dependencies, progress |
| 08 | [Test Plan](docs/08_TEST_PLAN.md) | Automated and live verification results |
| 09 | [Wipro Compliance Matrix](docs/09_WIPRO_COMPLIANCE_MATRIX.md) | Mapping to Wipro case study requirements and evaluation criteria |
| 10 | [Decisions & Assumptions](docs/10_DECISIONS_AND_ASSUMPTIONS.md) | Architecture decisions, assumptions, trade-offs |

## 10. Setup and Run Instructions

### Prerequisites

The local development environment used for verification:

- Java JDK 23.0.2
- Node.js 22.17.0 and npm 11.21.3
- MySQL Server 8.4.13
- Maven Wrapper 3.3.4 (included per backend service; global Maven is not required)

### 1. Initialize MySQL

Run the following scripts interactively as a MySQL administrator:

1. database/01_init_databases.sql — create the three schemas and tables.
2. database/02_seed_sample_courses.sql — seed the sample catalog.
3. database/03_create_course_app_user.sql — create the restricted Course Service account.
4. database/04_create_auth_app_user.sql — create the restricted Auth Service account.
5. database/05_create_enrollment_app_user.sql — create the restricted Enrollment Service account.

The application-user scripts generate random passwords. Store each generated password securely and enter it only into the corresponding service launcher prompt. The accounts are scoped to their respective schemas.

### 2. Start Auth Service (port 8080)

From the repository root in PowerShell:

~~~powershell
.\scripts\dev\start-auth-service.ps1
~~~

Enter the Auth database application credentials and a JWT signing secret. The same JWT_SECRET must be supplied to all three backend services.

For a local development Admin account, answer Y to the optional Admin bootstrap prompt and enter an email plus a hidden password of at least 8 characters. The bootstrap is idempotent: an existing account is not overwritten. Answer N when no bootstrap is required. Public registration always assigns STUDENT and cannot create an ADMIN account.

### 3. Start Course Service (port 8081)

Open another PowerShell terminal at the repository root:

~~~powershell
.\scripts\dev\start-course-service.ps1
~~~

Enter the Course database application credentials and the exact same JWT_SECRET used by Auth Service.

### 4. Start Enrollment Service (port 8082)

Open another PowerShell terminal at the repository root:

~~~powershell
.\scripts\dev\start-enrollment-service.ps1
~~~

Enter the Enrollment database application credentials and the same JWT_SECRET. The default Course Service base URL is http://localhost:8081.

### 5. Start React Frontend (port 5173)

Open another terminal:

~~~powershell
cd frontend\learnora-frontend
Copy-Item .env.example .env -ErrorAction Ignore
npm install
npm run dev
~~~

Open http://localhost:5173.

Frontend environment variables:

~~~dotenv
VITE_AUTH_API_BASE_URL=http://localhost:8080
VITE_COURSE_API_BASE_URL=http://localhost:8081
VITE_ENROLLMENT_API_BASE_URL=http://localhost:8082
~~~

No backend passwords or JWT signing secrets belong in the Vite frontend environment.

### JWT Session Note

The frontend stores the access token in browser sessionStorage. This scopes the session to a tab and clears it when the tab closes, but same-origin scripts can access sessionStorage. An HttpOnly-cookie architecture would be needed to prevent JavaScript access to the token. The current implementation does not claim refresh-token or server-side token-revocation functionality.

## 11. API Overview

The complete request and response contracts are documented in [docs/06_API_SPECIFICATION.md](docs/06_API_SPECIFICATION.md).

### User/Auth Service (port 8080)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| GET | /api/auth/health | Public |
| POST | /api/auth/register | Public; creates STUDENT |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated JWT |

### Course Service (port 8081)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| GET | /api/courses/health | Public |
| GET | /api/courses | Public |
| GET | /api/courses/{id} | Public |
| GET | /api/courses/search | Public |
| POST | /api/courses | ADMIN |
| PUT | /api/courses/{id} | ADMIN |
| DELETE | /api/courses/{id} | ADMIN |

### Enrollment Service (port 8082)

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| GET | /api/enrollments/health | Public |
| POST | /api/enrollments | STUDENT |
| GET | /api/enrollments/my | STUDENT |
| GET | /api/enrollments/student/{studentId} | STUDENT; own ID only |

Enrollment identity is derived from the authenticated JWT principal, not a client-supplied student ID. Enrollment creation checks course existence through Course Service and protects against duplicate student-course pairs.

## 12. Verification and Test Results

### Backend automated regression

All three backend services were rerun with Maven clean package during the final regression audit.

| Service | Tests | Passed | Failures | Errors | Skipped | Build |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Auth Service | 22 | 22 | 0 | 0 | 0 | BUILD SUCCESS |
| Course Service | 26 | 26 | 0 | 0 | 0 | BUILD SUCCESS |
| Enrollment Service | 17 | 17 | 0 | 0 | 0 | BUILD SUCCESS |
| **Total** | **65** | **65** | **0** | **0** | **0** | **All successful** |

The backend automated suites use H2, JUnit, Mockito, MockMvc, and mocked REST integration where appropriate. They are distinct from live MySQL/API verification.

### Frontend automated regression

- Node frontend unit tests: 3/3 passed.
- Vite production build: successful; 2,108 modules transformed.
- Previous live browser checks reported zero console errors across the verified Student and Admin flows.
- Mobile checks at 390 × 844 reported no horizontal overflow on the dashboard and course detail views.

### Live integration evidence

- Auth: health, Student registration, login, profile, duplicate registration, and invalid-token responses verified.
- Course: public catalog and search verified against MySQL; unauthenticated writes returned 401; STUDENT writes returned 403; Admin UI create, update, and delete returned 201, 200, and 200 respectively. The temporary QA course was deleted and its detail endpoint returned 404. Original courses 1–4 remained unchanged.
- Enrollment: live Student enrollment returned 201; duplicate enrollment returned 409; personal enrollment history returned 200; cross-student access returned 403; nonexistent course returned 404; invalid course ID returned 400. Course-unavailable behavior (503) was verified in automated tests rather than by interrupting the running Course Service.

### Explicitly pending live check

A live ADMIN request to POST /api/enrollments, expected to return 403, was not executed through the isolated browser runtime. The corresponding ADMIN authorization behavior is covered by automated Enrollment Service integration tests. This is recorded as a live-verification limitation, not represented as a live pass.

Direct interactive SQL inspection of all user and enrollment rows was not part of the final regression run; MySQL persistence was verified through live service APIs.

## 13. Screenshots

The screenshots are stored in [screenshots/frontend/](screenshots/frontend/):

1. home-desktop.png
2. home-catalog.png
3. home-mobile.png
4. course-details.png
5. login.png
6. register.png
7. student-dashboard.png
8. my-enrollments.png
9. admin-dashboard.png
10. not-found.png

These are captures of the implemented application, including the verified Admin Dashboard.

## 14. Wipro Submission Deliverables

| # | Deliverable | Status |
| :---: | :--- | :--- |
| 1 | React frontend source | Implemented, built, and live Student/Admin flows verified |
| 2 | Backend microservices source | Three independent services; 65/65 automated tests passed |
| 3 | Database scripts | Schemas, seed data, and restricted application-user scripts 01–05 included |
| 4 | README | Updated for final implemented state |
| 5 | API documentation | Complete REST API specification in docs/06 |
| 6 | Major-screen screenshots | 10 frontend screenshots, including Admin Dashboard |
| 7 | Test cases and results | Automated test plan and live integration evidence in docs/08 |
| 8 | Git repository link | [aryanKDev/learnora-wipro-capstone](https://github.com/aryanKDev/learnora-wipro-capstone) |
| 9 | Short demonstration | Prepare/record a 3–5 minute Student and Admin walkthrough |

## 15. Security Notes and Known Trade-offs

- Passwords are hashed with BCrypt; public registration always creates STUDENT accounts.
- JWTs use HS256 and are independently validated by Course and Enrollment services.
- Course write operations require ADMIN; enrollment operations require STUDENT and enforce ownership.
- Database application users are restricted to their own schemas.
- The service launchers prompt securely for database passwords and JWT secrets; secrets are not committed.
- Local development uses HTTP on localhost. Production deployment should use TLS.
- A shared HS256 secret is used across backend services; an asymmetric signing design with key distribution would be preferable for a production deployment.
- Browser sessionStorage is accessible to same-origin scripts; HttpOnly cookies would provide stronger token isolation.
- JWT logout clears the browser session; the current stateless design does not implement a server-side token revocation list.

## 16. Repository

**GitHub:** https://github.com/aryanKDev/learnora-wipro-capstone

**Latest full-platform commit:** [7f950851223ab7b3c18ec20a5ef975f25da1f779](https://github.com/aryanKDev/learnora-wipro-capstone/commit/7f950851223ab7b3c18ec20a5ef975f25da1f779)

**Branch:** main
