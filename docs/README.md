# Learnora Documentation Index

Central navigation hub for all Learnora architecture, API, database, deployment, testing, and capstone compliance documentation.

> **Source-of-Truth Principle:** All technical specifications in this directory are aligned with the verified implementation across `backend/auth-service`, `backend/course-service`, `backend/enrollment-service`, `frontend/learnora-frontend`, and `database/`.

---

## Core Technical References

| Topic | Document | Summary |
| :--- | :--- | :--- |
| **System Architecture** | [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md) | Microservice boundaries, ports, inter-service `RestClient` flow, JWT security, and RBAC matrix |
| **Database Schema & SQL** | [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md) | Three isolated schemas (`learnora_auth_db`, `learnora_course_db`, `learnora_enrollment_db`), ER diagram, constraints, seed data, and execution order |
| **REST API Specification** | [06_API_SPECIFICATION.md](06_API_SPECIFICATION.md) | All 15 verified endpoints, JWT flow, DTO validation rules, error schema, duplicate protection, and `curl` examples |
| **Free Cloud Deployment Guide** | [../DEPLOYMENT_FREE.md](../DEPLOYMENT_FREE.md) | Step-by-step setup for TiDB Cloud Starter, Render Free (Docker), Vercel Hobby, and CORS configuration |
| **Cloud Deployment Record** | [11_CLOUD_DEPLOYMENT_RECORD.md](11_CLOUD_DEPLOYMENT_RECORD.md) | Deployed production URLs, build/runtime overrides, free-tier constraints, and cloud verification status |
| **Testing Plan & Results** | [08_TEST_PLAN.md](08_TEST_PLAN.md) | Automated backend (`65/65`), automated frontend (`3/3`), local browser regression (`6/6`), manual production smoke checks (`31` reported passed), and non-executed automated production E2E status |

---

## Project Planning & Capstone Evaluation Docs

| Topic | Document | Summary |
| :--- | :--- | :--- |
| **Project Overview** | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Project identity, problem statement, objectives, scope boundaries, and Wipro evaluation weights |
| **Requirements & Frontend IA** | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Functional/non-functional requirements, implemented React Router routes, components, and sequence diagrams |
| **Technology Stack** | [03_TECH_STACK.md](03_TECH_STACK.md) | Verified runtime/package versions and excluded technologies |
| **Development Roadmap** | [07_DEVELOPMENT_ROADMAP.md](07_DEVELOPMENT_ROADMAP.md) | Phased delivery breakdown (Phases 1–11 completed, including manual cloud smoke verification) |
| **Wipro Compliance Matrix** | [09_WIPRO_COMPLIANCE_MATRIX.md](09_WIPRO_COMPLIANCE_MATRIX.md) | Requirement-by-requirement alignment with the Wipro *SkillConnect* case study |
| **Decisions & Assumptions** | [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md) | Architectural decision log (`DEC-01`–`DEC-13`) and explicit project assumptions |

---

## Module & Evidence References

- **Root Overview & Setup:** [../README.md](../README.md)
- **Frontend Application Guide:** [../frontend/learnora-frontend/README.md](../frontend/learnora-frontend/README.md)
- **Database SQL Scripts:** [../database/](../database/) (`01_init_databases.sql` – `05_create_enrollment_app_user.sql`)
- **UI Screenshots & Captures:** [../screenshots/README.md](../screenshots/README.md)
