-- ============================================================
-- Learnora Sample Course Catalog Seed Script
-- Execution Order: Step 2 of 5 (run after 01_init_databases.sql)
-- Target Server: MySQL 8.4+ (local) & TiDB Cloud Starter (cloud)
--
-- Safe / Idempotent: inserts the 4 verified catalog courses ONLY when
-- learnora_course_db.courses is currently empty.
-- Never drops, truncates, or overwrites existing records.
-- ============================================================

USE learnora_course_db;

INSERT INTO courses (title, category, description, duration, trainer, fee)
SELECT seed.title, seed.category, seed.description, seed.duration, seed.trainer, seed.fee
FROM (
  SELECT
    'Java & Spring Boot Microservices' AS title,
    'Java Development' AS category,
    'Design and build modular REST microservices using Java, Spring Boot, Spring Data JPA, Jakarta Bean Validation, and MySQL persistence.' AS description,
    '8 Weeks' AS duration,
    'Rahul Verma' AS trainer,
    4999.00 AS fee
  UNION ALL
  SELECT
    'Modern React & Full-Stack Web Engineering',
    'Web Development',
    'Build responsive single-page web applications with React components, hooks, React Router, Axios API integration, and Tailwind CSS.',
    '6 Weeks',
    'Priya Nair',
    3999.00
  UNION ALL
  SELECT
    'Applied Data Science & SQL Analytics',
    'Data Science',
    'Learn exploratory data analysis, statistical modeling, Python data workflows, and analytical SQL querying for real-world datasets.',
    '10 Weeks',
    'Karthik Rao',
    5499.00
  UNION ALL
  SELECT
    'Application Security & Network Defense',
    'Cybersecurity',
    'Understand threat modeling, OWASP API security risks, stateless JWT validation, BCrypt hashing, and secure network hardening practices.',
    '6 Weeks',
    'Meera Iyer',
    4499.00
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM courses LIMIT 1);
