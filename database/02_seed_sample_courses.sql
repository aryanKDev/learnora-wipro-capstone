-- ============================================================
-- Learnora Optional Sample Course Catalog Seed Script
-- Run manually against learnora_course_db if sample catalog data is desired.
-- ============================================================

USE learnora_course_db;

INSERT INTO courses (title, category, description, duration, trainer, fee)
VALUES
  (
    'Spring Boot Microservices Mastery',
    'Backend',
    'Design and build independent Spring Boot microservices with Spring Data JPA, REST APIs, validation, and MySQL persistence.',
    '8 Weeks',
    'Rahul Verma',
    4999.00
  ),
  (
    'React & Modern Frontend Engineering',
    'Frontend',
    'Build responsive single-page web applications with React components, hooks, React Router, Axios, and Tailwind CSS.',
    '6 Weeks',
    'Priya Nair',
    3999.00
  ),
  (
    'MySQL Database Design & Optimization',
    'Database',
    'Master relational schema modeling, indexing strategies, constraints, transactions, and query performance tuning in MySQL.',
    '5 Weeks',
    'Karthik Rao',
    2999.00
  ),
  (
    'Cloud-Ready Java & REST Security',
    'Cloud & Security',
    'Implement stateless authentication, BCrypt password hashing, JWT validation, and role-based access control with Spring Security.',
    '6 Weeks',
    'Meera Iyer',
    4499.00
  );
