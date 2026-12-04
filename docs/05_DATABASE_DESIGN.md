# 05 — Database Design & Ownership Model

> **Status:** Implemented database design — local MySQL schemas and SQL scripts are complete; three corresponding schemas are provisioned on TiDB Cloud Starter for the live deployment (see [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md))
> **Cross-References:** [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md), [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md)

---

## 1. Database Ownership Model

Learnora uses a MySQL-compatible relational database partitioned into **three logically isolated schemas**—one per microservice. Local development uses MySQL Server on port `3306`; deployed services use TiDB Cloud Starter over TLS on port `4000`:

1. **`learnora_auth_db`** — Owned exclusively by **User/Auth Service** (`8080`).
2. **`learnora_course_db`** — Owned exclusively by **Course Service** (`8081`).
3. **`learnora_enrollment_db`** — Owned exclusively by **Enrollment Service** (`8082`).

### Deployed TiDB Cloud State

The cloud database has been provisioned with the same three schema names and service-owned tables. Render services connect using separate least-privilege database users, TLS certificate verification, and `JPA_DDL_AUTO=none`; the application does not create or alter cloud tables at startup. The cloud Course Service schema contains the four verified catalog entries. Database passwords, the TiDB root credential, and the JWT secret are never stored in this repository.

### Microservice Data Isolation Rules
- **No Cross-Database Joins or Foreign Keys:** The `enrollments` table in `learnora_enrollment_db` stores `student_id` and `course_id` as **logical reference columns (`BIGINT`)** only. It does **not** declare MySQL `FOREIGN KEY` constraints pointing to `learnora_auth_db.users` or `learnora_course_db.courses`.
- **Application-Level Referential Integrity:**
  - `student_id` integrity is guaranteed by verifying the signed JWT issued by Auth Service.
  - `course_id` integrity is guaranteed before enrollment creation by calling `GET /api/courses/{courseId}` on **Course Service**.
- **Independent Schema Evolution:** Each service manages its own JPA entities and schema initialization without coupling to other services' tables.

---

## 2. Logical Entity-Relationship Diagram

> Dashed lines represent **logical cross-service references** validated via JWT and REST APIs (not physical foreign keys).

```mermaid
erDiagram
    USERS {
        BIGINT id PK "AUTO_INCREMENT"
        VARCHAR(100) full_name "NOT NULL"
        VARCHAR(150) email UK "NOT NULL, UNIQUE"
        VARCHAR(255) password_hash "NOT NULL (BCrypt)"
        VARCHAR(20) role "NOT NULL ('STUDENT' | 'ADMIN')"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }

    COURSES {
        BIGINT id PK "AUTO_INCREMENT"
        VARCHAR(150) title "NOT NULL"
        VARCHAR(80) category "NOT NULL"
        TEXT description "NOT NULL"
        VARCHAR(50) duration "NOT NULL"
        VARCHAR(100) trainer "NOT NULL"
        DECIMAL(10,2) fee "NOT NULL, CHECK (fee >= 0)"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP updated_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
    }

    ENROLLMENTS {
        BIGINT id PK "AUTO_INCREMENT"
        BIGINT student_id "NOT NULL (Logical ref -> users.id)"
        BIGINT course_id "NOT NULL (Logical ref -> courses.id)"
        TIMESTAMP enrollment_date "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        VARCHAR(20) status "NOT NULL, DEFAULT 'ENROLLED'"
    }

    USERS ||..o{ ENROLLMENTS : "logical student_id (via JWT)"
    COURSES ||..o{ ENROLLMENTS : "logical course_id (via REST)"
```

---

## 3. Detailed Table Specifications

### 3.1 `learnora_auth_db.users`

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | Unique internal user identifier |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Display name of student or admin |
| `email` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` (`uk_users_email`) | Login identifier (stored lowercase/trimmed) |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt-hashed password |
| `role` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'STUDENT'`, `CHECK (role IN ('STUDENT', 'ADMIN'))` | Authorization role |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Account creation timestamp |

- **Indexes:**
  - `PRIMARY KEY (id)`
  - `UNIQUE INDEX uk_users_email (email)` — fast login lookup and duplicate-email prevention.

---

### 3.2 `learnora_course_db.courses`

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | Unique course identifier |
| `title` | `VARCHAR(150)` | `NOT NULL` | Course title (e.g., `"Spring Boot Microservices"`) |
| `category` | `VARCHAR(80)` | `NOT NULL` | Subject category (e.g., `"Backend"`, `"Cloud"`) |
| `description` | `TEXT` | `NOT NULL` | Detailed syllabus and learning outcomes |
| `duration` | `VARCHAR(50)` | `NOT NULL` | Human-readable duration (e.g., `"8 Weeks"`) |
| `trainer` | `VARCHAR(100)` | `NOT NULL` | Lead instructor / trainer name |
| `fee` | `DECIMAL(10,2)` | `NOT NULL`, `CHECK (fee >= 0)` | Course fee in configured currency units |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Record creation timestamp |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last update timestamp |

- **Indexes:**
  - `PRIMARY KEY (id)`
  - `INDEX idx_courses_category (category)` — optimizes category filter queries.
  - `INDEX idx_courses_title (title)` — supports title ordering/search queries.

---

### 3.3 `learnora_enrollment_db.enrollments`

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | Unique enrollment identifier |
| `student_id` | `BIGINT` | `NOT NULL` | Logical reference to `learnora_auth_db.users.id` |
| `course_id` | `BIGINT` | `NOT NULL` | Logical reference to `learnora_course_db.courses.id` |
| `enrollment_date` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Timestamp when enrollment was created |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'ENROLLED'`, `CHECK (status IN ('ENROLLED', 'CANCELLED'))` | Enrollment lifecycle status (`ENROLLED` for MVP) |

- **Indexes & Duplicate Prevention:**
  - `PRIMARY KEY (id)`
  - `UNIQUE KEY uk_enrollments_student_course (student_id, course_id)` — **database-level guarantee** against duplicate enrollment in the same course by the same student, complementing the service-layer check (`existsByStudentIdAndCourseId`).
  - `INDEX idx_enrollments_student_id (student_id)` — optimizes `GET /api/enrollments/student/{studentId}`.

---

## 4. Planned SQL Script Structure *(Historical Phase 1 Blueprint)*

> **Implementation Note:** The final SQL scripts are now implemented in [database/](../database/) (`01_init_databases.sql` through `05_create_enrollment_app_user.sql`) and verified against MySQL 8.4. The original Phase 1 DDL blueprint is preserved below for reference:

```sql
-- ============================================================
-- Learnora Planned MySQL Schema Initialization Blueprint
-- ============================================================

-- 1. Auth Service Database
CREATE DATABASE IF NOT EXISTS learnora_auth_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnora_auth_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_users_email UNIQUE (email),
  CONSTRAINT chk_users_role CHECK (role IN ('STUDENT', 'ADMIN'))
);

-- 2. Course Service Database
CREATE DATABASE IF NOT EXISTS learnora_course_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnora_course_db;

CREATE TABLE IF NOT EXISTS courses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  duration VARCHAR(50) NOT NULL,
  trainer VARCHAR(100) NOT NULL,
  fee DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_courses_fee CHECK (fee >= 0),
  INDEX idx_courses_category (category),
  INDEX idx_courses_title (title)
);

-- 3. Enrollment Service Database
CREATE DATABASE IF NOT EXISTS learnora_enrollment_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnora_enrollment_db;

CREATE TABLE IF NOT EXISTS enrollments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  enrollment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'ENROLLED',
  CONSTRAINT uk_enrollments_student_course UNIQUE (student_id, course_id),
  CONSTRAINT chk_enrollments_status CHECK (status IN ('ENROLLED', 'CANCELLED')),
  INDEX idx_enrollments_student_id (student_id)
);
```

### Design Notes on Course Deletion & Enrollment Records
- Because `learnora_enrollment_db` does not hold a physical foreign key to `learnora_course_db`, deleting a course in Course Service will not raise a cross-database FK error.
- In the Enrollment UI (`My Enrollments`), when the frontend enriches enrollment records with course metadata from Course Service (or if a course is subsequently deleted by an admin), the UI should gracefully handle a missing course (`404`) by displaying `"Course no longer available"` alongside the preserved `courseId`, `enrollmentDate`, and `status`.
