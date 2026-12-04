# 02 — Requirements Specification & Frontend Information Architecture

> **Status:** Historical Phase 1 requirements baseline. The requirements are implemented in the application; production service URLs and verification status (including 31 completed manual production smoke checks; no automated production E2E suite executed) are maintained in [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md). Live app: [Learnora](https://learnora-wipro-capstone.vercel.app).
> **Cross-References:** [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md), [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md), [09_WIPRO_COMPLIANCE_MATRIX.md](09_WIPRO_COMPLIANCE_MATRIX.md)

---

## 1. User Roles & Personas

| Role | Identifier | Access & Capabilities | Provisioning Method |
| :--- | :--- | :--- | :--- |
| **Guest (Unauthenticated)** | `PUBLIC` | View landing/catalog, search/filter courses, view course details, register as Student, log in | N/A |
| **Student** | `STUDENT` | All public catalog browsing + enroll in courses, view own enrollments, view own profile/dashboard, log out | Self-service registration via `/register` (`POST /api/auth/register`) |
| **Administrator** | `ADMIN` | Admin login, view all courses, add new courses, edit existing courses, delete courses, manage course information | Controlled local bootstrap / seed configuration (never public registration) |

---

## 2. Functional Requirements

Requirements are tagged by origin:
- **`[WIPRO-MANDATORY]`**: Explicitly required by the Wipro *SkillConnect* case study.
- **`[WIPRO-OPTIONAL]`**: Marked optional in the Wipro guideline and adopted for Learnora.
- **`[LEARNORA-DESIGN]`**: Additional Learnora design refinement for usability, security, or completeness.

### 2.1 Student / User Functional Requirements

| ID | Requirement | Classification | Related Service / Layer |
| :--- | :--- | :--- | :--- |
| **FR-STU-01** | **Student Registration:** A new user can register with Full Name, Email, and Password. The system validates inputs, prevents duplicate emails, hashes the password with BCrypt, and assigns role `STUDENT` exclusively. | `[WIPRO-MANDATORY]` | Auth Service, Frontend |
| **FR-STU-02** | **User Login:** Registered students can authenticate using email and password and receive a signed JWT along with identity metadata (`id`, `fullName`, `email`, `role`). | `[WIPRO-MANDATORY]` | Auth Service, Frontend |
| **FR-STU-03** | **View All Available Courses:** Users can view the full list of published courses with key summary details (title, category, duration, trainer, fee). | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-STU-04** | **Search Courses by Name:** Users can search courses by partial or case-insensitive title match. | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-STU-05** | **Search / Filter Courses by Category:** Users can filter or search courses by category (e.g., Cloud, Backend, Frontend, Data Science). | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-STU-06** | **View Complete Course Details:** Selecting a course displays its complete description, category, duration, trainer, fee, and enrollment status/action. | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-STU-07** | **Enroll in a Course:** Authenticated students can enroll in a valid course. Enrollment Service verifies course existence via Course Service before persisting. | `[WIPRO-MANDATORY]` | Enrollment Service, Course Service, Frontend |
| **FR-STU-08** | **View My Enrollments:** Authenticated students can view a list of their own enrolled courses, enrollment date, and enrollment status. | `[WIPRO-MANDATORY]` | Enrollment Service, Frontend |
| **FR-STU-09** | **Prevent Duplicate Enrollment:** If a student attempts to enroll in a course they are already enrolled in, the system rejects the request with `409 Conflict` and displays a clear message. | `[WIPRO-MANDATORY]` | Enrollment Service (API + DB unique constraint) |
| **FR-STU-10** | **View Authenticated Identity / Profile Summary:** Authenticated users can inspect their basic account details (`id`, `fullName`, `email`, `role`) via `GET /api/auth/me` and a lightweight profile section. | `[LEARNORA-DESIGN]` | Auth Service, Frontend |

### 2.2 Administrator Functional Requirements

| ID | Requirement | Classification | Related Service / Layer |
| :--- | :--- | :--- | :--- |
| **FR-ADM-01** | **Admin Login:** Administrators authenticate via the login endpoint using an `ADMIN`-role account provisioned by controlled setup. | `[WIPRO-MANDATORY]` | Auth Service, Frontend |
| **FR-ADM-02** | **Add New Course:** Authenticated `ADMIN` users can create a course with title, category, description, duration, trainer, and fee. | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-ADM-03** | **Update Existing Course:** Authenticated `ADMIN` users can edit all mutable metadata fields of an existing course. | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-ADM-04** | **Delete Course:** Authenticated `ADMIN` users can delete an existing course by ID (with UI confirmation before submission). | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-ADM-05** | **View All Courses (Admin Table):** Authenticated `ADMIN` users can view all courses in a structured management table with edit/delete actions. | `[WIPRO-MANDATORY]` | Course Service, Frontend |
| **FR-ADM-06** | **Manage Course Information:** Validation rules ensure course fields (non-empty title/category/description/duration/trainer, non-negative numeric fee) are consistently enforced on frontend and backend. | `[WIPRO-MANDATORY]` | Course Service, Frontend |

### 2.3 Security & Access Control Requirements

| ID | Requirement | Classification |
| :--- | :--- | :--- |
| **FR-SEC-01** | Public registration must **only** create `STUDENT` accounts; `RegisterRequest` omits `role` and any client-supplied `role` field is ignored so `STUDENT` is always assigned server-side. | `[WIPRO-MANDATORY]` |
| **FR-SEC-02** | Passwords must be hashed with BCrypt; plaintext passwords must never be persisted or returned in API responses. | `[WIPRO-MANDATORY]` |
| **FR-SEC-03** | Course write operations (`POST`, `PUT`, `DELETE` on `/api/courses`) must strictly require `ADMIN` role (`401` if unauthenticated, `403` if `STUDENT`). | `[WIPRO-MANDATORY]` |
| **FR-SEC-04** | Enrollment operations (`POST /api/enrollments`, `GET /api/enrollments/student/{studentId}`) must require `STUDENT` role (`401` if unauthenticated, `403` if `ADMIN` or wrong student). | `[WIPRO-MANDATORY]` / `[LEARNORA-DESIGN]` |
| **FR-SEC-05** | A student must not be able to query or create enrollments for another `studentId` (`403 Forbidden`). | `[LEARNORA-DESIGN]` |

---

## 3. Non-Functional Requirements

| ID | Category | Requirement |
| :--- | :--- | :--- |
| **NFR-01** | **Modularity** | Backend must consist of at least two independent Spring Boot microservices (three implemented: Auth, Course, Enrollment), each with its own Maven project, port, and MySQL database. |
| **NFR-02** | **Data Isolation** | No microservice may access another service's database schema or tables directly. Cross-service verification uses REST calls only. |
| **NFR-03** | **Validation & Error Clarity** | All REST endpoints must validate DTO inputs using Jakarta Bean Validation and return a uniform JSON error structure (`timestamp`, `status`, `error`, `message`, `path`, and `fieldErrors` when non-empty). |
| **NFR-04** | **Usability & Responsiveness** | Frontend must render cleanly across desktop (`>= 1024px`), tablet (`768px–1023px`), and mobile (`< 768px`) viewports using responsive CSS/Tailwind grids and accessible form controls. |
| **NFR-05** | **Configurability** | Secrets (`JWT_SECRET`), DB credentials, service ports, and CORS origins must be externalized via environment variables / `application.yml` placeholders and never committed as real secrets. |
| **NFR-06** | **Maintainability** | Code must follow layered architecture (`Controller -> Service -> Repository -> Entity/DTO`) on the backend and modular components/services/hooks on the frontend. |
| **NFR-07** | **Demonstrated React Concepts** | Frontend implementation must explicitly demonstrate Components, Props, State (`useState`/`useEffect`/Context), Controlled Forms, React Router, and Axios API calls. |

---

## 4. Frontend Information Architecture (Implemented)

### 4.1 Route Map & Access Control

The actual React Router configuration in `frontend/learnora-frontend/src/App.jsx` implements the following routes:

| Route | Page / View | Access Level | Role Redirect Behavior |
| :--- | :--- | :--- | :--- |
| `/` | Course Catalog / Home (`HomePage`) | Public | Accessible to all; displays hero, search/category filters, and course catalog |
| `/courses` | Course Listing (`HomePage`) | Public | Alias route rendering the same `HomePage` catalog |
| `/courses/:id` | Course Details (`CourseDetailPage`) | Public | Shows full details; prompts sign-in if unauthenticated, shows enrollment modal for `STUDENT`, or links to edit for `ADMIN` |
| `/login` | Student / Admin Login (`LoginPage`) | Public (Guest-only redirect) | Authenticates both `STUDENT` and `ADMIN`; redirects authenticated `STUDENT` to `/dashboard` (or prior route) and `ADMIN` to `/admin` |
| `/register` | Student Registration (`RegisterPage`) | Public (Guest-only redirect) | Creates `STUDENT` account via `POST /api/auth/register` and redirects to `/login` with success state |
| `/dashboard` | Student Dashboard (`StudentDashboardPage`) | Protected (`STUDENT`) | Unauthenticated -> `/login`; `ADMIN` -> `/admin` |
| `/my-enrollments` | My Enrollments (`MyEnrollmentsPage`) | Protected (`STUDENT`) | Unauthenticated -> `/login`; `ADMIN` -> `/admin` |
| `/admin` | Admin Dashboard (`AdminDashboardPage`) | Protected (`ADMIN`) | Unauthenticated -> `/login`; `STUDENT` -> `/dashboard` |
| `/admin/courses` | Admin Course Management (`AdminCoursesPage`) | Protected (`ADMIN`) | Lists all courses with search filter and View / Edit / Delete actions |
| `/admin/courses/new` | Add Course Form (`AdminCourseFormPage`) | Protected (`ADMIN`) | Creates new course via `POST /api/courses` |
| `/admin/courses/:id/edit` | Edit Course Form (`AdminCourseFormPage`) | Protected (`ADMIN`) | Loads course by ID and updates via `PUT /api/courses/{id}` |
| `*` | Not Found (`NotFoundPage`) | Public | Fallback 404 page with navigation back to `/` and `/courses` |

> **Note:** Earlier Phase 1 blueprint placeholders (`/admin/login`, `/student/dashboard`, `/admin/dashboard`, `/profile`) were simplified during implementation: `/login` handles both roles, dashboards live at `/dashboard` and `/admin`, and user identity is shown in the navbar badge and dashboards.

### 4.2 Navigation Structure

1. **Top Navigation Bar (`Navbar`)**:
   - **Brand Logo & Title:** `BrandMark` (`Learnora`) linking to `/`.
   - **Guest Links:** `Catalog` (`/`), `Login` (`/login`), `Register` (`/register`), plus `Get started` CTA (`/register`).
   - **Authenticated Student Links:** `Catalog`, `Dashboard` (`/dashboard`), `My Enrollments` (`/my-enrollments`), user badge (`fullName` + `STUDENT`), and `Logout`.
   - **Authenticated Admin Links:** `Catalog`, `Admin` (`/admin`), `Manage Courses` (`/admin/courses`), user badge (`fullName` + `ADMIN`), and `Logout`.
   - **Accessibility & Mobile:** Skip-to-main-content link in `App.jsx`, `MotionControl` menu in navbar and footer, and collapsible mobile navigation drawer for `< 768px` screens.

### 4.3 Reusable Frontend Components & Responsibilities

| Component | Key Props | Responsibilities |
| :--- | :--- | :--- |
| `ProtectedRoute` | `allowedRoles`, `children` | Checks `AuthContext` (`isLoading`, `isAuthenticated`, `role`), renders skeleton while hydrating, redirects unauthorized users |
| `Navbar` | — (uses `useAuth`, `useLocation`) | Renders role-aware navigation links, user badge, motion controls, and mobile drawer |
| `Footer` | — | Renders brand summary, platform links, and accessibility motion controls |
| `CourseCard` | `course`, `index` | Displays course category emblem, title, truncated description, trainer, duration, formatted fee, and link to `/courses/:id` |
| `SearchFilterBar` | `searchQuery`, `onSearchChange`, `selectedCategory`, `onCategoryChange`, `categories`, `onReset`, `isSearching` | Controlled search input (title) and category filter pills |
| `CourseForm` | `initialValues`, `onSubmit`, `isSubmitting`, `apiError`, `serverFieldErrors`, `mode` | Reusable validated form for Add Course and Edit Course pages |
| `Modal` | `isOpen`, `onClose`, `title`, `description`, `children` | Accessible confirmation dialog for Enrollment confirmation and Admin Delete Course action |
| `AlertBanner` | `type` (`success`/`error`/`warning`/`info`), `message`, `onDismiss`, `className` | Consistent inline feedback banner for API success, warnings, and errors |
| `CatalogStates` (`CourseGridSkeleton`, `CatalogEmptyState`, `CatalogErrorState`) | `count` / `hasFilters`, `onReset` / `error`, `onRetry` | Loading skeletons, empty search/catalog states, and retryable API error cards |
| `SpringButton` | `variant`, `disabled`, `onClick`, `type`, `className`, `children` | Motion-aware primary/outline button respecting global motion preferences |
| `MotionControl` | `tone`, `align`, `variant` | Global selector for `System`, `Full Motion`, `Reduced Motion`, `Motion Off`, and decorative motion toggle |

### 4.4 Forms & Validation Rules

| Form | Fields | Client-Side Validation Rules |
| :--- | :--- | :--- |
| **Registration Form (`RegisterPage`)** | `fullName`, `email`, `password`, `confirmPassword` | `fullName`: required, 2–100 chars; `email`: required, valid email regex; `password`: required, 8–100 chars; `confirmPassword`: must match `password` |
| **Login Form (`LoginPage`)** | `email`, `password` | `email`: required, valid email format; `password`: required, non-empty |
| **Course Form (`CourseForm`)** | `title`, `category`, `description`, `duration`, `trainer`, `fee` | `title`: required, 3–150 chars; `category`: required, 2–80 chars; `description`: required, 10–2000 chars; `duration`: required, 2–50 chars; `trainer`: required, 2–100 chars; `fee`: required, numeric `>= 0` |

### 4.5 UX States & Visual Design System (Written Specification)

- **Visual Direction:** Clean, contemporary EdTech aesthetic inspired by modern learning platforms—high readability, generous whitespace, structured cards, and restrained color contrast.
- **Color Palette (Planned):**
  - Primary Accent: Deep Indigo / Slate Blue (trust, learning focus) for primary CTAs and active navigation states.
  - Secondary Accent: Teal / Emerald for success badges (`ENROLLED`, confirmation banners).
  - Neutrals: Soft off-white page canvas, crisp white cards with subtle 1px borders, dark slate typography (`#0F172A`-range contrast).
  - Semantic Alerts: Amber for warnings, Crimson for validation/API errors and delete confirmations.
- **Required UI States on Every Data-Driven View:**
  1. **Loading State:** Disabled submit buttons with spinner text (`"Enrolling..."`, `"Saving..."`) and skeleton/spinner placeholders while fetching lists/details.
  2. **Empty State:** Clear messaging when no courses match search/category filters (`"No courses match your search"`) or when a student has no enrollments (`"You have not enrolled in any courses yet"` + CTA to `/courses`).
  3. **Error State:** Human-readable `AlertBanner` parsing backend `message` / `fieldErrors` (e.g., `409 Conflict` duplicate enrollment, `401` invalid credentials, `503` service unavailable).
  4. **Success Feedback:** Immediate confirmation banner or toast upon registration, login, course creation/update/deletion, and enrollment completion.

---

## 5. Complete User & System Flows

### 5.1 Student End-to-End Flow
`Register (/register) -> Login (/login) -> Browse Courses (/ or /courses) -> Search/Filter by Name & Category -> View Course Details (/courses/:id) -> Confirm & Enroll -> View My Enrollments (/my-enrollments)`

### 5.2 Admin End-to-End Flow
`Login (/login) -> Admin Dashboard (/admin) -> Manage Courses (/admin/courses) -> Add Course (/admin/courses/new) -> Update Course (/admin/courses/:id/edit) -> Delete Course (Confirm Modal)`

### 5.3 Authentication Flow (Sequence)

```mermaid
sequenceDiagram
    actor User
    participant React as React Frontend (5173)
    participant Auth as Auth Service (8080)
    participant AuthDB as MySQL: learnora_auth_db

    User->>React: Submit email & password on Login Page
    React->>React: Validate required & email format
    React->>Auth: POST /api/auth/login {email, password}
    Auth->>AuthDB: SELECT user by email
    AuthDB-->>Auth: User record (with password_hash, role)
    Auth->>Auth: BCryptPasswordEncoder.matches(raw, hash)
    alt Invalid email or password
        Auth-->>React: 401 Unauthorized (Standard Error JSON)
        React-->>User: Display error banner
    else Valid credentials
        Auth->>Auth: Generate HS256 JWT (userId, email, fullName, role, exp)
        Auth-->>React: 200 OK {token, tokenType, expiresInMs, user}
        React->>Auth: GET /api/auth/me (Bearer JWT)
        Auth-->>React: 200 OK {id, fullName, email, role, createdAt}
        React->>React: Store JWT in sessionStorage & user state in AuthContext
        React-->>User: Redirect to /dashboard (STUDENT) or /admin (ADMIN)
    end
```

### 5.4 Student Enrollment Flow (Sequence)

```mermaid
sequenceDiagram
    actor Student
    participant React as React Frontend (5173)
    participant Enroll as Enrollment Service (8082)
    participant Course as Course Service (8081)
    participant EnrollDB as MySQL: learnora_enrollment_db

    Student->>React: Click "Enroll Now" & confirm on Course Details
    React->>Enroll: POST /api/enrollments {courseId} + Authorization: Bearer <JWT>
    Enroll->>Enroll: Validate JWT & verify role == STUDENT
    alt Missing/invalid JWT or role != STUDENT
        Enroll-->>React: 401 Unauthorized / 403 Forbidden
        React-->>Student: Prompt login or show access error
    else Authenticated STUDENT (extract studentId from JWT)
        Enroll->>Course: GET /api/courses/{courseId} (RestClient)
        alt Course Service unreachable/timeout
            Course--xEnroll: Connection/Timeout Error
            Enroll-->>React: 503 Service Unavailable
            React-->>Student: Show temporary service error
        else Course does not exist (404)
            Course-->>Enroll: 404 Not Found
            Enroll-->>React: 404 Not Found ("Course not found with id: {courseId}")
            React-->>Student: Display course not found message
        else Course exists (200 OK)
            Course-->>Enroll: Course DTO
            Enroll->>EnrollDB: Check existsByStudentIdAndCourseId(studentId, courseId)
            alt Already enrolled
                EnrollDB-->>Enroll: true
                Enroll-->>React: 409 Conflict ("Student is already enrolled in this course.")
                React-->>Student: Show duplicate enrollment alert
            else Not enrolled
                EnrollDB-->>Enroll: false
                Enroll->>EnrollDB: INSERT INTO enrollments (student_id, course_id, status)
                EnrollDB-->>Enroll: Saved Enrollment record
                Enroll-->>React: 201 Created {id, studentId, courseId, courseTitle, enrollmentDate, status}
                React-->>Student: Show success banner & link to My Enrollments
            end
        end
    end
```

### 5.5 Admin Course Management Flow (Sequence)

```mermaid
sequenceDiagram
    actor Admin
    participant React as React Frontend (5173)
    participant Course as Course Service (8081)
    participant CourseDB as MySQL: learnora_course_db

    Admin->>React: Submit Add / Edit / Delete Course action
    React->>Course: POST/PUT/DELETE /api/courses... + Authorization: Bearer <JWT>
    Course->>Course: Validate JWT & verify role == ADMIN
    alt Token invalid or role != ADMIN
        Course-->>React: 401 Unauthorized / 403 Forbidden
        React-->>Admin: Show authorization error
    else Authorized ADMIN
        Course->>Course: Validate request payload (Jakarta Validation)
        Course->>CourseDB: Execute INSERT / UPDATE / DELETE on courses
        CourseDB-->>Course: Persisted / Deleted result
        Course-->>React: 201 Created / 200 OK
        React-->>Admin: Update catalog table & show success feedback
    end
```

