# 11 — Cloud Deployment Record

> **Last updated:** 5 December 2026
>
> **Deployment state:** Frontend and all three backend services are deployed, the TiDB Cloud Starter database is provisioned with dedicated scoped SQL users, and **31 manual production smoke checks** have been completed and reported passed across the Vercel website and Render microservices. No automated browser E2E suite exists or was executed against production.

## 1. Live Application & Source

| Resource | URL |
|---|---|
| **Learnora web application** | [https://learnora-wipro-capstone.vercel.app](https://learnora-wipro-capstone.vercel.app) |
| **GitHub source repository** | [aryanKDev/learnora-wipro-capstone](https://github.com/aryanKDev/learnora-wipro-capstone) |

## 2. Deployed Services

| Component | Platform | Production URL | Health endpoint |
|---|---|---|---|
| **Frontend** | Vercel Hobby | [https://learnora-wipro-capstone.vercel.app](https://learnora-wipro-capstone.vercel.app) | `/` |
| **Auth Service** | Render Free | [https://learnora-wipro-capstone-1.onrender.com](https://learnora-wipro-capstone-1.onrender.com) | [`/api/auth/health`](https://learnora-wipro-capstone-1.onrender.com/api/auth/health) |
| **Course Service** | Render Free | [https://learnora-wipro-capstone.onrender.com](https://learnora-wipro-capstone.onrender.com) | [`/api/courses/health`](https://learnora-wipro-capstone.onrender.com/api/courses/health) |
| **Enrollment Service** | Render Free | [https://learnora-wipro-capstone-2.onrender.com](https://learnora-wipro-capstone-2.onrender.com) | [`/api/enrollments/health`](https://learnora-wipro-capstone-2.onrender.com/api/enrollments/health) |

The paths above are the configured Render health-check routes. All three production health endpoints were checked and reported passing during the 31-check manual production smoke verification.

## 3. Hosting Architecture

| Layer | Provider / Plan | Deployment configuration |
|---|---|---|
| Frontend | Vercel Hobby | Root: `frontend/learnora-frontend`; Framework: Vite; Build: `npm run build`; Output: `dist` |
| Auth Service | Render Free | Docker web service; root: `backend/auth-service`; local port `8080` |
| Course Service | Render Free | Docker web service; root: `backend/course-service`; local port `8081` |
| Enrollment Service | Render Free | Docker web service; root: `backend/enrollment-service`; local port `8082` |
| Database | TiDB Cloud Starter | MySQL-compatible cloud database, TLS on port `4000`, three service-owned schemas |

## 4. Public Build-Time Frontend Variables

These values are public API origins configured in Vercel Production and Preview environments. They are not credentials.

| Variable | Deployed value |
|---|---|
| `VITE_AUTH_API_BASE_URL` | `https://learnora-wipro-capstone-1.onrender.com` |
| `VITE_COURSE_API_BASE_URL` | `https://learnora-wipro-capstone.onrender.com` |
| `VITE_ENROLLMENT_API_BASE_URL` | `https://learnora-wipro-capstone-2.onrender.com` |

For local development, retain the localhost values in [`frontend/learnora-frontend/.env.example`](../frontend/learnora-frontend/.env.example).

## 5. Render Environment Configuration

The following non-secret values are part of the deployed configuration:

| Variable | Auth Service | Course Service | Enrollment Service |
|---|---|---|---|
| `CORS_ALLOWED_ORIGINS` | `https://learnora-wipro-capstone.vercel.app` | `https://learnora-wipro-capstone.vercel.app` | `https://learnora-wipro-capstone.vercel.app` |
| `JPA_DDL_AUTO` | `none` | `none` | `none` |
| `SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE` | `2` | `2` | `2` |
| `SPRING_DATASOURCE_HIKARI_MINIMUM_IDLE` | `1` | `1` | `1` |
| `SERVER_TOMCAT_THREADS_MAX` | `10` | `10` | `10` |

The deployed JVM memory override shared by the three services is:

```text
-XX:+UseContainerSupport -XX:MaxRAMPercentage=40.0 -XX:InitialRAMPercentage=10.0 -XX:MaxMetaspaceSize=96m -XX:ReservedCodeCacheSize=32m -XX:MaxDirectMemorySize=32m -Xss256k -XX:+UseSerialGC -XX:ActiveProcessorCount=1 -Djava.security.egd=file:/dev/urandom
```

Enrollment Service calls Course Service using the canonical variable `COURSE_SERVICE_BASE_URL=https://learnora-wipro-capstone.onrender.com` (`COURSE_SERVICE_URL`, shown in `.env.example`, is a supported compatibility alias in `application.yml`), with a `15000` ms connect timeout and a `60000` ms read timeout for free-tier cold starts.

## 6. Cloud Database State

The TiDB Cloud Starter instance is already provisioned with three schemas, each owned by a separate restricted TiDB SQL user created for production:

- `learnora_auth_db` — Auth Service users.
- `learnora_course_db` — Course Service catalog; four records match the verified starter catalog.
- `learnora_enrollment_db` — Enrollment Service records.

The schema tables, constraints, and scoped TiDB Cloud users (`<cluster_prefix>.learnora_*_app`) are already provisioned in production. **Do not run the local MySQL user-creation scripts (`database/03_create_course_app_user.sql`, `database/04_create_auth_app_user.sql`, `database/05_create_enrollment_app_user.sql`) against TiDB Cloud Starter**—those scripts are strictly for local MySQL (`@'127.0.0.1'`) setup. All deployed services run with `JPA_DDL_AUTO=none` to avoid production DDL changes. Database passwords, TiDB root credential, JWT signing key, and initial administrator password are intentionally excluded from Git and this document.

## 7. Free-Tier Operational Limits

- Render Free services may spin down after around 15 minutes without inbound traffic; the first request after idle can take roughly 45–60 seconds to cold-start.
- Render's 750 free instance-hours are shared across the workspace. Three simultaneously awake services consume the allowance faster; do not configure uptime pingers.
- Render Free instances have 512 MB RAM per service. JVM, Tomcat, and Hikari overrides above reduce memory pressure.
- Vercel Hobby is intended for personal, non-commercial use. Keep this capstone within applicable plan terms.
- TiDB Cloud Starter has a bounded free quota and a configured $0 monthly spending limit. Quota exhaustion can affect availability; it must not result in unapproved paid usage.

## 8. Verification Status

| Verification Item | Evidence / Scope | Status |
|---|---|---|
| **Automated backend tests** | Auth `22/22`, Course `26/26`, Enrollment `17/17` (`65/65` total via `mvnw test`) | **65/65 Passed** |
| **Automated frontend tests** | `node --test src/utils/formatters.test.js` | **3/3 Passed** |
| **Browser regression tests (local)** | Local integrated verification covering student flow, Admin CRUD, route guards, and desktop/mobile (`390x844`) layout | **6/6 Passed** |
| **Frontend production build** | `npm run build` (`vite build`) | **Passed** |
| **Manual production smoke tests** | Live manual testing via Vercel (`https://learnora-wipro-capstone.vercel.app/`) and Render microservices: student login & browsing, student enrollment & My Enrollments persistence, Admin login & course CRUD, Student/Admin route protection, course search & empty search results, all 3 health endpoints, course list / get-by-ID / invalid-ID API responses, and duplicate enrollment prevention (including a direct backend API test) | **31 Checks Completed & Reported Passed** |
| **Automated browser E2E suite against production** | No automated browser E2E suite (e.g., Playwright/Cypress) exists in this repository | **Not Executed** |

Manual production smoke verification (31 checks) and local browser regression (6/6) are distinct from automated test suites. Do not claim an automated production E2E suite was run.

## 9. Security & Sharing Checklist

- Never commit `JWT_SECRET`, database passwords, TiDB root credentials, Render secrets, or administrator password.
- Vercel `VITE_*` values are included in browser assets; only public service base URLs belong there.
- Do not add demo passwords to README, screenshots, video, or Wipro submission materials.
- Keep Admin bootstrap credentials in the owner's password manager and share them only through an approved private channel if an evaluator needs them.
