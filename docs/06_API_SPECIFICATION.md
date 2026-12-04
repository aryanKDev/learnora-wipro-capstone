# 06 — REST API Specification

> **Status:** Implemented & Verified (Auth `:8080`, Course `:8081`, & Enrollment `:8082`; 65/65 backend automated tests passed and live MySQL/API flows verified)
> **Cross-References:** [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md), [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md)

---

## 1. Global API Conventions

### 1.1 Service Base URLs (Local Development)

| Microservice | Base URL |
| :--- | :--- |
| **User/Auth Service** | `http://localhost:8080` |
| **Course Service** | `http://localhost:8081` |
| **Enrollment Service** | `http://localhost:8082` |

### 1.2 Deployed Production Base URLs

| Microservice | Production base URL |
|---|---|
| **User/Auth Service** | `https://learnora-wipro-capstone-1.onrender.com` |
| **Course Service** | `https://learnora-wipro-capstone.onrender.com` |
| **Enrollment Service** | `https://learnora-wipro-capstone-2.onrender.com` |
| **Frontend** | `https://learnora-wipro-capstone.vercel.app` |

Public health routes are `/api/auth/health`, `/api/courses/health`, and `/api/enrollments/health`. All three production health routes and core Student/Admin API flows were exercised during the 31-check manual production smoke verification (no automated production E2E suite exists); see [08_TEST_PLAN.md](08_TEST_PLAN.md).

### 1.3 Authentication Header & JWT Flow
1. Students register via `POST /api/auth/register` (unconditionally assigned `STUDENT` role) or an `ADMIN` account is provisioned via controlled bootstrap.
2. Users authenticate via `POST /api/auth/login`. Auth Service verifies the BCrypt password hash and issues an **HS256** JWT signed with the shared `${JWT_SECRET}` (minimum 32 UTF-8 bytes) via JJWT `0.12.6`.
3. Tokens expire after `${JWT_EXPIRATION_MS}` (default `86400000` ms / 24 hours) and carry claims `sub`, `userId`, `email`, `fullName`, `role`, `iat`, and `exp`.
4. Protected endpoints require the header:
```http
Authorization: Bearer <ACCESS_TOKEN>
```
5. Course Service and Enrollment Service validate the HS256 signature and `role` claim statelessly via `JwtAuthenticationFilter` + `JwtValidationService` without calling Auth Service.

> **OpenAPI / Swagger Status:** Swagger UI / `springdoc-openapi` is **not** integrated into the backend services. This document is the canonical source-verified API reference.

### 1.4 Standard JSON Error Response Structure
Every microservice implements a `GlobalExceptionHandler` (`@RestControllerAdvice`) plus `RestAuthenticationEntryPoint` (`401`) and `RestAccessDeniedHandler` (`403`) returning a consistent `ErrorResponse` payload:

```json
{
  "timestamp": "2026-12-03T10:15:30Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed for one or more fields.",
  "path": "/api/courses",
  "fieldErrors": [
    {
      "field": "title",
      "message": "Course title is required."
    }
  ]
}
```

- `ErrorResponse` is annotated with `@JsonInclude(JsonInclude.Include.NON_EMPTY)`. `fieldErrors` is included on `400 Bad Request` Bean Validation failures (`MethodArgumentNotValidException`) and is **omitted** from the JSON body on all non-validation errors (`401`, `403`, `404`, `409`, `500`, `503`).

### 1.5 HTTP Status Code Usage

| Status Code | Meaning | Typical Learnora Trigger |
| :---: | :--- | :--- |
| `200 OK` | Request succeeded | Health check, login, get profile, get/search courses, update/delete course, get student enrollments |
| `201 Created` | Resource created | Student registration, admin course creation, student enrollment creation |
| `400 Bad Request` | Validation or malformed payload | Blank/invalid DTO fields, non-numeric path ID, negative/invalid fee, malformed JSON |
| `401 Unauthorized` | Missing, expired, or invalid credentials/JWT | Wrong password on login, missing/tampered/expired Bearer token |
| `403 Forbidden` | Authenticated but unauthorized | `STUDENT` calling Admin course write APIs; `ADMIN` calling Student enrollment APIs; student accessing another student's enrollments |
| `404 Not Found` | Resource does not exist | Invalid `courseId` on Course or Enrollment endpoints, or missing user on `/api/auth/me` |
| `409 Conflict` | Business uniqueness violation | Duplicate email registration; duplicate `(studentId, courseId)` enrollment |
| `500 Internal Server Error` | Unhandled server exception | Unexpected runtime or database failure |
| `503 Service Unavailable` | Downstream microservice unreachable | Enrollment Service cannot reach Course Service within timeout or receives an invalid body |

---

## 2. API Endpoint Summary (15 Verified Endpoints)

| Method | Endpoint | Service | Authentication / Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/health` | Auth (`:8080`) | Public | Auth Service health check |
| `POST` | `/api/auth/register` | Auth (`:8080`) | Public | Register a new `STUDENT` account |
| `POST` | `/api/auth/login` | Auth (`:8080`) | Public | Authenticate `STUDENT` or `ADMIN` and issue HS256 JWT |
| `GET` | `/api/auth/me` | Auth (`:8080`) | Authenticated (`STUDENT`, `ADMIN`) | Retrieve current user profile from JWT `userId` |
| `GET` | `/api/courses/health` | Course (`:8081`) | Public | Course Service health check |
| `GET` | `/api/courses` | Course (`:8081`) | Public | List all courses ordered by `id` ascending |
| `GET` | `/api/courses/{id}` | Course (`:8081`) | Public | Retrieve single course by ID |
| `GET` | `/api/courses/search` | Course (`:8081`) | Public | Filter courses by optional `title` and/or `category` |
| `POST` | `/api/courses` | Course (`:8081`) | `ADMIN` | Create a new course |
| `PUT` | `/api/courses/{id}` | Course (`:8081`) | `ADMIN` | Update an existing course by ID |
| `DELETE` | `/api/courses/{id}` | Course (`:8081`) | `ADMIN` | Delete an existing course by ID |
| `GET` | `/api/enrollments/health` | Enrollment (`:8082`) | Public | Enrollment Service health check |
| `POST` | `/api/enrollments` | Enrollment (`:8082`) | `STUDENT` | Enroll authenticated student in a course |
| `GET` | `/api/enrollments/my` | Enrollment (`:8082`) | `STUDENT` | List enrollments for authenticated student |
| `GET` | `/api/enrollments/student/{studentId}` | Enrollment (`:8082`) | `STUDENT` (own `userId` only) | List enrollments for `studentId` matching JWT `userId` |

---

## 3. User/Auth Service Endpoints (`:8080`)

### 3.0 `GET /api/auth/health`
- **Purpose:** Verify Auth Service availability.
- **Authentication / Role:** Public (None).
- **Success Response (`200 OK`):**
```json
{
  "status": "UP",
  "service": "auth-service",
  "port": 8080,
  "authEndpoints": "ACTIVE",
  "timestamp": "2026-12-03T09:00:00Z"
}
```

### 3.1 `POST /api/auth/register`
- **Purpose:** Register a new student account. Public registration always enforces `role = STUDENT`.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "fullName": "Ananya Sharma",
  "email": "ananya.sharma@example.com",
  "password": "Password@123"
}
```
  - Validation: `fullName` (`@NotBlank`, `@Size(min = 2, max = 100)`), `email` (`@NotBlank`, `@Email`, `@Size(max = 150)`), `password` (`@NotBlank`, `@Size(min = 8, max = 100)`). `RegisterRequest` omits `role`; any client-supplied `role` field is ignored and `STUDENT` is unconditionally assigned server-side.
- **Success Response (`201 Created`):**
```json
{
  "message": "Student registered successfully.",
  "user": {
    "id": 1,
    "fullName": "Ananya Sharma",
    "email": "ananya.sharma@example.com",
    "role": "STUDENT",
    "createdAt": "2026-12-03T09:00:00Z"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Validation failed (e.g., invalid email, short password).
  - `409 Conflict`: Email already registered (`"An account with this email already exists."`).
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.2 `POST /api/auth/login`
- **Purpose:** Authenticate a `STUDENT` or `ADMIN` user and issue a signed HS256 JWT.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "email": "ananya.sharma@example.com",
  "password": "Password@123"
}
```
  - Validation: `email` (`@NotBlank`, `@Email`), `password` (`@NotBlank`).
- **Success Response (`200 OK`):**
```json
{
  "token": "<jwt_token_string>",
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "user": {
    "id": 1,
    "fullName": "Ananya Sharma",
    "email": "ananya.sharma@example.com",
    "role": "STUDENT"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Missing or malformed email/password.
  - `401 Unauthorized`: Invalid email or password (`"Invalid email or password."`).
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.3 `GET /api/auth/me`
- **Purpose:** Retrieve the authenticated user's profile summary derived from the verified JWT.
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `STUDENT` or `ADMIN`.
- **Path / Query Parameters:** None.
- **Request Body:** None.
- **Success Response (`200 OK`):**
```json
{
  "id": 1,
  "fullName": "Ananya Sharma",
  "email": "ananya.sharma@example.com",
  "role": "STUDENT",
  "createdAt": "2026-12-03T09:00:00Z"
}
```
- **Error Responses:**
  - `401 Unauthorized`: Missing, expired, or invalid JWT.
  - `404 Not Found`: User record no longer exists.
  - `500 Internal Server Error`: Unexpected server error.

---

## 4. Course Service Endpoints (`:8081`)

### 4.0 `GET /api/courses/health`
- **Purpose:** Verify Course Service availability.
- **Authentication / Role:** Public (None).
- **Success Response (`200 OK`):**
```json
{
  "status": "UP",
  "service": "course-service",
  "port": 8081,
  "timestamp": "2026-12-03T09:00:00Z"
}
```

### 4.1 `GET /api/courses`
- **Purpose:** Retrieve all available courses in the catalog, ordered by `id` ascending.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path / Query Parameters:** None.
- **Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "title": "Java & Spring Boot Microservices",
    "category": "Java Development",
    "description": "Design and build modular REST microservices using Java, Spring Boot, Spring Data JPA, Jakarta Bean Validation, and MySQL persistence.",
    "duration": "8 Weeks",
    "trainer": "Rahul Verma",
    "fee": 4999.00,
    "createdAt": "2026-12-02T19:09:44Z",
    "updatedAt": "2026-12-02T19:09:44Z"
  }
]
```
  *(Returns `[]` with `200 OK` if no courses exist.)*
- **Error Responses:**
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.2 `GET /api/courses/{id}`
- **Purpose:** Retrieve complete details of a single course by ID. Used by Frontend Course Details page and by Enrollment Service for course existence verification.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path Parameters:**
  - `id` (`Long`, required): Course ID.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
{
  "id": 1,
  "title": "Java & Spring Boot Microservices",
  "category": "Java Development",
  "description": "Design and build modular REST microservices using Java, Spring Boot, Spring Data JPA, Jakarta Bean Validation, and MySQL persistence.",
  "duration": "8 Weeks",
  "trainer": "Rahul Verma",
  "fee": 4999.00,
  "createdAt": "2026-12-02T19:09:44Z",
  "updatedAt": "2026-12-02T19:09:44Z"
}
```
- **Error Responses:**
  - `400 Bad Request`: Non-numeric `id` path parameter.
  - `404 Not Found`: Course with given `id` does not exist (`"Course not found with id: 999"`).
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.3 `GET /api/courses/search`
- **Purpose:** Search courses by course name (partial, case-insensitive) and/or filter by category (exact, case-insensitive).
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path Parameters:** None.
- **Query Parameters:**
  - `title` (`String`, optional): Partial course title substring (e.g., `?title=spring`).
  - `category` (`String`, optional): Category filter (e.g., `?category=Java%20Development`).
  - *Behavior:* Both optional (trimmed; blank values treated as omitted). If both provided, returns courses matching both criteria (`AND`). If neither provided, returns all courses ordered by `id` ascending.
- **Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "title": "Java & Spring Boot Microservices",
    "category": "Java Development",
    "description": "Design and build modular REST microservices using Java, Spring Boot, Spring Data JPA, Jakarta Bean Validation, and MySQL persistence.",
    "duration": "8 Weeks",
    "trainer": "Rahul Verma",
    "fee": 4999.00,
    "createdAt": "2026-12-02T19:09:44Z",
    "updatedAt": "2026-12-02T19:09:44Z"
  }
]
```
- **Error Responses:**
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.4 `POST /api/courses`
- **Purpose:** Create a new course in the catalog.
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `ADMIN`.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "title": "Modern React & Full-Stack Web Engineering",
  "category": "Web Development",
  "description": "Build responsive single-page web applications with React components, hooks, React Router, Axios API integration, and Tailwind CSS.",
  "duration": "6 Weeks",
  "trainer": "Priya Nair",
  "fee": 3999.00
}
```
  - Validation (`CourseRequest`): `title` (`@NotBlank`, `@Size(min = 3, max = 150)`), `category` (`@NotBlank`, `@Size(min = 2, max = 80)`), `description` (`@NotBlank`, `@Size(min = 10, max = 2000)`), `duration` (`@NotBlank`, `@Size(min = 2, max = 50)`), `trainer` (`@NotBlank`, `@Size(min = 2, max = 100)`), `fee` (`@NotNull`, `@DecimalMin("0.00")`, `@Digits(integer = 8, fraction = 2)`).
- **Success Response (`201 Created`):**
```json
{
  "id": 2,
  "title": "Modern React & Full-Stack Web Engineering",
  "category": "Web Development",
  "description": "Build responsive single-page web applications with React components, hooks, React Router, Axios API integration, and Tailwind CSS.",
  "duration": "6 Weeks",
  "trainer": "Priya Nair",
  "fee": 3999.00,
  "createdAt": "2026-12-02T19:09:44Z",
  "updatedAt": "2026-12-02T19:09:44Z"
}
```
- **Error Responses:**
  - `400 Bad Request`: Missing or invalid course fields (e.g., negative `fee`).
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: Authenticated user does not hold `ADMIN` role.
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.5 `PUT /api/courses/{id}`
- **Purpose:** Update an existing course's metadata by ID.
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `ADMIN`.
- **Path Parameters:**
  - `id` (`Long`, required): ID of the course to update.
- **Query Parameters:** None.
- **Request Body:**
```json
{
  "title": "Modern React & Full-Stack Web Engineering (Updated)",
  "category": "Web Development",
  "description": "Updated curriculum covering React hooks, React Router, Axios API integration, and Tailwind CSS.",
  "duration": "8 Weeks",
  "trainer": "Priya Nair",
  "fee": 4499.00
}
```
  - Validation: Same field validation rules as `POST /api/courses`.
- **Success Response (`200 OK`):**
```json
{
  "id": 2,
  "title": "Modern React & Full-Stack Web Engineering (Updated)",
  "category": "Web Development",
  "description": "Updated curriculum covering React hooks, React Router, Axios API integration, and Tailwind CSS.",
  "duration": "8 Weeks",
  "trainer": "Priya Nair",
  "fee": 4499.00,
  "createdAt": "2026-12-02T19:09:44Z",
  "updatedAt": "2026-12-03T10:00:00Z"
}
```
- **Error Responses:**
  - `400 Bad Request`: Validation error or invalid `id`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: User does not hold `ADMIN` role.
  - `404 Not Found`: Course with `id` does not exist.
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.6 `DELETE /api/courses/{id}`
- **Purpose:** Delete an existing course from the catalog.
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `ADMIN`.
- **Path Parameters:**
  - `id` (`Long`, required): ID of the course to delete.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
{
  "message": "Course deleted successfully.",
  "deletedCourseId": 2
}
```
- **Error Responses:**
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: User does not hold `ADMIN` role.
  - `404 Not Found`: Course with `id` does not exist.
  - `500 Internal Server Error`: Unexpected server error.

---

## 5. Enrollment Service Endpoints (`:8082`)

### 5.0 `GET /api/enrollments/health`
- **Purpose:** Verify Enrollment Service availability.
- **Authentication / Role:** Public (None).
- **Success Response (`200 OK`):**
```json
{
  "status": "UP",
  "service": "enrollment-service",
  "port": 8082,
  "enrollmentEndpoints": "ACTIVE",
  "timestamp": "2026-12-03T09:00:00Z"
}
```

### 5.1 `POST /api/enrollments`
- **Purpose:** Enroll the authenticated student in a specified course after verifying course existence via Course Service and confirming no prior enrollment exists.
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `STUDENT`.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "courseId": 1
}
```
  - *Security Rule:* `EnrollRequest` defines only `courseId`. `studentId` is extracted directly from the authenticated JWT `userId` claim (`principal.userId()`). Any client-supplied `studentId` field in the JSON body is ignored by Jackson, so a caller cannot enroll on behalf of another student.
  - Validation: `courseId` (`@NotNull`, `@Positive`).
- **Success Response (`201 Created`):**
```json
{
  "id": 101,
  "studentId": 1,
  "courseId": 1,
  "courseTitle": "Java & Spring Boot Microservices",
  "enrollmentDate": "2026-12-03T10:30:00Z",
  "status": "ENROLLED"
}
```
  *(Note: `courseTitle` is returned in the immediate creation response from the Course Service lookup for UI convenience; it is not persisted in `learnora_enrollment_db.enrollments`.)*
- **Error Responses:**
  - `400 Bad Request`: Missing or non-positive `courseId`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: Caller does not hold `STUDENT` role (e.g., `ADMIN`).
  - `404 Not Found`: Course does not exist in Course Service (`"Course not found with id: {courseId}"`).
  - `409 Conflict`: Student is already enrolled in `courseId` (`"Student is already enrolled in this course."`).
  - `503 Service Unavailable`: Course Service could not be reached for course verification.
  - `500 Internal Server Error`: Unexpected server error.

---

### 5.2 `GET /api/enrollments/my` & `GET /api/enrollments/student/{studentId}`
- **Purpose:** Retrieve all enrollments belonging to the authenticated student ordered by `enrollmentDate` descending (`/my` derives `studentId` directly from the verified JWT; `/student/{studentId}` enforces `path.studentId == jwt.userId`).
- **Authentication:** Required (`Bearer <ACCESS_TOKEN>`).
- **Required Role:** `STUDENT`.
- **Path Parameters (`student/{studentId}` only):**
  - `studentId` (`Long`, required): Student's user ID.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 101,
    "studentId": 1,
    "courseId": 1,
    "enrollmentDate": "2026-12-03T10:30:00Z",
    "status": "ENROLLED"
  }
]
```
  *(Returns `[]` with `200 OK` if the student has no enrollments. Because `EnrollmentResponse` uses `@JsonInclude(JsonInclude.Include.NON_NULL)` and list queries do not populate `courseTitle`, `courseTitle` is omitted from list items; the frontend enriches course metadata such as title, category, and trainer via Course Service `GET /api/courses`.)*
- **Error Responses:**
  - `400 Bad Request`: Invalid non-numeric `studentId` (on `/student/{studentId}`).
  - `401 Unauthorized`: Missing, invalid, or expired JWT.
  - `403 Forbidden`: Caller is not a `STUDENT` or `path.studentId != jwt.userId` (`"You are not authorized to view another student's enrollments."`).
  - `500 Internal Server Error`: Unexpected server error.

---

## 6. Duplicate Enrollment Protection & Inter-Service Integration

### 6.1 Layered Duplicate Enrollment Prevention
1. **Frontend UI Guard (`CourseDetailPage.jsx`):** Queries `GET /api/enrollments/my` for authenticated `STUDENT` users and replaces the `"Enroll in course"` action with `"View My Enrollments"` when already enrolled.
2. **Backend Service Check (`EnrollmentServiceImpl`):** Calls `enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)` before inserting and throws `DuplicateEnrollmentException` -> `409 Conflict`.
3. **Database Unique Constraint (`uk_enrollments_student_course`):** Enforces `(student_id, course_id)` uniqueness in `learnora_enrollment_db.enrollments`; concurrent race conditions raise `DataIntegrityViolationException`, caught by `GlobalExceptionHandler` and returned as `409 Conflict`.

### 6.2 Enrollment Service -> Course Service REST Integration
- **Client:** `CourseServiceClient` uses Spring `RestClient` (`RestClientConfig`) configured with `${COURSE_SERVICE_BASE_URL:${COURSE_SERVICE_URL:http://localhost:8081}}` (where `COURSE_SERVICE_BASE_URL` is the canonical variable and `COURSE_SERVICE_URL`, used in `.env.example`, is a supported compatibility alias), connect timeout `${COURSE_SERVICE_CONNECT_TIMEOUT_MS:3000}`, and read timeout `${COURSE_SERVICE_READ_TIMEOUT_MS:5000}` (`15000` / `60000` ms in Render production).
- **Verification Flow:** `POST /api/enrollments` always calls `GET /api/courses/{courseId}` before checking/persisting an enrollment.
  - Course Service `404` -> `CourseNotFoundException` -> `404 Not Found` returned to caller.
  - Network error, timeout, or empty/null body -> `CourseServiceUnavailableException` -> `503 Service Unavailable` returned to caller.

---

## 7. Quick API Verification (`curl`)

```bash
# Public health checks
curl -s http://localhost:8080/api/auth/health
curl -s http://localhost:8081/api/courses/health
curl -s http://localhost:8082/api/enrollments/health

# Public catalog read and search
curl -s http://localhost:8081/api/courses
curl -s "http://localhost:8081/api/courses/search?title=java"

# Student login (capture token manually)
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"YOUR_PASSWORD"}'

# Authenticated student enrollment (replace <ACCESS_TOKEN> with issued JWT)
curl -s -X POST http://localhost:8082/api/enrollments \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"courseId":1}'
```
