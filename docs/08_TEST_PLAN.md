# 08 — Test Plan

> **Execution Status:** **ALL TEST CASES ARE `NOT RUN`** (Phase 1 Pre-Coding Specification — Application code does not exist yet.)  
> **Cross-References:** [02_REQUIREMENTS.md](file:///d:/Learnora/docs/02_REQUIREMENTS.md), [06_API_SPECIFICATION.md](file:///d:/Learnora/docs/06_API_SPECIFICATION.md)

---

## 1. Testing Strategy

Learnora's verification plan aligns with Wipro capstone testing requirements (10% evaluation weight) and adds defensive coverage for authorization, duplicate-enrollment protection, inter-service resilience, and frontend validation:

1. **Backend Unit & API Tests (JUnit 5 + Mockito + Spring Boot Test / `MockMvc`):**
   - Service-layer unit tests mocking JPA repositories and `CourseClient` (`RestClient`).
   - Controller/security `MockMvc` tests verifying HTTP status codes, JSON response structures, validation errors, and JWT role enforcement.
2. **Frontend Functional & Validation Verification:**
   - Form validation checks (required fields, email format, numeric fee, password length/match).
   - Route guard verification (`STUDENT` vs. `ADMIN` vs. unauthenticated).
   - End-to-end interactive verification of Student and Admin flows against running microservices.

> **Integrity Policy:** `Actual Result` and `Status` must remain **`NOT RUN`** until the corresponding code is implemented and the test is genuinely executed.

---

## 2. Authentication Service Test Cases (`TC-AUTH-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-AUTH-01** | Successful student registration | Auth Service running; test email does not exist | Send `POST /api/auth/register` with valid `fullName`, unique `email`, and `password` (>= 8 chars) | Returns `201 Created`; response user has `role: "STUDENT"`; password stored as BCrypt hash in `users` | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-02** | Duplicate email registration rejected | User with target email already exists in `users` | Send `POST /api/auth/register` with existing `email` | Returns `409 Conflict` with standard error JSON indicating email already exists | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-03** | Public registration cannot assign `ADMIN` role | Auth Service running | Send `POST /api/auth/register` with extra `"role": "ADMIN"` in JSON body | Extra `role` field is ignored; account is created strictly with `role: "STUDENT"`, never `ADMIN` | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-04** | Successful login (Student & Admin) | Valid registered student and seeded admin accounts exist | Send `POST /api/auth/login` with valid `email` and `password` | Returns `200 OK` with signed JWT `token`, `tokenType: "Bearer"`, and matching `user.role` | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-05** | Invalid login credentials | Registered user exists | Send `POST /api/auth/login` with wrong password or unregistered email | Returns `401 Unauthorized` with `"Invalid email or password."` and no token issued | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-06** | Invalid or expired JWT rejected | Protected endpoint `/api/auth/me` active | Send `GET /api/auth/me` with malformed, tampered, or expired `Bearer` token | Returns `401 Unauthorized` | `NOT RUN` | `NOT RUN` |
| **TC-AUTH-07** | Unauthenticated access to `/api/auth/me` | Auth Service running | Send `GET /api/auth/me` without `Authorization` header | Returns `401 Unauthorized` | `NOT RUN` | `NOT RUN` |

---

## 3. Course Service Test Cases (`TC-CRS-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-CRS-01** | Retrieve all courses | Course Service running with >= 1 seeded course | Send `GET /api/courses` (no auth required) | Returns `200 OK` with JSON array of courses containing `id`, `title`, `category`, `description`, `duration`, `trainer`, `fee` | `NOT RUN` | `NOT RUN` |
| **TC-CRS-02** | Retrieve course by valid ID | Course with `id = 101` exists | Send `GET /api/courses/101` | Returns `200 OK` with complete course JSON matching `id = 101` | `NOT RUN` | `NOT RUN` |
| **TC-CRS-03** | Retrieve course by invalid ID | Course with `id = 99999` does not exist | Send `GET /api/courses/99999` | Returns `404 Not Found` with standard JSON error body | `NOT RUN` | `NOT RUN` |
| **TC-CRS-04** | Admin creates a new course | Valid `ADMIN` JWT available | Send `POST /api/courses` with `Authorization: Bearer <ADMIN_JWT>` and valid course DTO | Returns `201 Created` with persisted course object and generated `id` | `NOT RUN` | `NOT RUN` |
| **TC-CRS-05** | Admin updates an existing course | Course `id = 101` exists; valid `ADMIN` JWT | Send `PUT /api/courses/101` with updated `title`, `fee`, and `ADMIN` JWT | Returns `200 OK` with updated course fields persisted in DB | `NOT RUN` | `NOT RUN` |
| **TC-CRS-06** | Admin deletes an existing course | Course `id = 101` exists; valid `ADMIN` JWT | Send `DELETE /api/courses/101` with `ADMIN` JWT | Returns `200 OK` confirmation; subsequent `GET /api/courses/101` returns `404 Not Found` | `NOT RUN` | `NOT RUN` |
| **TC-CRS-07** | Search courses by course name | Courses `"Spring Boot Microservices"` and `"React Basics"` exist | Send `GET /api/courses/search?title=spring` | Returns `200 OK` containing only courses whose title matches `"spring"` (case-insensitive) | `NOT RUN` | `NOT RUN` |
| **TC-CRS-08** | Search/filter courses by category | Courses in `"Backend"` and `"Frontend"` exist | Send `GET /api/courses/search?category=Backend` | Returns `200 OK` containing only courses in `"Backend"` category | `NOT RUN` | `NOT RUN` |
| **TC-CRS-09** | Prevent unauthorized `STUDENT` from modifying courses | Valid `STUDENT` JWT available | Send `POST /api/courses`, `PUT /api/courses/101`, and `DELETE /api/courses/101` with `STUDENT` JWT | All three requests return `403 Forbidden` and database remains unchanged | `NOT RUN` | `NOT RUN` |
| **TC-CRS-10** | Course creation validation failure | Valid `ADMIN` JWT available | Send `POST /api/courses` with blank `title` and negative `fee` (`-100`) | Returns `400 Bad Request` with `fieldErrors` for `title` and `fee` | `NOT RUN` | `NOT RUN` |

---

## 4. Enrollment Service Test Cases (`TC-ENR-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-ENR-01** | Successful student enrollment | Valid `STUDENT` JWT (`userId = 1`); Course `101` exists in Course Service; not yet enrolled | Send `POST /api/enrollments` with `{"courseId": 101}` and `STUDENT` JWT | Enrollment Service verifies Course `101` via REST, persists record, and returns `201 Created` with `status: "ENROLLED"` | `NOT RUN` | `NOT RUN` |
| **TC-ENR-02** | Enrollment for invalid/non-existent course | Valid `STUDENT` JWT; Course `99999` does not exist in Course Service (`404`) | Send `POST /api/enrollments` with `{"courseId": 99999}` and `STUDENT` JWT | Returns `404 Not Found`; no enrollment persisted in `learnora_enrollment_db` | `NOT RUN` | `NOT RUN` |
| **TC-ENR-03** | Duplicate enrollment rejected | Student `1` is already enrolled in Course `101` | Send `POST /api/enrollments` again with `{"courseId": 101}` and Student `1` JWT | Returns `409 Conflict` (`"Student is already enrolled in this course."`); only 1 record exists in DB | `NOT RUN` | `NOT RUN` |
| **TC-ENR-04** | Retrieve student enrollments | Student `1` has >= 1 enrollment; valid JWT for Student `1` | Send `GET /api/enrollments/student/1` with Student `1` JWT | Returns `200 OK` with array of enrollments belonging to Student `1` | `NOT RUN` | `NOT RUN` |
| **TC-ENR-05** | Prevent access to another student's enrollments | Student `1` JWT active; Student `2` has enrollments | Send `GET /api/enrollments/student/2` with Student `1` JWT | Returns `403 Forbidden`; Student `2`'s records are not exposed | `NOT RUN` | `NOT RUN` |
| **TC-ENR-06** | Handle Course Service communication failure | Valid `STUDENT` JWT; Course Service down or mocked to throw `ResourceAccessException` | Send `POST /api/enrollments` with `{"courseId": 101}` | Returns `503 Service Unavailable` with clear error JSON; no partial enrollment persisted | `NOT RUN` | `NOT RUN` |
| **TC-ENR-07** | Prevent `ADMIN` from calling student enrollment endpoint | Valid `ADMIN` JWT active | Send `POST /api/enrollments` with `ADMIN` JWT | Returns `403 Forbidden` | `NOT RUN` | `NOT RUN` |

---

## 5. Frontend UI & Integration Test Cases (`TC-FE-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-FE-01** | Required field validation across forms | Frontend running (`5173`) | Submit empty Registration, Login, and Admin Add Course forms | Form submission is blocked client-side; inline required-field messages appear; no API call sent | `NOT RUN` | `NOT RUN` |
| **TC-FE-02** | Invalid email format validation | Frontend on `/login` or `/register` | Enter `"not-an-email"` into email field and submit | Inline email validation error displayed; API request prevented | `NOT RUN` | `NOT RUN` |
| **TC-FE-03** | Login error feedback | Frontend + Auth Service running | Submit valid email with wrong password on `/login` | API `401` handled gracefully; `AlertBanner` displays `"Invalid email or password."` | `NOT RUN` | `NOT RUN` |
| **TC-FE-04** | Registration success & duplicate feedback | Frontend + Auth Service running | Submit new student on `/register`, then repeat with same email | First attempt shows success feedback and redirects; second shows `409` duplicate-email error banner | `NOT RUN` | `NOT RUN` |
| **TC-FE-05** | Course search & category filtering | Frontend + Course Service running with multiple categories | Enter keyword in search input and select category on `/courses` | Course grid updates to matching courses; non-matching query renders `EmptyState` | `NOT RUN` | `NOT RUN` |
| **TC-FE-06** | Enrollment success & duplicate failure UI | Logged-in `STUDENT` on `/courses/:id` | Click "Enroll Now", confirm modal; then attempt enrollment in same course again | First attempt shows success banner and links to `/my-enrollments`; second attempt shows duplicate-enrollment error or disabled "Already Enrolled" state | `NOT RUN` | `NOT RUN` |
| **TC-FE-07** | Admin route protection | Logged in as `STUDENT` (or unauthenticated) | Navigate directly to `/admin/dashboard`, `/admin/courses`, or `/admin/courses/new` | `ProtectedRoute` blocks access and redirects to `/student/dashboard` or `/admin/login` | `NOT RUN` | `NOT RUN` |
| **TC-FE-08** | Student route protection | Unauthenticated user or logged in as `ADMIN` | Navigate directly to `/student/dashboard` or `/my-enrollments` | `ProtectedRoute` blocks access and redirects appropriately (`/login` or `/admin/dashboard`) | `NOT RUN` | `NOT RUN` |
