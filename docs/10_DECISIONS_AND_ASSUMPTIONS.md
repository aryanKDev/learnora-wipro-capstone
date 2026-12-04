# 10 — Architectural Decisions Log & Assumptions

> **Status:** Historical Snapshot — Phase 1 Decision Baseline (Implemented; see [README.md](../README.md) and [DEPLOYMENT_FREE.md](../DEPLOYMENT_FREE.md) for subsequent free cloud deployment additions)
> **Cross-References:** [03_TECH_STACK.md](03_TECH_STACK.md), [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md), [09_WIPRO_COMPLIANCE_MATRIX.md](09_WIPRO_COMPLIANCE_MATRIX.md)

---

## 1. Architectural & Product Decision Log

| ID | Decision | Reason | Origin | Impact on Implementation |
| :--- | :--- | :--- | :--- | :--- |
| **DEC-01** | **Project branded as *Learnora* (referencing *SkillConnect* only as original case study)** | Establishes a distinct, professional EdTech product identity while strictly respecting Wipro attribution rules. | `LEARNORA DESIGN DECISION` | All UI headers, page titles, repository name (`learnora-wipro-capstone`), and database names (`learnora_*`) use **Learnora**. |
| **DEC-02** | **React JS selected over Angular** | Wipro requires selecting one frontend framework; React JS enables rapid, modular UI development with clear demonstration of components, props, state, forms, and routing. | `WIPRO MANDATORY CHOICE` (React selected) | Frontend built as a React SPA (`learnora-frontend`) with Vite, React Router, Axios, and Tailwind CSS. |
| **DEC-03** | **MySQL selected over PostgreSQL** | Wipro allows MySQL or PostgreSQL; MySQL is widely available locally on Windows and integrates seamlessly with Spring Data JPA/Hibernate. | `WIPRO MANDATORY CHOICE` (MySQL selected) | Local development uses MySQL at `localhost:3306`; deployed services use separate TiDB Cloud Starter schemas over TLS. |
| **DEC-04** | **Three microservices selected: User/Auth (`8080`), Course (`8081`), Enrollment (`8082`)** | Wipro mandates Course and Enrollment services and lists User/Auth as optional. Separating Auth decouples credential/JWT logic from domain services. | `WIPRO MANDATORY` (2) + `WIPRO OPTIONAL` (Auth adopted) | Three independent Maven Spring Boot modules; Course and Enrollment receive primary MVP priority. |
| **DEC-05** | **Stateless JWT (HS256) + Spring Security + BCrypt selected for authentication** | Recommended by Wipro guideline; avoids shared HTTP session state across three independent microservices while enforcing `STUDENT` and `ADMIN` roles. | `WIPRO OPTIONAL / RECOMMENDED` | Auth Service signs JWTs with `${JWT_SECRET}`; Course and Enrollment services validate JWTs via stateless filters. |
| **DEC-06** | **Three logically separated MySQL databases (`learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db`)** | Enforces strict microservice data ownership and prevents tight database coupling or cross-schema joins. | `LEARNORA DESIGN DECISION` | `enrollments` uses logical `student_id` and `course_id` columns with no cross-DB foreign keys; `database/01_init_databases.sql` creates all 3 schemas. |
| **DEC-07** | **Synchronous REST communication (`RestClient`) for Enrollment-to-Course validation** | Wipro mandates Enrollment Service verify course existence via Course Service. `RestClient` provides clean synchronous HTTP calls in modern Spring Boot without Feign/WebFlux complexity. | `WIPRO MANDATORY` (REST check) + `LEARNORA DESIGN DECISION` (`RestClient`) | `CourseServiceClient` in Enrollment Service calls `GET /api/courses/{id}` with timeouts and maps `404`/`503` cleanly. |
| **DEC-08** | **No mandatory API Gateway** | Spring Cloud Gateway is optional in Wipro guidelines; omitting it reduces local port/routing overhead and keeps focus on core microservices and integration. | `LEARNORA DESIGN DECISION` (per Wipro optional rule) | React Axios layer uses 3 configured base URLs (`:8080`, `:8081`, `:8082`) locally and deployed service URLs in Vercel build-time environment variables; Render CORS allows `https://learnora-wipro-capstone.vercel.app`. |
| **DEC-09** | **No advanced distributed-system patterns (Kafka, Kubernetes, Eureka, Config Server, Outbox, Tracing)** | Explicitly non-mandatory under Wipro scope restrictions for a moderate-level capstone. *(Note: Local development runs without Docker; per-service `Dockerfile`s were later added solely for Render Free hosting in `DEPLOYMENT_FREE.md`.)* | `WIPRO SCOPE CONTROL` | Keeps codebase clean, fast to run locally, and achievable within the 3–4 Dec 2026 deadline. |
| **DEC-10** | **No payment gateway integration** | Explicitly out of scope; capstone focuses on catalog discovery and enrollment registration rather than financial checkout. | `WIPRO SCOPE CONTROL` | `courses.fee` is stored and displayed as informational catalog metadata (`DECIMAL(10,2)`). |
| **DEC-11** | **No real email/SMS integration** | Explicitly out of scope; avoiding external SMTP/SMS keys prevents configuration fragility during capstone evaluation. | `WIPRO SCOPE CONTROL` | Registration, login, and enrollment confirmations are delivered via immediate in-app UI feedback (`AlertBanner`). |
| **DEC-12** | **Controlled local `ADMIN` bootstrap via environment variables** | Public registration must never grant `ADMIN` privileges; local evaluators still need an admin login for demonstration. | `LEARNORA DESIGN DECISION` | Auth Service startup initializer creates an initial admin only when `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` env vars are supplied. |

---

| **DEC-13** | **Free cloud hosting split across Vercel, Render, and TiDB Cloud Starter** | Provides public access to the SPA and three independently deployed backend services while preserving the Wipro microservice boundaries and a $0 monthly spending target. | `LEARNORA DEPLOYMENT DECISION` | Vercel Hobby hosts the frontend, Render Free hosts three Dockerized Spring Boot services, and TiDB Cloud Starter hosts the three service-owned schemas; manual production smoke checks (`31`) are reported passed and tracked separately from automated test suites. |

## 2. Explicit Project Assumptions

1. **Local Development Environment:** All three microservices (`8080`, `8081`, `8082`), the Vite frontend (`5173`), and MySQL Server (`3306`) will run locally on the developer/evaluator workstation without containerization.
2. **Toolchain Versions:** The implementation environment versions are recorded in [03_TECH_STACK.md](03_TECH_STACK.md); recheck them before future upgrades.
3. **Public Course Catalog Read Access:** `GET /api/courses`, `GET /api/courses/{id}`, and `GET /api/courses/search` are assumed to be publicly readable without a JWT so prospective learners can browse courses before registering, and Enrollment Service can verify course existence cleanly. All course mutations (`POST`, `PUT`, `DELETE`) remain strictly `ADMIN`-protected.
4. **Course Deletion Behavior:** Because `learnora_enrollment_db` does not hold a physical FK to `learnora_course_db`, deleting a course in Course Service preserves historical rows in `enrollments` and relies on the UI to gracefully display `"Course no longer available"` if a referenced `courseId` returns `404`.
5. **Single Currency Display Assumption:** Course `fee` values are stored as `DECIMAL(10, 2)` without a separate currency column; a consistent display currency symbol (e.g., INR `₹` or USD `$`, standardized in frontend formatting helper) will be used across the UI.
6. **Governance & Identity Placeholder Policy:** Team member names, academic institution details, student personal identifiers, and administrator demo passwords are intentionally omitted from Phase 1 documentation and will never be fabricated.

---

## 3. Historical Phase 2 Verification Items (Resolved)

| Item | Description | Resolution Point |
| :--- | :--- | :--- |
| **Installed JDK & Spring Boot Version** | Verified: Java `23.0.2`, Spring Boot `3.5.16`. | Resolved |
| **Installed Node.js & Vite / Tailwind Version** | Verified: Node.js `22.17.0`; package versions are recorded in `package.json`. | Resolved |
| **MySQL Authentication Plugin / Local User Setup** | Local MySQL and cloud TiDB Starter schemas/users provisioned; credentials remain owner-managed outside Git. | Resolved |
| **Demo Seed Data Scope** | Four consistent course records are seeded in the deployed Course Service database. | Resolved |
