# 09 — Wipro Capstone Compliance Matrix

> **Purpose:** Trace every requirement from the original Wipro *SkillConnect* case study guideline to Learnora's design and verified implementation, preserving official evaluation weights and distinguishing **MANDATORY**, **OPTIONAL**, and **LEARNORA DESIGN DECISION** items.
> **Status:** Implemented & Verified — Automated Backend `65/65`, Automated Frontend `3/3`, Local Browser Regression `6/6`, and Manual Production Smoke Tests (`31` checks completed and reported passed across Vercel and Render; no automated production browser E2E suite exists).

---

## 1. Official Wipro Evaluation Criteria (Preserved Exact Weights)

| Evaluation Dimension | Official Weight | Learnora Coverage Highlights |
| :--- | :---: | :--- |
| **Frontend** | **25%** | React JS + Vite SPA, React Router, Tailwind CSS, controlled forms & validation, role-based layouts, loading/empty/error/success states |
| **Backend Microservices** | **30%** | 3 Spring Boot services (Course & Enrollment mandatory + User/Auth dedicated), Spring Data JPA, Spring Security, BCrypt, validation |
| **Integration** | **20%** | Axios JWT integration, deployed Vercel-origin CORS configuration, synchronous `RestClient` communication from Enrollment Service to Course Service, and manual Vercel-to-Render smoke checks (`31` checks reported passed) |
| **Testing** | **10%** | Automated backend (`65/65`), automated frontend (`3/3`), local browser regression (`6/6`), and manual production smoke tests (`31` checks reported passed); no automated browser E2E suite against production |
| **Code Quality & Documentation** | **15%** | 10-document architecture blueprint (`docs/`), `README.md`, SQL schema plan, consistent API error format, clean layered design |
| **Total** | **100%** | |

---

## 2. Page-by-Page Compliance Matrix

| Wipro Page | Original Guideline Requirement | Classification | Learnora Implementation Decision | Documentation File | Planned Component | Priority | Current Status |
| :---: | :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| **Page 1** | **Case Study Overview** (Online course discovery, registration, enrollment, admin catalog management) | `MANDATORY` | Rebranded as **Learnora** (*SkillConnect* referenced only as original Wipro case study) | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Full Platform | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 1** | **Difficulty Level** (Moderate-level full-stack application) | `MANDATORY` | Scoped cleanly without over-engineered distributed infrastructure | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Architecture Scope | High | `IMPLEMENTED` |
| **Page 1** | **Technology Choice** (Select 1 Frontend: React or Angular; Backend: Java, Spring Boot, JPA, REST, MySQL/PostgreSQL) | `MANDATORY` | Selected **React JS** + **Java / Spring Boot / Spring Data JPA / REST / MySQL** | [03_TECH_STACK.md](03_TECH_STACK.md) | `learnora-frontend`, 3 services, MySQL | Critical | `IMPLEMENTED` |
| **Page 1** | **Functional Requirements — Student** (Register, login, view courses, search by name & category, view details, enroll, view enrollments, prevent duplicates) | `MANDATORY` | All 9 student requirements mapped (`FR-STU-01` to `FR-STU-09`) with DB + API duplicate prevention | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Frontend + Auth/Course/Enrollment Services | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 1** | **Functional Requirements — Admin** (Admin login, add/update/delete/view courses, manage course info) | `MANDATORY` | All 6 admin requirements mapped (`FR-ADM-01` to `FR-ADM-06`) behind `ADMIN` role | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Frontend Admin Pages + Course Service | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 1** | **Frontend Requirements** (Login/Register, Course list, Details, Enroll action, My Enrollments, Admin management, routing, validation, error/success messages, React concepts) | `MANDATORY` | Full React Router page map, reusable components, `AuthContext` (`sessionStorage` JWT), Axios interceptors, feedback banners | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | `learnora-frontend` | Critical | `IMPLEMENTED & VERIFIED (Student & Admin CRUD)` |
| **Page 2** | **Backend Microservices** (At least 2 independent Spring Boot microservices: Course Service & Enrollment Service; Optional User/Auth Service) | `MANDATORY` (2) + `OPTIONAL` (Auth) | **Course Service** (`8081`) and **Enrollment Service** (`8082`) prioritized as mandatory; **User/Auth Service** (`8080`) adopted as Learnora design decision | [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md) | `course-service`, `enrollment-service`, `auth-service` | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 2** | **REST API Examples** (`GET/POST/PUT/DELETE /api/courses...`, `POST /api/enrollments`, `GET /api/enrollments/student/{studentId}`) | `MANDATORY` | Exact mandatory paths preserved; supplemented with `/api/courses/search` and `/api/auth/*` | [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md) | Controllers in all 3 services | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 2** | **Database Requirements** (Relational DB with `users`, `courses`, `enrollments` and required fields via Spring Data JPA) | `MANDATORY` | MySQL with 3 isolated schemas (`learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db`), exact required fields + timestamps, no cross-DB FKs | [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md) | MySQL + JPA Repositories | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 2** | **Authentication** (Login form, identity storage, `STUDENT`/`ADMIN` roles, admin-only course management; JWT optional/recommended) | `MANDATORY` (Auth/Roles) + `OPTIONAL` (JWT) | **JWT (HS256)** + **Spring Security** + **BCrypt** selected; public register = `STUDENT` only; controlled local `ADMIN` bootstrap | [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md) | `auth-service` + JWT filters | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 2** | **Microservice Communication** (Enrollment Service verifies course existence via REST call to Course Service) | `MANDATORY` | Synchronous REST `GET /api/courses/{id}` using Spring **`RestClient`** (`CourseServiceClient`) | [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md) | `enrollment-service` -> `course-service` | Critical | `IMPLEMENTED & VERIFIED` |
| **Page 2** | **Testing Requirements** (Min 3 backend API tests, form validation, login success/fail, course create/retrieve, enrollment; JUnit/Mockito) | `MANDATORY` | Expanded test plan with backend + frontend test cases using JUnit 5, Mockito, MockMvc, Node test runner, and live browser QA | [08_TEST_PLAN.md](08_TEST_PLAN.md) | Test suites across all modules | High | `COMPLETED (Backend 65/65, FE Unit 3/3, Browser 6/6)` |
| **Page 3** | **Suggested User Flow** (Student browse/search/enroll/view + Admin manage courses) | `MANDATORY` | Documented step-by-step with Mermaid sequence diagrams | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Frontend + Backend E2E | High | `IMPLEMENTED & VERIFIED` |
| **Page 3** | **Deliverables** (Frontend code, backend code, DB script, README, API docs, screenshots, test results, Git repo, demo) | `MANDATORY` | All 9 deliverables tracked in roadmap Phases 2–11 | [07_DEVELOPMENT_ROADMAP.md](07_DEVELOPMENT_ROADMAP.md) | `learnora-wipro-capstone` repo | Critical | `COMPLETED (repo, docs, screenshots, cloud deployment, and 31 manual smoke checks)` |
| **Page 3** | **Team Size** (Project scoped for capstone execution) | `MANDATORY` | No team members or institution details invented; structured for clean solo/team modular ownership | [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md) | Project Governance | Medium | `DOCUMENTED` |
| **Page 3** | **Evaluation Criteria** (25% / 30% / 20% / 10% / 15%) | `MANDATORY` | Preserved verbatim and used to prioritize MVP tasks | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Quality Gates | High | `DOCUMENTED` |
| **Page 3** | **Scope Control** (No Kafka, Kubernetes, Docker, Outbox, Distributed Tracing, Service Discovery, Payments, Email/SMS) | `MANDATORY` | Explicitly excluded from local capstone core; free-tier Dockerfiles added later for Render hosting only (`DEPLOYMENT_FREE.md`) | [03_TECH_STACK.md](03_TECH_STACK.md) | Architecture Guardrails | High | `DOCUMENTED` |
| **Page 4** | **Expected Outcome** (Working integrated full-stack microservices application meeting case study goals) | `MANDATORY` | MVP implemented and verified locally (`65/65`, `3/3`, `6/6`) and manually on Vercel/Render/TiDB (`31` smoke checks reported passed; no automated production E2E suite) | [07_DEVELOPMENT_ROADMAP.md](07_DEVELOPMENT_ROADMAP.md) | Complete Learnora System | Critical | `IMPLEMENTED & VERIFIED` |

---

## 3. Additional Learnora Design Decisions Summary

Items below are **not required by Wipro** but were selected to strengthen engineering quality (detailed in [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md)):
- **Vite + Tailwind CSS + Axios** on the frontend.
- **Separate MySQL schemas** (`learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db`) for true microservice data isolation.
- **No API Gateway** (keeping local ports `8080`, `8081`, `8082` directly accessible and easy to debug).
- **Spring `RestClient`** for synchronous inter-service calls.
- **`GET /api/auth/me`** and **`GET /api/courses/search`** endpoints for clean REST separation.
- **Uniform JSON error payload** across all three services.
