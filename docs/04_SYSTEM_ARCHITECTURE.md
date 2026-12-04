# 04 — System Architecture & Security Design

> **Status:** Implemented architecture — local microservices and frontend integration are complete. The public deployment URLs, hosting platforms, and cloud verification boundary are listed in [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md).
> **Cross-References:** [02_REQUIREMENTS.md](02_REQUIREMENTS.md), [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md), [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md)

---

## 1. Architectural Overview

Learnora follows a **decoupled, three-microservice Spring Boot architecture** paired with a **React + Vite Single-Page Application (SPA)** and **three logically separated MySQL-compatible schemas** (local MySQL 8.4 for development; TiDB Cloud Starter for the deployed environment).

### Architectural Principles
1. **Mandatory + Dedicated Auth Separation:** Satisfies the Wipro requirement for at least two independent microservices (**Course Service** and **Enrollment Service**), while isolating identity and JWT issuance into a third **User/Auth Service** (`[WIPRO-OPTIONAL]` adopted as `[LEARNORA-DESIGN]`).
2. **Database-per-Service Ownership:** Each microservice owns and accesses only its dedicated MySQL database. Cross-service database queries and cross-schema foreign keys are strictly prohibited.
3. **Synchronous REST Inter-Service Communication:** **Enrollment Service** communicates with **Course Service** via Spring `RestClient` over HTTP/REST to verify course existence before persisting an enrollment.
4. **No Mandatory API Gateway:** Per capstone scope control, the React frontend communicates directly with the three microservice base URLs using Axios, with `CORS_ALLOWED_ORIGINS` configured per environment; deployed services allow the Vercel production origin `https://learnora-wipro-capstone.vercel.app`.
5. **Stateless JWT Security:** Auth Service issues HS256-signed JWTs; Course Service and Enrollment Service independently validate JWT signatures, expiration, and role claims on protected endpoints.

---

## 2. Logical Component Diagram

```mermaid
flowchart TB
    User(["Student / Admin Browser"])
    Frontend["React + Vite SPA<br/>Port: 5173<br/>(React Router, Axios, Tailwind CSS)"]

    AuthSvc["User/Auth Service<br/>Spring Boot | Port: 8080<br/>(Register, Login, JWT Issuance, /me)"]
    CourseSvc["Course Service [Mandatory]<br/>Spring Boot | Port: 8081<br/>(Catalog Read/Search, Admin CRUD)"]
    EnrollSvc["Enrollment Service [Mandatory]<br/>Spring Boot | Port: 8082<br/>(Enroll, Duplicate Check, Student Enrollments)"]

    AuthDB[("MySQL: learnora_auth_db<br/>Port: 3306<br/>Table: users")]
    CourseDB[("MySQL: learnora_course_db<br/>Port: 3306<br/>Table: courses")]
    EnrollDB[("MySQL: learnora_enrollment_db<br/>Port: 3306<br/>Table: enrollments")]

    User -->|"HTTP UI"| Frontend
    Frontend -->|"REST + JSON (JWT issued)"| AuthSvc
    Frontend -->|"REST + JSON + Bearer JWT"| CourseSvc
    Frontend -->|"REST + JSON + Bearer JWT"| EnrollSvc

    EnrollSvc -->|"REST GET /api/courses/{id}<br/>(Course Existence Check)"| CourseSvc

    AuthSvc -->|"Spring Data JPA"| AuthDB
    CourseSvc -->|"Spring Data JPA"| CourseDB
    EnrollSvc -->|"Spring Data JPA"| EnrollDB
```

---

## 3. Port Allocation & Service Ownership

| Logical Component | Project Module Name | Technology | Port | Owned MySQL Database |
| :--- | :--- | :--- | :---: | :--- |
| **Frontend SPA** | `learnora-frontend` | React + Vite + Axios + Tailwind | `5173` | None (`sessionStorage` JWT; `localStorage` motion prefs) |
| **User/Auth Service** | `auth-service` | Spring Boot + Security + JPA | `8080` | `learnora_auth_db` |
| **Course Service** | `course-service` | Spring Boot + Security + JPA | `8081` | `learnora_course_db` |
| **Enrollment Service** | `enrollment-service` | Spring Boot + Security + JPA + `RestClient` | `8082` | `learnora_enrollment_db` |
| **Database Server** | Local MySQL / TiDB Cloud Starter | MySQL-compatible relational database | `3306` local / `4000` cloud TLS | Hosts all 3 logical schemas |

### 3.1 Deployed Service Endpoints

| Component | Public URL | Health route |
|---|---|---|
| Frontend | [https://learnora-wipro-capstone.vercel.app](https://learnora-wipro-capstone.vercel.app) | `/` |
| Auth Service | [https://learnora-wipro-capstone-1.onrender.com](https://learnora-wipro-capstone-1.onrender.com) | `/api/auth/health` |
| Course Service | [https://learnora-wipro-capstone.onrender.com](https://learnora-wipro-capstone.onrender.com) | `/api/courses/health` |
| Enrollment Service | [https://learnora-wipro-capstone-2.onrender.com](https://learnora-wipro-capstone-2.onrender.com) | `/api/enrollments/health` |

The three backend services are independent Render Free Docker web services. The SPA is hosted on Vercel Hobby; the backend services connect over TLS to their own TiDB Cloud Starter schemas. These production URLs are separate from localhost development ports. All three health routes were checked and reported passing during the 31-check manual production smoke verification.

---

## 4. Service Responsibility Boundaries

### 4.1 User/Auth Service (Port `8080`)
- **Primary Responsibilities:**
  - Public student registration (`POST /api/auth/register`) — strictly forces `role = STUDENT`.
  - Credential authentication (`POST /api/auth/login`) using `BCryptPasswordEncoder`.
  - HS256 JWT generation containing user identity (`userId`, `email`, `fullName`) and `role` (`STUDENT` or `ADMIN`).
  - Authenticated identity lookup (`GET /api/auth/me`).
  - Controlled initial `ADMIN` account creation during local bootstrap (disabled/guarded against public access).
- **Internal Layering:** `AuthController` -> `AuthService` (`AuthServiceImpl`) -> `UserRepository` (`JpaRepository<User, Long>`) + `JwtService` + `JwtAuthenticationFilter` + `AdminBootstrapInitializer` + `SecurityConfig` + `GlobalExceptionHandler`.

### 4.2 Course Service (Port `8081`) — *Mandatory Service #1*
- **Primary Responsibilities:**
  - Public catalog listing (`GET /api/courses`), single-course retrieval (`GET /api/courses/{id}`), and name/category search (`GET /api/courses/search`).
  - Admin-only course lifecycle mutations: create (`POST /api/courses`), update (`PUT /api/courses/{id}`), delete (`DELETE /api/courses/{id}`).
  - Serving `GET /api/courses/{id}` to **Enrollment Service** for synchronous course existence verification.
- **Internal Layering:** `CourseController` -> `CourseService` (`CourseServiceImpl`) -> `CourseRepository` (`JpaRepository<Course, Long>`) + `JwtValidationService` + `JwtAuthenticationFilter` + `SecurityConfig` + `GlobalExceptionHandler`.

### 4.3 Enrollment Service (Port `8082`) — *Mandatory Service #2*
- **Primary Responsibilities:**
  - Enrolling an authenticated `STUDENT` into a course (`POST /api/enrollments`).
  - Calling **Course Service** (`GET /api/courses/{courseId}`) via `RestClient` to verify the course exists before creating any enrollment.
  - Preventing duplicate enrollment via repository check (`existsByStudentIdAndCourseId`) backed by a database unique constraint.
  - Returning a student's enrollments (`GET /api/enrollments/my` and `GET /api/enrollments/student/{studentId}`) while deriving `studentId` from the authenticated JWT and rejecting cross-student queries with `403 Forbidden`.
- **Internal Layering:** `EnrollmentController` -> `EnrollmentService` (`EnrollmentServiceImpl`) -> `EnrollmentRepository` + `CourseServiceClient` (`RestClientConfig`) + `JwtValidationService` + `JwtAuthenticationFilter` + `SecurityConfig` + `GlobalExceptionHandler`.

---

## 5. Communication & Request Flows

### 5.1 Direct Communication Paths
1. **React Frontend -> Auth Service (`:8080`):** Registration, login, and `/me` profile verification; receives signed JWT.
2. **React Frontend -> Course Service (`:8081`):** Public reads (`GET`) and `ADMIN`-authenticated writes (`POST`, `PUT`, `DELETE`).
3. **React Frontend -> Enrollment Service (`:8082`):** `STUDENT`-authenticated enrollment creation (`POST`) and personal enrollment retrieval (`GET`).
4. **Enrollment Service (`:8082`) -> Course Service (`:8081`):** Internal synchronous `GET /api/courses/{courseId}` via `RestClient` with explicit connect/read timeouts; the deployed Enrollment Service uses `15000` ms connect and `60000` ms read timeouts to accommodate Render Free cold starts.

### 5.2 Error Propagation Across Services

| Failure Scenario | Origin | Handling in Calling Service | HTTP Response to Frontend |
| :--- | :--- | :--- | :--- |
| Course ID does not exist | Course Service (`404`) | `CourseServiceClient` catches `HttpClientErrorException.NotFound` and throws `CourseNotFoundException` | `404 Not Found` (`"Course not found with id: ..."`) |
| Course Service is down or times out | Network / Timeout | `CourseServiceClient` catches `RestClientException` (or invalid empty body) and throws `CourseServiceUnavailableException` | `503 Service Unavailable` (`"Course service is temporarily unavailable."`) |
| Duplicate enrollment attempted | Enrollment Service / DB | Service check throws `DuplicateEnrollmentException` (and catches `DataIntegrityViolationException` as safety net) | `409 Conflict` (`"Student is already enrolled in this course."`) |
| Invalid or expired JWT | Course or Enrollment Filter | `JwtAuthenticationFilter` rejects token; `AuthenticationEntryPoint` writes JSON | `401 Unauthorized` |
| Role mismatch (`STUDENT` hitting Admin endpoint, or student viewing another student's ID) | Security / Service Check | `AccessDeniedHandler` or `AccessDeniedException` | `403 Forbidden` |
| Bean validation failure | `@Valid` Controller DTO | `GlobalExceptionHandler` formats field errors | `400 Bad Request` |

---

## 6. Authentication & Security Architecture

### 6.1 Password Storage
- Auth Service configures `BCryptPasswordEncoder` (default strength 10).
- Raw passwords are validated for minimum complexity on registration (minimum 8 characters), immediately hashed before persistence into `users.password_hash`, and never logged or serialized in any response DTO.

### 6.2 JWT Structure & Claims
- **Algorithm:** `HS256` (HMAC-SHA256).
- **Signing Secret:** Externalized via `${JWT_SECRET}` environment variable / configuration property across all three services (minimum 32-byte / 256-bit secret string).
- **Standard & Custom Claims:**
  - `sub`: Stringified `userId` (e.g., `"12"`)
  - `userId`: Numeric user ID (`12`)
  - `email`: User's registered email
  - `fullName`: User's display name
  - `role`: `"STUDENT"` or `"ADMIN"`
  - `iat`: Issued-at epoch timestamp
  - `exp`: Expiration epoch timestamp (configured via `${JWT_EXPIRATION_MS}`, default `86400000` ms / 24 hours)

### 6.3 Token Validation & Stateless Filters
- **Auth Service** both generates and validates tokens.
- **Course Service** and **Enrollment Service** remain stateless (`SessionCreationPolicy.STATELESS`) and run a `OncePerRequestFilter` (`JwtAuthenticationFilter`) that:
  1. Extracts the `Authorization: Bearer <token>` header.
  2. Verifies the HS256 signature using the shared `${JWT_SECRET}` and checks expiration.
  3. Extracts `userId`, `email`, and `role` to populate Spring `SecurityContextHolder` with `ROLE_STUDENT` or `ROLE_ADMIN`.
  4. Leaves context unauthenticated on missing/invalid tokens so Spring Security returns `401 Unauthorized` on protected routes.

### 6.4 Role-Based Access Control Matrix

| Endpoint | Public | `STUDENT` | `ADMIN` | Ownership / Extra Rule |
| :--- | :---: | :---: | :---: | :--- |
| `GET /api/auth/health` | Yes | Yes | Yes | Public Auth Service health check |
| `POST /api/auth/register` | Yes | Yes | Yes | Always creates `STUDENT` role only |
| `POST /api/auth/login` | Yes | Yes | Yes | Issues JWT for `STUDENT` or `ADMIN` |
| `GET /api/auth/me` | No | Yes | Yes | Returns identity of caller's JWT |
| `GET /api/courses/health` | Yes | Yes | Yes | Public Course Service health check |
| `GET /api/courses` | Yes | Yes | Yes | Public catalog read |
| `GET /api/courses/{id}` | Yes | Yes | Yes | Public detail read & Enrollment Service check |
| `GET /api/courses/search` | Yes | Yes | Yes | Public search/filter |
| `POST /api/courses` | No | No (`403`) | Yes | Admin catalog creation |
| `PUT /api/courses/{id}` | No | No (`403`) | Yes | Admin catalog update |
| `DELETE /api/courses/{id}` | No | No (`403`) | Yes | Admin catalog deletion |
| `GET /api/enrollments/health` | Yes | Yes | Yes | Public Enrollment Service health check |
| `POST /api/enrollments` | No | Yes | No (`403`) | `studentId` derived strictly from JWT `userId`; extra `studentId` in JSON body is ignored |
| `GET /api/enrollments/my` | No | Yes | No (`403`) | Returns enrollments for authenticated JWT `userId` |
| `GET /api/enrollments/student/{studentId}` | No | Yes | No (`403`) | Path `studentId` must match JWT `userId` (`403` otherwise) |

### 6.5 Controlled Initial Administrator Provisioning
- Public registration **never** accepts or honors an `ADMIN` role.
- For local evaluation, Auth Service will include a controlled bootstrap mechanism (e.g., an optional startup runner activated only when `LEARNORA_ADMIN_EMAIL` and `LEARNORA_ADMIN_PASSWORD` environment variables are provided, creating the `ADMIN` user idempotently if that email does not already exist).
- **Security Hygiene:** No real passwords, tokens, or `JWT_SECRET` values will be committed to Git. `.env.example` / `application.yml` templates will use placeholder variables only.

### 6.6 Shared HS256 Configuration & Security Limitations
- **Configuration:** All three services read `learnora.jwt.secret=${JWT_SECRET}` from environment variables or local `.env` / IDE run configurations.
- **Documented Limitations:**
  1. Because HS256 is a symmetric key algorithm, every service holding `JWT_SECRET` has the cryptographic capability to both verify and sign tokens. In a larger production system, Auth Service would sign tokens with a private key (`RS256`) and downstream services would verify using a public key / JWKS endpoint.
  2. Token revocation (e.g., server-side blacklist on logout) is omitted to preserve stateless simplicity; client logout clears the token from browser storage, and tokens expire naturally at `exp`.
  3. Local development uses HTTP on `localhost`; the deployed Vercel and Render endpoints use HTTPS so bearer tokens are protected in transit. TLS terminates at the hosting platform.
