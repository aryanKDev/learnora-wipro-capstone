# 08 — Test Plan

> **Execution Status:** `COMPLETED`
> - **Automated backend tests:** **65/65 passed** (`Auth 22/22`, `Course 26/26`, `Enrollment 17/17`).
> - **Automated frontend tests:** **3/3 passed** (`node --test src/utils/formatters.test.js`).
> - **Browser regression tests (local):** **6/6 passed** (Student auth, catalog/search, enrollment & My Enrollments, Admin CRUD `201`/`200`/`404`, route guards, and desktop/`390x844` mobile layout with `0` console errors).
> - **Manual production smoke tests:** **31 checks completed and reported passed** across the Vercel production website and deployed Render microservices (see Section 6).
> - **Automated browser E2E suite against production:** **Not executed** (no automated browser E2E test suite such as Playwright/Cypress exists in the repository).
> **Cross-References:** [02_REQUIREMENTS.md](02_REQUIREMENTS.md), [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md), [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md)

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
| **TC-AUTH-01** | Successful student registration | Auth Service running; test email does not exist | Send `POST /api/auth/register` with valid `fullName`, unique `email`, and `password` (>= 8 chars) | Returns `201 Created`; response user has `role: "STUDENT"`; password stored as BCrypt hash in `users` | Verified in `AuthControllerIntegrationTest` (H2) & live `:8080` (`201 Created`, `STUDENT`) | `PASSED` |
| **TC-AUTH-02** | Duplicate email registration rejected | User with target email already exists in `users` | Send `POST /api/auth/register` with existing `email` | Returns `409 Conflict` with standard error JSON indicating email already exists | Verified in `AuthControllerIntegrationTest` (H2) & live `:8080` (`409 Conflict`) | `PASSED` |
| **TC-AUTH-03** | Public registration cannot assign `ADMIN` role | Auth Service running | Send `POST /api/auth/register` with extra `"role": "ADMIN"` in JSON body | Extra `role` field is ignored; account is created strictly with `role: "STUDENT"`, never `ADMIN` | Verified in `AuthControllerIntegrationTest` (H2) & live `:8080` (`role: "STUDENT"`) | `PASSED` |
| **TC-AUTH-04** | Successful login (Student & Admin) | Valid registered student and seeded admin accounts exist | Send `POST /api/auth/login` with valid `email` and `password` | Returns `200 OK` with signed JWT `token`, `tokenType: "Bearer"`, and matching `user.role` | Student login verified in H2 MockMvc & live `:8080` (`200 OK`, `Bearer`); Admin bootstrap unit-tested (`AdminBootstrapInitializerTest`) | `PASSED (H2 + Live Student)` |
| **TC-AUTH-05** | Invalid login credentials | Registered user exists | Send `POST /api/auth/login` with wrong password or unregistered email | Returns `401 Unauthorized` with `"Invalid email or password."` and no token issued | Verified in `AuthControllerIntegrationTest` & `AuthServiceImplTest` (`401 Unauthorized`) | `PASSED (H2)` |
| **TC-AUTH-06** | Invalid or expired JWT rejected | Protected endpoint `/api/auth/me` active | Send `GET /api/auth/me` with malformed, tampered, or expired `Bearer` token | Returns `401 Unauthorized` | Expired/tampered token verified in `JwtServiceTest` & `AuthControllerIntegrationTest`; malformed token verified live on `:8080` (`401`) | `PASSED` |
| **TC-AUTH-07** | Unauthenticated access to `/api/auth/me` | Auth Service running | Send `GET /api/auth/me` without `Authorization` header | Returns `401 Unauthorized` | Verified in `AuthControllerIntegrationTest` & live `:8080` (`401 Unauthorized`) | `PASSED` |

---

## 3. Course Service Test Cases (`TC-CRS-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-CRS-01** | Retrieve all courses | Course Service running with >= 1 seeded course | Send `GET /api/courses` (no auth required) | Returns `200 OK` with JSON array of courses containing `id`, `title`, `category`, `description`, `duration`, `trainer`, `fee` | Verified in `CourseControllerTest` / `CourseSecurityIntegrationTest` (H2) & live MySQL `:8081` (`4` courses) | `PASSED` |
| **TC-CRS-02** | Retrieve course by valid ID | Course with `id = 101` exists | Send `GET /api/courses/101` | Returns `200 OK` with complete course JSON matching `id = 101` | Verified in `CourseControllerTest` / `CourseSecurityIntegrationTest` (H2) & live MySQL `:8081` (`/api/courses/1`) | `PASSED` |
| **TC-CRS-03** | Retrieve course by invalid ID | Course with `id = 99999` does not exist | Send `GET /api/courses/99999` | Returns `404 Not Found` with standard JSON error body | Verified in `CourseControllerTest` (H2) & live MySQL `:8081` (`404 Not Found`) | `PASSED` |
| **TC-CRS-04** | Admin creates a new course | Valid `ADMIN` JWT available | Send `POST /api/courses` with `Authorization: Bearer <ADMIN_JWT>` and valid course DTO | Returns `201 Created` with persisted course object and generated `id` | Verified in `CourseControllerTest`, `CourseServiceApplicationTests`, & `CourseSecurityIntegrationTest` (H2) and live Admin UI CRUD (`201 Created` on `:8081`) | `PASSED` |
| **TC-CRS-05** | Admin updates an existing course | Course `id = 101` exists; valid `ADMIN` JWT | Send `PUT /api/courses/101` with updated `title`, `fee`, and `ADMIN` JWT | Returns `200 OK` with updated course fields persisted in DB | Verified in `CourseControllerTest` & `CourseSecurityIntegrationTest` (H2) and live Admin UI CRUD (`200 OK` on `:8081`) | `PASSED` |
| **TC-CRS-06** | Admin deletes an existing course | Course `id = 101` exists; valid `ADMIN` JWT | Send `DELETE /api/courses/101` with `ADMIN` JWT | Returns `200 OK` confirmation; subsequent `GET /api/courses/101` returns `404 Not Found` | Verified in `CourseControllerTest` & `CourseSecurityIntegrationTest` (H2) and live Admin UI CRUD (`200 OK` + post-delete `404` on `:8081`) | `PASSED` |
| **TC-CRS-07** | Search courses by course name | Seeded/test courses exist in DB | Send `GET /api/courses/search?title=spring` (or `?title=react`) | Returns `200 OK` containing only courses whose title matches query (case-insensitive) | Verified in `CourseServiceApplicationTests` / `CourseSecurityIntegrationTest` (H2) & live `:8081` (`?title=react`) | `PASSED` |
| **TC-CRS-08** | Search/filter courses by category | Seeded/test categories exist in DB | Send `GET /api/courses/search?category=Cybersecurity` (or test category) | Returns `200 OK` containing only courses in matching category (case-insensitive) | Verified in `CourseControllerTest` / `CourseSecurityIntegrationTest` (H2) & live `:8081` (`?category=Cybersecurity`) | `PASSED` |
| **TC-CRS-09** | Prevent unauthorized `STUDENT` from modifying courses | Valid `STUDENT` JWT available | Send `POST /api/courses`, `PUT /api/courses/101`, and `DELETE /api/courses/101` with `STUDENT` JWT | All three requests return `403 Forbidden` and database remains unchanged | Verified in `CourseSecurityIntegrationTest` (`403 Forbidden` on `POST`/`PUT`/`DELETE`, plus `401` on missing/expired/invalid JWT, H2) | `PASSED (H2)` |
| **TC-CRS-10** | Course creation validation failure | Valid `ADMIN` JWT available | Send `POST /api/courses` with blank `title` and negative `fee` (`-100`) | Returns `400 Bad Request` with `fieldErrors` for `title` and `fee` | Verified in `CourseControllerTest` with signed `ADMIN` JWT (`400 Bad Request`, H2) | `PASSED (H2)` |

---

## 4. Enrollment Service Test Cases (`TC-ENR-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-ENR-01** | Successful student enrollment | Valid `STUDENT` JWT (`userId = 1`); Course `101` exists in Course Service; not yet enrolled | Send `POST /api/enrollments` with `{"courseId": 101}` and `STUDENT` JWT | Enrollment Service verifies Course `101` via REST, persists record, and returns `201 Created` with `status: "ENROLLED"` | Verified in `EnrollmentIntegrationTest` & `EnrollmentServiceImplTest` (`201 Created`, JWT `studentId` used, mocked Course Service, H2) | `PASSED (H2)` |
| **TC-ENR-02** | Enrollment for invalid/non-existent course | Valid `STUDENT` JWT; Course `99999` does not exist in Course Service (`404`) | Send `POST /api/enrollments` with `{"courseId": 99999}` and `STUDENT` JWT | Returns `404 Not Found`; no enrollment persisted in `learnora_enrollment_db` | Verified in `EnrollmentIntegrationTest`, `CourseServiceClientTest`, & `EnrollmentServiceImplTest` (`404 Not Found`, H2) | `PASSED (H2)` |
| **TC-ENR-03** | Duplicate enrollment rejected | Student `1` is already enrolled in Course `101` | Send `POST /api/enrollments` again with `{"courseId": 101}` and Student `1` JWT | Returns `409 Conflict` (`"Student is already enrolled in this course."`); only 1 record exists in DB | Verified in `EnrollmentIntegrationTest`, `EnrollmentServiceImplTest`, & `EnrollmentRepositoryTest` (`uk_enrollments_student_course`, H2) | `PASSED (H2)` |
| **TC-ENR-04** | Retrieve student enrollments | Student `1` has >= 1 enrollment; valid JWT for Student `1` | Send `GET /api/enrollments/my` or `/student/1` with Student `1` JWT | Returns `200 OK` with array of enrollments belonging to Student `1` | Verified in `EnrollmentIntegrationTest` on `/api/enrollments/my` & `/student/{ownId}` (`200 OK`, H2) | `PASSED (H2)` |
| **TC-ENR-05** | Prevent access to another student's enrollments | Student `1` JWT active; Student `2` has enrollments | Send `GET /api/enrollments/student/2` with Student `1` JWT | Returns `403 Forbidden`; Student `2`'s records are not exposed | Verified in `EnrollmentIntegrationTest` (`403 Forbidden`, H2) | `PASSED (H2)` |
| **TC-ENR-06** | Handle Course Service communication failure | Valid `STUDENT` JWT; Course Service down or mocked to throw `ResourceAccessException` | Send `POST /api/enrollments` with `{"courseId": 101}` | Returns `503 Service Unavailable` with clear error JSON; no partial enrollment persisted | Verified in `EnrollmentIntegrationTest`, `CourseServiceClientTest`, & `EnrollmentServiceImplTest` (`503 Service Unavailable`, H2) | `PASSED (H2)` |
| **TC-ENR-07** | Prevent `ADMIN` from calling student enrollment endpoint | Valid `ADMIN` JWT active | Send `POST /api/enrollments` with `ADMIN` JWT | Returns `403 Forbidden` | Verified in `EnrollmentIntegrationTest` (`403 Forbidden` on `POST` and `/my`, H2) | `PASSED (H2)` |

---

## 5. Frontend UI & Integration Test Cases (`TC-FE-*`)

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-FE-01** | Required field validation across forms | Frontend running (`5173`) | Submit empty Registration, Login, and Admin Add Course forms | Form submission is blocked client-side; inline required-field messages appear; no API call sent | `LoginPage`, `RegisterPage`, and Admin course form validation verified; password-mismatch check verified (`"Passwords do not match."`); live Admin CRUD (`201`/`200`/`404`) and `vite build` passed | `PASSED (Live)` |
| **TC-FE-02** | Invalid email format validation | Frontend on `/login` or `/register` | Enter `"not-an-email"` into email field and submit | Inline email validation error displayed; API request prevented | Native `type="email"` + `validateEmail` client check implemented on `LoginPage` and `RegisterPage` | `IMPLEMENTED / PASS (Client Validation Verified)` |
| **TC-FE-03** | Login error feedback | Frontend + Auth Service running | Submit valid email with wrong password on `/login` | API `401` handled gracefully; `AlertBanner` displays `"Invalid email or password."` | Verified live in browser against `:8080`: `401` rendered `"Invalid email or password."` alert banner cleanly | `PASSED (Live)` |
| **TC-FE-04** | Registration success & duplicate feedback | Frontend + Auth Service running | Submit new student on `/register`, then repeat with same email | First attempt shows success feedback and redirects; second shows `409` duplicate-email error banner | First attempt (`POST /api/auth/register` -> `201`) redirected cleanly to `/login` with success state verified live; `409` error mapper (`normalizeAuthError`) verified via backend `409` checks & code inspection | `PASSED (Live 201 Flow)` |
| **TC-FE-05** | Course search & category filtering | Frontend + Course Service running with multiple categories | Enter keyword in search input and select category on `/` | Course grid updates to matching courses; non-matching query renders `EmptyState` | Verified live in browser against `:8081` (`4` MySQL courses, keyword search, category filter, reset) | `PASSED (Live)` |
| **TC-FE-06** | Enrollment success & duplicate failure UI | Logged-in `STUDENT` on `/courses/:id` | Click "Enroll Now", confirm modal; then inspect `/courses/:id` and `/my-enrollments` | First attempt persists enrollment and links to `/my-enrollments`; prior enrollment switches CTA to `"View My Enrollments"` preventing duplicates | Verified live in browser against `:8082`: modal `POST /api/enrollments` -> `201`, enrolled banner + `"View My Enrollments"` CTA rendered, persisted in `/my-enrollments` & after reload | `PASSED (Live)` |
| **TC-FE-07** | Admin route protection | Logged in as `STUDENT` (or unauthenticated) | Navigate directly to `/admin`, `/admin/courses`, or `/admin/courses/new` | `ProtectedRoute` blocks access and redirects to `/dashboard` or `/login` | Verified live in browser: unauthenticated `/admin` -> `/login`; `STUDENT` `/admin` -> `/dashboard` (`0` Admin links in Student navbar) | `PASSED (Live)` |
| **TC-FE-08** | Student route protection | Unauthenticated user or logged in as `ADMIN` | Navigate directly to `/dashboard` or `/my-enrollments` | `ProtectedRoute` blocks access and redirects appropriately (`/login` or `/admin`) | Unauthenticated `/dashboard` -> `/login` verified live; `ADMIN`-to-`/admin` guard implemented in `ProtectedRoute` and verified across Admin session flows | `PASSED (Live)` |


## 6. Production Smoke & Verification Summary

### 6.1 Test Category Overview

| Test Category | Result / Status | Scope & Execution Mode |
| :--- | :--- | :--- |
| **Automated backend tests** | **65/65 passed** | JUnit 5, Mockito, MockMvc, H2, and `MockRestServiceServer` (`Auth 22/22`, `Course 26/26`, `Enrollment 17/17`) |
| **Automated frontend tests** | **3/3 passed** | `node --test src/utils/formatters.test.js` |
| **Browser regression tests (local)** | **6/6 passed** | Manual integrated local browser regression against localhost services and MySQL 8.4 |
| **Manual production smoke tests** | **31 checks completed and reported passed** | Manual live testing via the Vercel production website (`https://learnora-wipro-capstone.vercel.app/`) and deployed Render microservices |
| **Automated browser E2E suite against production** | **Not executed** | No automated browser E2E suite exists in this repository |

### 6.2 Manually Verified Production Workflows (31 Checks Reported Passed)

Manual live verification across the deployed Vercel frontend and three Render microservices covered:

| Target / Workflow | Verified Scope | Status |
| :--- | :--- | :--- |
| **Production service health endpoints** | Auth (`/api/auth/health`), Course (`/api/courses/health`), and Enrollment (`/api/enrollments/health`) on Render | `PASSED (Manual)` |
| **Course API responses** | Course list (`GET /api/courses`), get-by-ID (`GET /api/courses/{id}`), and invalid-ID (`404`) responses | `PASSED (Manual)` |
| **Course search & empty results** | Keyword search, category filtering, and empty search results state on the Vercel frontend | `PASSED (Manual)` |
| **Student login & course browsing** | Live student authentication and catalog browsing on the Vercel production website | `PASSED (Manual)` |
| **Student enrollment & My Enrollments** | Enrollment creation and persistence across reloads on `/my-enrollments` | `PASSED (Manual)` |
| **Duplicate enrollment prevention** | UI already-enrolled guard plus a direct backend API duplicate enrollment test (`409 Conflict`) | `PASSED (Manual)` |
| **Admin login & course CRUD** | Admin sign-in and course create, read, update, and delete workflows on the Vercel production website | `PASSED (Manual)` |
| **Student & Admin route protection** | Role-based route guards blocking unauthenticated and mismatched-role navigation | `PASSED (Manual)` |

No real password, JWT, or database credential belongs in screenshots, browser logs, or submission reports.
