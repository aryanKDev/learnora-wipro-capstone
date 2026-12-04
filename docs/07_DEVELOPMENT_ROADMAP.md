# 07 — Development Roadmap

> **Status (5 Dec 2026):** Implementation, automated test suites (Backend `65/65`, Frontend Unit `3/3`), local browser regression (`6/6`), and manual production smoke testing (`31` checks completed and reported passed across Vercel and Render) are complete; no automated browser E2E suite exists against production. Live URLs: [Frontend](https://learnora-wipro-capstone.vercel.app) · [Auth](https://learnora-wipro-capstone-1.onrender.com) · [Course](https://learnora-wipro-capstone.onrender.com) · [Enrollment](https://learnora-wipro-capstone-2.onrender.com).
> **Key Deadlines:**
> - **Progress GitHub Repository Checkpoint:** 3 December 2026, before 9:00 AM IST  
> - **Final Project Submission:** 4 December 2026

---

## 1. Delivery Strategy & Milestone Timeline

Given the tight execution window between **2 December 2026** and **4 December 2026**, Learnora uses a **vertical-slice, MVP-first execution strategy**:

1. **Checkpoint Target (Before 3 Dec 2026, 9:00 AM IST):** Complete **Phase 2** (workspace/GitHub/MySQL initialization), **Phase 3** (Auth Service), **Phase 4** (Course Service), and core **Phase 5** (Enrollment Service) so the backend microservices and repository structure are demonstrable early.
2. **Integration & UI Target (3 Dec 2026):** Complete **Phase 6** (React Frontend) and **Phase 7** (End-to-End Integration).
3. **Hardening & Submission Target (4 Dec 2026):** Complete **Phase 8** (Automated Testing & Bug Fixing), **Phase 9** (Screenshots & Documentation Finalization), and **Phase 10** (Final Submission Verification).

---

## 2. Phase Overview

| Phase | Name | Primary Goal | Target Window |
| :---: | :--- | :--- | :--- |
| **PHASE 1** | Documentation & Architectural Decisions | Complete architecture, DB, API, roadmap, test plan, compliance matrix | 2 Dec 2026 (Current Phase) |
| **PHASE 2** | Project Setup & GitHub Initialization | Verify tool versions, initialize Git repo, create MySQL databases, scaffold Maven & Vite projects | 2 Dec Night – 3 Dec Early AM |
| **PHASE 3** | Auth Service Implementation | Registration, login, BCrypt, HS256 JWT generation, `/me`, controlled admin bootstrap | 3 Dec Early AM (Pre-9:00 AM Checkpoint) |
| **PHASE 4** | Course Service Implementation | Course CRUD, search by name/category, JWT filter, `ADMIN` authorization | 3 Dec Early AM (Pre-9:00 AM Checkpoint) |
| **PHASE 5** | Enrollment Service Implementation | Student enrollment, `RestClient` call to Course Service, duplicate check, student query | 3 Dec Early AM – Morning |
| **PHASE 6** | React Frontend Implementation | Pages, components, forms, validation, Tailwind UI, React Router, AuthContext | 3 Dec Afternoon – Evening |
| **PHASE 7** | Frontend / Backend Integration | Axios interceptors, CORS verification, full Student & Admin E2E flows | 3 Dec Night |
| **PHASE 8** | Testing & Bug Fixing | JUnit/Mockito backend API tests, frontend validation/flow verification, defect resolution | 4 Dec Morning |
| **PHASE 9** | Documentation Finalization & Screenshots | Capture screen captures, update `README.md` with actual setup & test results | 4 Dec Afternoon |
| **PHASE 10** | Final Submission Verification | Final clean build, GitHub push check, deliverables audit against Wipro checklist | 4 Dec Submission |

---

## 3. Detailed Task Breakdown

### PHASE 1: Documentation & Architectural Decisions

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P1-T1** | Complete Technical Blueprint | Author `README.md` and `docs/01`–`docs/10` covering architecture, DB, API, roadmap, test plan, compliance, and decisions. | Critical | None | 11 Markdown files in `docs/` and root | All Wipro requirements mapped; zero contradictions; no source code created | `COMPLETED` |

---

### PHASE 2: Project Setup & GitHub Initialization

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P2-T1** | Environment & Toolchain Verification | Verify installed Java JDK, Maven, Node.js, npm, and MySQL versions on development machine. | Critical | P1-T1 | Verified version notes for `README.md` | Java 23.0.2, Node 22.17.0, npm 11.21.3, Git 2.51.2, MySQL 8.4.13 verified; Maven 3.10.2 via Maven Wrapper 3.3.4 adopted | `COMPLETED` |
| **P2-T2** | Git & GitHub Repository Setup | Initialize Git, configure `.gitignore` (Java/Maven/Node/env), create `learnora-wipro-capstone` remote. | Critical | P2-T1 | Initialized repo with Phase 1 docs committed | `main` pushed (`20233ef`) to `learnora-wipro-capstone`; no secrets tracked | `COMPLETED` |
| **P2-T3** | MySQL Database & Script Creation | Create `database/01_init_databases.sql`, idempotent `02_seed_sample_courses.sql`, and `03_create_course_app_user.sql` and execute locally. | Critical | P2-T1 | 3 MySQL schemas + restricted `learnora_course_app` user | `learnora_course_db` live on MySQL 8.4.13 with 4 persisted sample courses (`POST /api/courses`) | `COMPLETED` |
| **P2-T4** | Backend & Frontend Project Scaffolding | Scaffold `auth-service` (8080), `course-service` (8081), `enrollment-service` (8082), and `learnora-frontend` (5173). | Critical | P2-T2 | 3 Maven Spring Boot apps + 1 Vite React app | Backend services scaffolded (`course-service` H2-tested); `learnora-frontend` built & browser-verified (`:5173`) | `COMPLETED` |

---

### PHASE 3: Auth Service Implementation (`:8080`)

> **Historical Sprint Record (Phases 3–5):** The acceptance notes below preserve the original checkpoint state recorded immediately after implementing each individual backend service (prior to full-stack integration). Any `"live MySQL ... pending"` or `"restart ... pending"` notes in Phases 3–5 are **historical and superseded** by the completed local MySQL + browser regression (`6/6` in Phases 7–8) and the **31 manual production smoke checks** documented in [08_TEST_PLAN.md](08_TEST_PLAN.md) and [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md).

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P3-T1** | User Entity & Repository | Implement `User` JPA entity mapped to `users` and `UserRepository` (`findByEmailIgnoreCase`, `existsByEmailIgnoreCase`). | Critical | P2-T3, P2-T4 | JPA persistence layer for `learnora_auth_db` | Implemented & H2-verified *(historical sprint note: live MySQL verification pending at Phase 3 closeout; superseded by Phases 7–11)* | `COMPLETED` |
| **P3-T2** | JWT Provider & BCrypt Security | Configure `BCryptPasswordEncoder`, `JwtService` (HS256 via `${JWT_SECRET}`), `JwtAuthenticationFilter`, and stateless `SecurityConfig`. | Critical | P3-T1 | Token generator/validator & security filter | Tokens include `sub`, `userId`, `email`, `fullName`, `role`, `iat`, `exp`; 32+ byte secret validated | `COMPLETED` |
| **P3-T3** | Register, Login & `/me` APIs | Implement `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` with DTO validation & `GlobalExceptionHandler`. | Critical | P3-T2 | Working Auth REST endpoints | H2/MockMvc verified: `STUDENT` forced, `409` duplicate email, `401` invalid/missing/expired token *(historical sprint note: live MySQL run pending at Phase 3 closeout; superseded by Phases 7–11)* | `COMPLETED` |
| **P3-T4** | Controlled Admin Bootstrap | Add `@Profile("!test")` startup initializer creating initial `ADMIN` using `LEARNORA_ADMIN_EMAIL` / `LEARNORA_ADMIN_PASSWORD`. | High | P3-T1, P3-T2 | Idempotent local admin provisioning | Unit-tested (`AdminBootstrapInitializerTest`); disabled in `test` profile *(historical sprint note: live MySQL verification pending at Phase 3 closeout; superseded by Phases 7–11)* | `COMPLETED` |

---

### PHASE 4: Course Service Implementation (`:8081`)

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P4-T1** | Course Entity & Repository | Implement `Course` entity and `CourseRepository` with title/category search queries. | Critical | P2-T3, P2-T4 | JPA persistence layer for `learnora_course_db` | Implemented & verified on H2 and live MySQL 8.4.13 | `COMPLETED` |
| **P4-T2** | Course JWT Filter & Role Rules | Add stateless `JwtAuthenticationFilter` validating `${JWT_SECRET}` and restricting writes to `ROLE_ADMIN`. | Critical | P2-T4, P3-T2 | Role-secured Course Service | Implemented with `jjwt 0.12.6`; `401`/`403`/public `GET` verified via `CourseSecurityIntegrationTest` (H2) | `COMPLETED` |
| **P4-T3** | Course Read & Search APIs | Implement `GET /api/courses`, `GET /api/courses/{id}`, and `GET /api/courses/search?title=&category=`. | Critical | P4-T1, P4-T2 | Read/search REST endpoints | Verified via MockMvc/H2 tests and live MySQL HTTP requests (`200`, search, `404`) | `COMPLETED` |
| **P4-T4** | Course Admin CRUD APIs | Implement `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}` with Bean Validation. | Critical | P4-T1, P4-T2 | Admin CRUD REST endpoints | CRUD, validation, & `ROLE_ADMIN` enforcement verified on H2 *(historical sprint note: live `:8081` restart with shared `JWT_SECRET` pending at Phase 4 closeout; superseded by Phases 7–11)* | `COMPLETED` |

---

### PHASE 5: Enrollment Service Implementation (`:8082`)

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P5-T1** | Enrollment Entity & Repository | Implement `Enrollment` entity and `EnrollmentRepository` (`existsByStudentIdAndCourseId`, `findByStudentIdOrderByEnrollmentDateDesc`). | Critical | P2-T3, P2-T4 | JPA persistence layer for `learnora_enrollment_db` | Implemented & H2-verified (`EnrollmentRepositoryTest`); unique `(student_id, course_id)` enforced *(historical sprint note: live MySQL pending at Phase 5 closeout; superseded by Phases 7–11)* | `COMPLETED` |
| **P5-T2** | Course Service `RestClient` | Implement `CourseServiceClient` calling `GET http://localhost:8081/api/courses/{id}` with timeout & error mapping (`404`, `503`). | Critical | P2-T4, P4-T3 | Inter-service REST client | Verified via `MockRestServiceServer` (`CourseServiceClientTest`: `200`, `404`, `503`) | `COMPLETED` |
| **P5-T3** | Enrollment JWT Filter & APIs | Implement `POST /api/enrollments`, `GET /api/enrollments/my`, and `GET /api/enrollments/student/{studentId}` enforcing `STUDENT` role & ownership. | Critical | P5-T1, P5-T2, P3-T2 | Enrollment REST endpoints | H2/MockMvc verified (`401`/`403`/`400`/`404`/`409`/`503`) *(historical sprint note: live MySQL run pending at Phase 5 closeout; superseded by Phases 7–11)* | `COMPLETED` |

---

### PHASE 6: React Frontend Implementation (`:5173`)

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P6-T1** | Routing, AuthContext & Axios Setup | Configure React Router, `AuthContext`, `ProtectedRoute`, and service-specific Axios clients with JWT interceptor. | Critical | P2-T4 | Core SPA infrastructure | `apiClient` (`sessionStorage` JWT), `AuthContext` (`/api/auth/me` hydration), and role-based `ProtectedRoute` implemented & live verified | `COMPLETED` |
| **P6-T2** | Auth Pages (Login & Register) | Build validated `LoginPage` and `RegisterPage` (covering both Student and Admin sign-in) with inline field errors and API feedback. | Critical | P6-T1 | Authentication UI screens | Live `POST /api/auth/register` (`201`/`409`) and `POST /api/auth/login` (`401`/role redirect) verified in browser | `COMPLETED` |
| **P6-T3** | Public Catalog, Search & Course Details | Build Home catalog, `SearchFilterBar`, `CourseCard`, `CourseDetailPage`, live enrollment modal, and global motion controls. | Critical | P6-T1 | Discovery & details UI | Live Axios integration, filtering, `404` handling, live Student enrollment (`201`), `vite build`, and browser QA verified (`:5173`) | `COMPLETED` |
| **P6-T4** | Student Dashboard & My Enrollments | Build `StudentDashboardPage` (`/dashboard`) and `MyEnrollmentsPage` (`/my-enrollments`) with empty/loading states and live catalog enrichment. | High | P6-T1, P6-T3 | Student workspace screens | Live student summary, enrollment status badges, and MySQL-backed history verified in browser & mobile (`390x844`) | `COMPLETED` |
| **P6-T5** | Admin Dashboard & Course Management | Build `AdminDashboardPage` (`/admin`), `AdminCoursesPage` (`/admin/courses`), `AdminCourseFormPage`, and reusable `CourseForm` for Add/Edit/Delete with confirmation modal. | Critical | P6-T1 | Admin catalog workspace | Implemented, `vite build` verified, `STUDENT` access blocked (`-> /dashboard`), and live Admin UI CRUD (`201`/`200`/`404`) verified | `COMPLETED` |

---

### PHASE 7: Frontend / Backend Integration

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P7-T1** | CORS & End-to-End Student Flow | Enable local CORS for `http://localhost:5173` and configure the deployed origin `https://learnora-wipro-capstone.vercel.app` on all three Render services; verify local and public student flows. | Critical | P3-T3, P4-T3, P5-T3, P6-T4 | Verified live Student E2E flow | Full Register -> Login -> Enroll -> My Enrollments -> Reload -> Logout flow verified live against `:8080`, `:8081`, `:8082` | `COMPLETED` |
| **P7-T2** | End-to-End Admin Flow & Error UX | Verify Admin Login -> Add -> Edit -> Delete Course and verify `401`/`403`/`409`/`503` UI error banners. | Critical | P4-T4, P6-T5 | Verified live Admin E2E flow | Live Admin UI create (`201`), update (`200`), delete (`200`), and post-delete `404` verified against `:8081`; `401`/`403`/`409` verified | `COMPLETED` |

---

### PHASE 8: Testing & Bug Fixing

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P8-T1** | Auth Service Automated Tests | Implement JUnit 5 + Mockito + MockMvc tests for registration, duplicate email, login success/failure, bootstrap idempotency, and unauthorized access. | Critical | P3-T3, P3-T4 | Passing Auth test suite | 22/22 H2/MockMvc/Mockito tests passing (`AdminBootstrapInitializerTest` 7, `AuthControllerIntegrationTest` 6, `JwtServiceTest` 4, `AuthServiceImplTest` 4, `AuthServiceApplicationTests` 1) | `COMPLETED` |
| **P8-T2** | Course Service Automated Tests | Implement JUnit 5 + Mockito + MockMvc tests for CRUD, search, invalid ID, and student `403` rejection. | Critical | P4-T3, P4-T4 | Passing Course test suite | 26/26 tests passing (`CourseControllerTest` 8, `CourseServiceImplTest` 7, `CourseSecurityIntegrationTest` 6, `JwtValidationServiceTest` 3, `CourseServiceApplicationTests` 2) | `COMPLETED` |
| **P8-T3** | Enrollment Service Automated Tests | Implement tests for valid enrollment, invalid course `404`, duplicate `409`, cross-student `403`, and Course Service `503`. | Critical | P5-T3 | Passing Enrollment test suite | 17/17 H2/MockMvc/Mockito/MockRestServiceServer tests passing (`EnrollmentIntegrationTest` 6, `CourseServiceClientTest` 3, `EnrollmentServiceImplTest` 3, `JwtValidationServiceTest` 3, `EnrollmentRepositoryTest` 1, `EnrollmentServiceApplicationTests` 1) | `COMPLETED` |
| **P8-T4** | Frontend Validation & Defect Fixing | Execute unit, build, desktop/mobile responsive, and live E2E verification for forms, filters, and route guards. | High | P7-T1, P7-T2 | Executed test results log | Formatter unit tests (`3/3`), `vite build`, live browser regression (`6/6` covering Student auth, catalog/search, enrollment, Admin CRUD, route guards, and `390x844` mobile QA with `0` console errors) passed | `COMPLETED` |

---

### PHASE 9: Documentation Finalization & Screenshots

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P9-T1** | Screenshots & Test Results Update | Capture screenshots of major screens, record actual test run outputs in `08_TEST_PLAN.md`, and update `README.md` run instructions. | High | P8-T1..P8-T4 | Screenshot assets + updated docs | 10 Student & Admin screenshots captured in `screenshots/frontend/` and `README.md` updated | `COMPLETED` |

---

### PHASE 10: Final Submission Verification

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P10-T1** | Clean Build & Deliverables Audit | Verify clean `mvn test` on all 3 services, `npm run build` on frontend, SQL scripts, and GitHub push. | Critical | P9-T1 | Submission-ready `learnora-wipro-capstone` repo | All automated suites (`65/65` backend, `3/3` frontend unit), local browser regression (`6/6`), and production deployment verified (see `08_TEST_PLAN.md`) | `COMPLETED` |


### PHASE 11: Public Cloud Smoke Verification & Submission Handoff

| Task ID | Feature Name | Description | Priority | Dependencies | Expected Output | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P11-T1** | Public Health & Cross-Origin Checks | Open the deployed frontend and each service health route; verify `/api/auth/health`, `/api/courses/health`, and `/api/enrollments/health`. | Critical | P10-T1 + cloud deployment | Public deployment smoke-test record | All 3 health endpoints and Vercel-to-Render cross-origin API calls verified manually | `COMPLETED (Manual)` |
| **P11-T2** | Manual Public Student & Admin Smoke Checks | Verify student login/browsing/enrollment/My Enrollments/duplicate prevention, Admin login/course CRUD, search/empty results, route protection, and course API responses on the deployed site. | Critical | P11-T1 | Cloud smoke results | **31 manual production smoke checks** completed and reported passed; no automated browser E2E suite exists against production | `COMPLETED (Manual)` |
