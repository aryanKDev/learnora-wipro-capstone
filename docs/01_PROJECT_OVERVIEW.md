# 01 — Project Overview

> **Historical Snapshot (Phase 1 Blueprint):** Originally authored at project kickoff. This document preserves the original project scope and evaluation rationale; for the current production URLs, deployment architecture, and outstanding public-cloud checks, see [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md). Live app: [Learnora](https://learnora-wipro-capstone.vercel.app).

## 1. Project Identity

| Attribute | Value |
| :--- | :--- |
| **Project Name** | **Learnora** |
| **Project Subtitle** | Online Learning & Course Enrollment Platform |
| **Tagline** | *Discover Skills. Enroll. Grow.* |
| **GitHub Repository Name** | `learnora-wipro-capstone` |
| **Original Case Study Reference** | Wipro Capstone Case Study — *SkillConnect* |
| **Project Classification** | Moderate-Complexity Full-Stack Microservices Web Application |

> **Branding & Attribution Notice:** The developed application's brand name is **Learnora**. *SkillConnect* is referenced solely to trace alignment with the original Wipro capstone case study requirements. Learnora is an independent capstone project implementation and is not officially owned, certified, or endorsed by Wipro.

---

## 2. Executive Summary

**Learnora** is a full-stack online learning and course registration platform designed to connect learners with structured training programs while giving administrators centralized control over the course catalog.

Students can register for an account, authenticate securely, browse available courses, search courses by name or category, inspect complete course details, enroll in courses (with duplicate-enrollment protection), and track their active enrollments. Administrators can log in through a protected workflow and perform full lifecycle management of the course catalog (create, view, update, and delete courses).

The platform is architected using **React JS** (bootstrapped with **Vite**, routed via **React Router**, styled with **Tailwind CSS**, and integrated via **Axios**) on the frontend, paired with **three independent Java / Spring Boot microservices** (`User/Auth Service`, `Course Service`, and `Enrollment Service`) backed by **Spring Data JPA**, **Spring Security with JWT authentication**, **REST APIs**, and **MySQL**.

---

## 3. Problem Statement

Training providers and learners often struggle with fragmented spreadsheets, manual course registration forms, and uncoordinated catalog updates. Without a centralized platform:

1. **Learners** lack a searchable, self-service portal to discover available courses, compare training duration, trainers, and fees, and verify their enrollment status in real time.
2. **Duplicate or invalid registrations** occur when enrollment records are not validated against an authoritative course catalog or constrained per learner.
3. **Administrators** lack a dedicated, role-protected interface to publish new courses, update syllabus/fee metadata, and retire outdated courses without manual database edits.
4. **Monolithic coupling** makes independent scaling and separation of concerns harder to demonstrate in an enterprise-ready training context.

Learnora addresses these gaps with a clean, role-separated, microservice-backed web platform tailored to moderate capstone scope.

---

## 4. Objectives

### 4.1 Primary Functional Objectives
1. Provide a responsive, intuitive React web interface for both **Students** and **Administrators**.
2. Separate core domain capabilities into independent Spring Boot microservices (**Course Service** and **Enrollment Service** as mandatory services, plus **User/Auth Service** as a dedicated third authentication microservice).
3. Enforce role-based access control (**`STUDENT`** vs. **`ADMIN`**) using **JWT authentication** and **Spring Security**.
4. Guarantee data integrity via service-owned MySQL databases, REST-based inter-service course verification, and duplicate-enrollment prevention.
5. Deliver comprehensive API documentation, database scripts, automated unit/API tests, and a clean GitHub repository ready for evaluation.

### 4.2 Wipro Capstone Evaluation Alignment

The architecture and documentation prioritize the official Wipro capstone evaluation weights:

| Evaluation Category | Weight | Learnora Focus Areas |
| :--- | :---: | :--- |
| **Frontend** | **25%** | Clean React component hierarchy, React Router navigation, form validation, role-protected views, responsive EdTech UI, loading/error/success feedback |
| **Backend Microservices** | **30%** | Independent Spring Boot services (Course, Enrollment, Auth), Spring Data JPA repositories, clean layered architecture, role enforcement |
| **Integration** | **20%** | Axios-to-REST API integration, CORS & JWT propagation, Enrollment-to-Course REST communication (`RestClient`), end-to-end flows |
| **Testing** | **10%** | JUnit 5 & Mockito unit/API tests covering auth, courses, enrollments, validation, and error handling |
| **Code Quality & Documentation** | **15%** | Modular code standards, consistent naming, complete `docs/` blueprint, SQL schema scripts, clear `README.md`, clean Git history |
| **Total** | **100%** | |

---

## 5. System Scope Summary

### 5.1 In Scope (Planned MVP & Capstone Deliverables)
- Student registration (`STUDENT` role only), login, and JWT session persistence.
- Controlled initial `ADMIN` account provisioning for local evaluation.
- Public/student course catalog browsing, search by course title, and filtering by category.
- Detailed course view (title, category, description, duration, trainer, fee).
- Authenticated student enrollment with course existence verification (`Enrollment Service` -> `Course Service`) and duplicate-enrollment prevention.
- Student "My Enrollments" view (restricted strictly to the authenticated student's own records).
- Admin course management workspace (Add, View, Edit, Delete courses).
- Automated backend tests (JUnit/Mockito/Spring Boot Test) and frontend validation/flow verification.
- Complete documentation, SQL scripts, and submission deliverables.

### 5.2 Explicitly Out of Scope (Scope Control)
Per Wipro capstone scope restrictions (see [09_WIPRO_COMPLIANCE_MATRIX.md](09_WIPRO_COMPLIANCE_MATRIX.md) and [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md)), the following are **excluded** to maintain moderate complexity:
- Apache Kafka or complex event-driven messaging / Outbox pattern.
- Kubernetes orchestration (note: local development runs without Docker; per-service `Dockerfile`s were later added solely for free-tier cloud deployment on Render, documented in [DEPLOYMENT_FREE.md](../DEPLOYMENT_FREE.md)).
- Distributed tracing or external service discovery (Eureka/Consul) and centralized Config Server.
- Mandatory API Gateway (frontend communicates directly with each microservice over configured base URLs).
- Payment gateway integration (course fees are displayed as informational catalog metadata).
- Real email or SMS notification delivery.

---

## 6. Document Map

| Document | File | Purpose |
| :--- | :--- | :--- |
| **Project Overview** | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Identity, problem statement, objectives, scope, evaluation alignment |
| **Requirements Specification** | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Functional, non-functional, frontend IA, security, and user-flow specifications |
| **Technology Stack** | [03_TECH_STACK.md](03_TECH_STACK.md) | Locked technology choices, rationale, and version-verification policy |
| **System Architecture** | [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md) | Microservice boundaries, ports, communication flows, security design, Mermaid diagrams |
| **Database Design** | [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md) | Three-database MySQL ownership model, schemas, constraints, indexes, SQL plan |
| **API Specification** | [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md) | Complete REST API contract, payloads, status codes, standard error format |
| **Development Roadmap** | [07_DEVELOPMENT_ROADMAP.md](07_DEVELOPMENT_ROADMAP.md) | Phased task breakdown, priorities, dependencies, and Dec 3–4, 2026 milestones |
| **Test Plan** | [08_TEST_PLAN.md](08_TEST_PLAN.md) | Automated and live verification test cases across Auth, Course, Enrollment, and Frontend |
| **Wipro Compliance Matrix** | [09_WIPRO_COMPLIANCE_MATRIX.md](09_WIPRO_COMPLIANCE_MATRIX.md) | Page-by-page mapping of Wipro *SkillConnect* guidelines to Learnora |
| **Decisions & Assumptions** | [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md) | Architectural decision log, assumptions, constraints, and open items |
| **Cloud Deployment Record** | [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md) | Live URLs, hosting configuration, environment names, free-tier notes, verification status |

