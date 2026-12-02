-- ============================================================
-- Learnora Optional Sample Course Catalog Seed Script
-- Safe / Idempotent: inserts sample courses ONLY when
-- learnora_course_db.courses is currently empty.
-- Never drops, truncates, or overwrites existing records.
-- ============================================================

USE learnora_course_db;

INSERT INTO courses (title, category, description, duration, trainer, fee)
SELECT seed.title, seed.category, seed.description, seed.duration, seed.trainer, seed.fee
FROM (
  SELECT
    'Spring Boot Microservices Mastery' AS title,
    'Backend' AS category,
    'Design and build independent Spring Boot microservices with Spring Data JPA, REST APIs, validation, and MySQL persistence.' AS description,
    '8 Weeks' AS duration,
    'Rahul Verma' AS trainer,
    4999.00 AS fee
  UNION ALL
  SELECT
    'React & Modern Frontend Engineering',
    'Frontend',
    'Build responsive single-page web applications with React components, hooks, React Router, Axios, and Tailwind CSS.',
    '6 Weeks',
    'Priya Nair',
    3999.00
  UNION ALL
  SELECT
    'MySQL Database Design & Optimization',
    'Database',
    'Master relational schema modeling, indexing strategies, constraints, transactions, and query performance tuning in MySQL.',
    '5 Weeks',
    'Karthik Rao',
    2999.00
  UNION ALL
  SELECT
    'Cloud-Ready Java & REST Security',
    'Cloud & Security',
    'Implement stateless authentication, BCrypt password hashing, JWT validation, and role-based access control with Spring Security.',
    '6 Weeks',
    'Meera Iyer',
    4499.00
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM courses LIMIT 1);
