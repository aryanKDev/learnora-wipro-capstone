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

Public health routes are `/api/auth/health`, `/api/courses/health`, and `/api/enrollments/health`. Configured health routes and successful service startup do not by themselves prove the complete cross-origin student/admin flow; see [08_TEST_PLAN.md](08_TEST_PLAN.md).

### 1.3 Authentication Header
Protected endpoints require a valid JWT bearer token issued by Auth Service:
```http
Authorization: Bearer <jwt_token>
```

### 1.4 Standard JSON Error Response Structure
Every microservice implements a `GlobalExceptionHandler` (`@RestControllerAdvice`) returning a consistent error payload:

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
      "message": "Title must not be blank."
    }
  ]
}
```

- `fieldErrors` is included on `400 Bad Request` bean validation errors and may be omitted or an empty array `[]` on non-validation errors (`401`, `403`, `404`, `409`, `500`, `503`).

### 1.5 HTTP Status Code Usage

| Status Code | Meaning | Typical Learnora Trigger |
| :---: | :--- | :--- |
| `200 OK` | Request succeeded | Login, get profile, get/search courses, update/delete course, get student enrollments |
| `201 Created` | Resource created | Student registration, admin course creation, student enrollment creation |
| `400 Bad Request` | Validation or malformed payload | Blank required fields, invalid email format, negative fee, malformed JSON |
| `401 Unauthorized` | Missing, expired, or invalid credentials/JWT | Wrong password on login, missing/tampered/expired Bearer token |
| `403 Forbidden` | Authenticated but unauthorized | `STUDENT` calling Admin course write APIs; `ADMIN` calling Student enrollment APIs; student accessing another student's enrollments |
| `404 Not Found` | Resource does not exist | Invalid `courseId` on Course or Enrollment endpoints |
| `409 Conflict` | Business uniqueness violation | Duplicate email registration; duplicate `(studentId, courseId)` enrollment |
| `500 Internal Server Error` | Unhandled server exception | Unexpected runtime or database failure |
| `503 Service Unavailable` | Downstream microservice unreachable | Enrollment Service cannot reach Course Service within timeout |

---

## 2. User/Auth Service Endpoints (`:8080`)

### 2.1 `POST /api/auth/register`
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
  - Validation: `fullName` (`@NotBlank`, 2–100 chars), `email` (`@NotBlank`, `@Email`, max 150 chars), `password` (`@NotBlank`, min 8 chars). `RegisterRequest` omits `role`; any client-supplied `role` field is ignored and `STUDENT` is unconditionally assigned server-side.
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

### 2.2 `POST /api/auth/login`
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

### 2.3 `GET /api/auth/me`
- **Purpose:** Retrieve the authenticated user's profile summary derived from the verified JWT.
- **Authentication:** Required (`Bearer <JWT>`).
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

## 3. Course Service Endpoints (`:8081`)

### 3.1 `GET /api/courses`
- **Purpose:** Retrieve all available courses in the catalog.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path / Query Parameters:** None.
- **Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 101,
    "title": "Spring Boot Microservices",
    "category": "Backend",
    "description": "Build production-grade REST microservices with Spring Boot, JPA, and MySQL.",
    "duration": "8 Weeks",
    "trainer": "Rahul Verma",
    "fee": 4999.00,
    "createdAt": "2026-12-03T08:30:00Z",
    "updatedAt": "2026-12-03T08:30:00Z"
  }
]
```
  *(Returns `[]` with `200 OK` if no courses exist.)*
- **Error Responses:**
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.2 `GET /api/courses/{id}`
- **Purpose:** Retrieve complete details of a single course by ID. Used by Frontend Course Details page and by Enrollment Service for course existence verification.
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path Parameters:**
  - `id` (`Long`, required): Course ID.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
{
  "id": 101,
  "title": "Spring Boot Microservices",
  "category": "Backend",
  "description": "Build production-grade REST microservices with Spring Boot, JPA, and MySQL.",
  "duration": "8 Weeks",
  "trainer": "Rahul Verma",
  "fee": 4999.00,
  "createdAt": "2026-12-03T08:30:00Z",
  "updatedAt": "2026-12-03T08:30:00Z"
}
```
- **Error Responses:**
  - `400 Bad Request`: Non-numeric `id` path parameter.
  - `404 Not Found`: Course with given `id` does not exist (`"Course not found with id: 999"`).
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.3 `GET /api/courses/search`
- **Purpose:** Search courses by course name (partial, case-insensitive) and/or filter by category (case-insensitive).
- **Authentication:** Not required (Public).
- **Required Role:** None.
- **Path Parameters:** None.
- **Query Parameters:**
  - `title` (`String`, optional): Partial course title substring (e.g., `?title=spring`).
  - `category` (`String`, optional): Category filter (e.g., `?category=Backend`).
  - *Behavior:* Both optional. If both provided, returns courses matching both criteria (`AND`). If neither provided, returns all courses.
- **Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 101,
    "title": "Spring Boot Microservices",
    "category": "Backend",
    "description": "Build production-grade REST microservices with Spring Boot, JPA, and MySQL.",
    "duration": "8 Weeks",
    "trainer": "Rahul Verma",
    "fee": 4999.00,
    "createdAt": "2026-12-03T08:30:00Z",
    "updatedAt": "2026-12-03T08:30:00Z"
  }
]
```
- **Error Responses:**
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.4 `POST /api/courses`
- **Purpose:** Create a new course in the catalog.
- **Authentication:** Required (`Bearer <JWT>`).
- **Required Role:** `ADMIN`.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "title": "React & Modern Frontend Engineering",
  "category": "Frontend",
  "description": "Master React components, hooks, routing, and REST API integration.",
  "duration": "6 Weeks",
  "trainer": "Priya Nair",
  "fee": 3999.00
}
```
  - Validation: `title` (`@NotBlank`, 3–150), `category` (`@NotBlank`, 2–80), `description` (`@NotBlank`, 10–2000), `duration` (`@NotBlank`, 2–50), `trainer` (`@NotBlank`, 2–100), `fee` (`@NotNull`, `@DecimalMin("0.00")`).
- **Success Response (`201 Created`):**
```json
{
  "id": 102,
  "title": "React & Modern Frontend Engineering",
  "category": "Frontend",
  "description": "Master React components, hooks, routing, and REST API integration.",
  "duration": "6 Weeks",
  "trainer": "Priya Nair",
  "fee": 3999.00,
  "createdAt": "2026-12-03T09:15:00Z",
  "updatedAt": "2026-12-03T09:15:00Z"
}
```
- **Error Responses:**
  - `400 Bad Request`: Missing or invalid course fields (e.g., negative `fee`).
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: Authenticated user does not hold `ADMIN` role.
  - `500 Internal Server Error`: Unexpected server error.

---

### 3.5 `PUT /api/courses/{id}`
- **Purpose:** Update an existing course's metadata by ID.
- **Authentication:** Required (`Bearer <JWT>`).
- **Required Role:** `ADMIN`.
- **Path Parameters:**
  - `id` (`Long`, required): ID of the course to update.
- **Query Parameters:** None.
- **Request Body:**
```json
{
  "title": "React & Modern Frontend Engineering (Updated)",
  "category": "Frontend",
  "description": "Updated curriculum covering hooks, React Router, and Axios.",
  "duration": "8 Weeks",
  "trainer": "Priya Nair",
  "fee": 4499.00
}
```
  - Validation: Same field validation rules as `POST /api/courses`.
- **Success Response (`200 OK`):**
```json
{
  "id": 102,
  "title": "React & Modern Frontend Engineering (Updated)",
  "category": "Frontend",
  "description": "Updated curriculum covering hooks, React Router, and Axios.",
  "duration": "8 Weeks",
  "trainer": "Priya Nair",
  "fee": 4499.00,
  "createdAt": "2026-12-03T09:15:00Z",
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

### 3.6 `DELETE /api/courses/{id}`
- **Purpose:** Delete an existing course from the catalog.
- **Authentication:** Required (`Bearer <JWT>`).
- **Required Role:** `ADMIN`.
- **Path Parameters:**
  - `id` (`Long`, required): ID of the course to delete.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
{
  "message": "Course deleted successfully.",
  "deletedCourseId": 102
}
```
- **Error Responses:**
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: User does not hold `ADMIN` role.
  - `404 Not Found`: Course with `id` does not exist.
  - `500 Internal Server Error`: Unexpected server error.

---

## 4. Enrollment Service Endpoints (`:8082`)

### 4.1 `POST /api/enrollments`
- **Purpose:** Enroll the authenticated student in a specified course after verifying course existence via Course Service and confirming no prior enrollment exists.
- **Authentication:** Required (`Bearer <JWT>`).
- **Required Role:** `STUDENT`.
- **Path / Query Parameters:** None.
- **Request Body:**
```json
{
  "courseId": 101
}
```
  - *Security Rule:* `studentId` is extracted directly from the authenticated JWT `userId` claim. If an optional `studentId` field is provided in the body and differs from the JWT `userId`, the service rejects the request with `403 Forbidden`.
  - Validation: `courseId` (`@NotNull`, `@Positive`).
- **Success Response (`201 Created`):**
```json
{
  "id": 5001,
  "studentId": 1,
  "courseId": 101,
  "courseTitle": "Spring Boot Microservices",
  "enrollmentDate": "2026-12-03T10:30:00Z",
  "status": "ENROLLED"
}
```
  *(Note: `courseTitle` is returned in the immediate creation response from the Course Service lookup for UI convenience; it is not stored in `enrollments`.)*
- **Error Responses:**
  - `400 Bad Request`: Missing or non-positive `courseId`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: Caller is `ADMIN` or attempted to enroll on behalf of another `studentId`.
  - `404 Not Found`: Course does not exist in Course Service (`"Course not found with id: {courseId}"`).
  - `409 Conflict`: Student is already enrolled in `courseId` (`"Student is already enrolled in this course."`).
  - `503 Service Unavailable`: Course Service could not be reached for course verification.
  - `500 Internal Server Error`: Unexpected server error.

---

### 4.2 `GET /api/enrollments/my` & `GET /api/enrollments/student/{studentId}`
- **Purpose:** Retrieve all enrollments belonging to the authenticated student (`/my` derives `studentId` directly from the verified JWT; `/student/{studentId}` enforces `path.studentId == jwt.userId`).
- **Authentication:** Required (`Bearer <JWT>`).
- **Required Role:** `STUDENT`.
- **Path Parameters (`student/{studentId}` only):**
  - `studentId` (`Long`, required): Student's user ID.
- **Query Parameters / Request Body:** None.
- **Success Response (`200 OK`):**
```json
[
  {
    "id": 5001,
    "studentId": 1,
    "courseId": 101,
    "enrollmentDate": "2026-12-03T10:30:00Z",
    "status": "ENROLLED"
  }
]
```
  *(Returns `[]` with `200 OK` if the student has no enrollments. Returns Enrollment Service's stored fields only; the frontend enriches course metadata such as title, category, and trainer via Course Service `GET /api/courses`.)*
- **Error Responses:**
  - `400 Bad Request`: Invalid non-numeric `studentId` (on `/student/{studentId}`).
  - `401 Unauthorized`: Missing, invalid, or expired JWT.
  - `403 Forbidden`: Caller is not a `STUDENT` or `path.studentId != jwt.userId` (`"You are not authorized to view another student's enrollments."`).
  - `500 Internal Server Error`: Unexpected server error.
