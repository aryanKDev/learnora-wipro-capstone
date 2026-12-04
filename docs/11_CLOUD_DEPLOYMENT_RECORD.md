# 11 — Cloud Deployment Record

> **Last updated:** 4 December 2026  
> **Deployment state:** Frontend and all three backend services deployed. The cloud database is provisioned. A full browser-based public-cloud end-to-end test remains pending.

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

The paths above are the configured Render health-check routes. Confirm actual HTTP responses during the public smoke test; a deployment event alone does not establish that every browser-to-service request works.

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

Enrollment Service calls Course Service using `COURSE_SERVICE_BASE_URL=https://learnora-wipro-capstone.onrender.com`, with a `15000` ms connect timeout and a `60000` ms read timeout for free-tier cold starts.

## 6. Cloud Database State

The TiDB Cloud Starter instance contains three schemas, each owned by a separate restricted application user:

- `learnora_auth_db` — Auth Service users.
- `learnora_course_db` — Course Service catalog; four records were copied from the verified local catalog.
- `learnora_enrollment_db` — Enrollment Service records.

The schema tables and constraints were provisioned before deployment. All services run with `JPA_DDL_AUTO=none` to avoid production DDL changes. Database passwords, TiDB root credential, JWT signing key, and initial administrator password are intentionally excluded from Git and this document.

## 7. Free-Tier Operational Limits

- Render Free services may spin down after around 15 minutes without inbound traffic; the first request after idle can take roughly 45–60 seconds to cold-start.
- Render's 750 free instance-hours are shared across the workspace. Three simultaneously awake services consume the allowance faster; do not configure uptime pingers.
- Render Free instances have 512 MB RAM per service. JVM, Tomcat, and Hikari overrides above reduce memory pressure.
- Vercel Hobby is intended for personal, non-commercial use. Keep this capstone within applicable plan terms.
- TiDB Cloud Starter has a bounded free quota and a configured $0 monthly spending limit. Quota exhaustion can affect availability; it must not result in unapproved paid usage.

## 8. Verification Status

| Verification item | Current evidence | Status |
|---|---|---|
| Backend automated tests | Auth 22/22, Course 26/26, Enrollment 17/17 | **Passed** |
| Frontend unit tests | 3/3 | **Passed** |
| Local browser regression | 6/6, including student flow, Admin CRUD, route guards, and mobile viewport | **Passed locally** |
| Frontend production build | Vite build completed successfully | **Passed** |
| Render deployment | Three services started successfully; DB connections established in deployment logs | **Deployed** |
| Vercel deployment | Production URL issued and opened by project owner | **Deployed** |
| Public health routes | Configured on all three Render services | **Verify responses** |
| Vercel-origin CORS | Updated on all three Render services | **Configured; browser verification pending** |
| Public student and Admin E2E | Registration/login/catalog/enrollment/Admin CRUD through Vercel origin | **Pending** |

Do not present the local 6/6 browser regression as a public-cloud E2E pass. The next verification should capture browser Network and Console evidence from the Vercel URL.

## 9. Security & Sharing Checklist

- Never commit `JWT_SECRET`, database passwords, TiDB root credentials, Render secrets, or administrator password.
- Vercel `VITE_*` values are included in browser assets; only public service base URLs belong there.
- Do not add demo passwords to README, screenshots, video, or Wipro submission materials.
- Keep Admin bootstrap credentials in the owner's password manager and share them only through an approved private channel if an evaluator needs them.
