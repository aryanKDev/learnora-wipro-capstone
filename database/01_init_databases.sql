-- ============================================================
-- Learnora MySQL Schema Initialization Script
-- Execution Order: Step 1 of 5 (run before 02_seed_sample_courses.sql)
-- Target Server: MySQL 8.4+ (local 127.0.0.1:3306) & TiDB Cloud Starter (TLS port 4000)
-- Note: Cross-service foreign keys are intentionally omitted to preserve
--       independent microservice database ownership.
-- ============================================================

-- 1. Auth Service Database
CREATE DATABASE IF NOT EXISTS learnora_auth_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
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
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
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
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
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
