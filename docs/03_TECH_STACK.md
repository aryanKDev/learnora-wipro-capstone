# 03 — Technology Stack & Rationale

> **Status:** Historical Snapshot — Phase 1 Technology Baseline (Implemented; see [README.md](../README.md) and [DEPLOYMENT_FREE.md](../DEPLOYMENT_FREE.md) for verified versions and free cloud deployment stack)
> **Cross-References:** [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md), [10_DECISIONS_AND_ASSUMPTIONS.md](10_DECISIONS_AND_ASSUMPTIONS.md)

---

## 1. Verified Version Baseline

The following versions were recorded from the local development and build environment used for the completed implementation. Recheck them before future dependency upgrades.

| Tool / Dependency | Verified version |
|---|---|
| Java JDK | `23.0.2` |
| Spring Boot | `3.5.16` |
| JJWT (`io.jsonwebtoken:jjwt-*`) | `0.12.6` |
| Apache Maven (via Wrapper `3.3.4`) | `3.10.2` |
| Node.js | `22.17.0` |
| npm | `11.21.3` |
| React / React DOM | `^19.0.0` |
| Vite | `^6.2.0` |
| React Router (`react-router-dom`) | `^7.4.1` |
| Axios | `^1.8.4` |
| Tailwind CSS (`tailwindcss` / `@tailwindcss/vite`) | `^4.1.3` |
| Motion (`motion`) / Lenis / Lucide React | `^12.9.2` / `^1.2.3` / `^0.487.0` |
| MySQL Server (local) | `8.4.13` |
| Cloud database | TiDB Cloud Starter (MySQL-compatible) |

---

## 2. Locked Technology Matrix

### 2.1 Frontend Stack

| Technology | Role in Learnora | Requirement Origin | Rationale |
| :--- | :--- | :--- | :--- |
| **React JS** | Single-Page Application (SPA) UI framework | `[WIPRO-MANDATORY]` (Selected over Angular) | Component-driven UI, strong ecosystem, clear demonstration of props, state, forms, and routing |
| **Vite** | Frontend development server & production bundler | `[LEARNORA-DESIGN]` | Fast dev server (default port `5173`), lightweight configuration, modern ES module tooling |
| **JavaScript (ES6+)** | Frontend programming language | `[LEARNORA-DESIGN]` | Matches standard React JS capstone track without adding TypeScript build-type overhead |
| **React Router** | Declarative client-side routing & protected routes | `[LEARNORA-DESIGN]` | Clean route separation for Public, Student, and Admin views |
| **Axios** | HTTP client for REST API calls | `[LEARNORA-DESIGN]` | Request/response interceptors simplify attaching `Authorization: Bearer <JWT>` and handling global `401`/`403` errors |
| **Tailwind CSS** | Utility-first styling & responsive layout | `[LEARNORA-DESIGN]` | Rapid, consistent styling for cards, tables, forms, and responsive grids across desktop, tablet, and mobile |
| **Motion for React (`motion/react`)** | Declarative spring physics, layout transitions & reduced-motion controls | `[LEARNORA-DESIGN]` | Hardware-accelerated UI transitions with global `MotionConfig` and user motion preferences |
| **Lenis & Lucide React** | Smooth scrolling (Full Motion only) & crisp vector iconography | `[LEARNORA-DESIGN]` | Lightweight UI polish without heavy 3D engine overhead |

### 2.2 Backend Stack

| Technology | Role in Learnora | Requirement Origin | Rationale |
| :--- | :--- | :--- | :--- |
| **Java 23.0.2** | Core backend programming language | `[WIPRO-MANDATORY]` | Mandatory Wipro backend language; strong typing and enterprise Spring compatibility |
| **Spring Boot 3.5.16** | Microservice application framework | `[WIPRO-MANDATORY]` | Embedded Tomcat servers, auto-configuration, production-ready dependency management |
| **Spring Web (Spring MVC)** | REST controllers, JSON serialization, validation integration | `[WIPRO-MANDATORY]` | Standard foundation for building RESTful JSON APIs |
| **Spring Data JPA (Hibernate)** | ORM & repository abstraction over MySQL | `[WIPRO-MANDATORY]` | Eliminates boilerplate SQL CRUD while supporting custom derived queries (`existsByStudentIdAndCourseId`, search queries) |
| **Spring Security** | Authentication, password hashing (BCrypt), role-based authorization | `[WIPRO-OPTIONAL]` (Selected) | Industry-standard filter chain for stateless JWT validation and `@PreAuthorize` / URL role rules |
| **JWT (HS256 via `jjwt` or equivalent)** | Stateless authentication token generation & verification | `[WIPRO-OPTIONAL]` (Selected) | Recommended by Wipro guideline; enables independent microservices to verify identity & role without shared session state |
| **Spring `RestClient`** | Synchronous REST client for Enrollment -> Course validation | `[WIPRO-MANDATORY]` (Communication) / `[LEARNORA-DESIGN]` (Client choice) | Modern Spring Boot synchronous HTTP client without needing reactive WebFlux overhead or Feign setup |
| **Jakarta Bean Validation** | Request DTO validation (`@NotBlank`, `@Email`, `@DecimalMin`, etc.) | `[LEARNORA-DESIGN]` | Declarative server-side validation feeding uniform `400 Bad Request` error responses |
| **Maven** | Build automation & dependency management | `[LEARNORA-DESIGN]` | Standard Java/Spring Boot build tool; one `pom.xml` per independent microservice |

### 2.3 Database Stack

| Technology | Role in Learnora | Requirement Origin | Rationale |
| :--- | :--- | :--- | :--- |
| **MySQL 8.4 / TiDB Cloud Starter** | Relational database engine; local MySQL on port `3306`, cloud TiDB uses TLS on port `4000` | `[WIPRO-MANDATORY]` (MySQL-compatible relational DB selected) | Local development and cloud hosting use the same MySQL-compatible schema model with three isolated service-owned schemas |

### 2.4 Testing & Quality Stack

| Technology | Role in Learnora | Requirement Origin | Rationale |
| :--- | :--- | :--- | :--- |
| **JUnit 5 (Jupiter)** | Unit & integration test runner | `[WIPRO-OPTIONAL]` / `[WIPRO-MANDATORY]` testing | Standard testing framework bundled with `spring-boot-starter-test` |
| **Mockito** | Mocking repositories and inter-service REST clients | `[WIPRO-OPTIONAL]` / `[WIPRO-MANDATORY]` testing | Enables isolated testing of service-layer business rules (e.g., Course Service unreachable, duplicate enrollment) |
| **Spring Boot Test / MockMvc** | Controller, security, and API endpoint testing | `[LEARNORA-DESIGN]` | Verifies HTTP status codes, JSON payloads, JWT filters, and validation responses |

### 2.5 Version Control & Collaboration

| Technology | Role in Learnora | Requirement Origin | Rationale |
| :--- | :--- | :--- | :--- |
| **Git & GitHub** | Source control & submission repository (`learnora-wipro-capstone`) | `[WIPRO-MANDATORY]` | Required deliverable (progress checkpoint Dec 3, 2026; final submission Dec 4, 2026) |

---

### 2.6 Deployment Platforms (Added After the Initial Blueprint)

| Platform | Role | Current deployment |
|---|---|---|
| **Vercel Hobby** | React/Vite static SPA hosting | [Learnora frontend](https://learnora-wipro-capstone.vercel.app) |
| **Render Free** | Docker-based hosting for the three Spring Boot services | Auth, Course, and Enrollment services; see [Cloud Deployment Record](11_CLOUD_DEPLOYMENT_RECORD.md) |
| **TiDB Cloud Starter** | MySQL-compatible managed database | Three service-owned schemas over TLS |

## 3. Explicitly Excluded Technologies (Scope Guardrails)

To respect the Wipro capstone guideline's moderate-complexity scope, the following technologies are **intentionally excluded**:

| Excluded Technology | Reason for Exclusion |
| :--- | :--- |
| **Node.js / Express / MongoDB** | Explicitly prohibited as backend replacements; Java, Spring Boot, and MySQL are mandatory |
| **Spring Cloud Gateway / Netflix Eureka / Config Server** | Not mandatory; direct REST communication and externalized local config keep architecture focused and debuggable |
| **Apache Kafka / RabbitMQ / Outbox Pattern** | Event-driven messaging is explicitly out of scope |
| **Kubernetes / Docker Compose orchestration** | Orchestration is not required for this capstone; per-service Dockerfiles package the three Spring Boot services for Render Free hosting |
| **Payment Gateways / Email / SMS Providers** | Out of scope; `fee` is catalog metadata and enrollment notifications are in-app UI feedback |

