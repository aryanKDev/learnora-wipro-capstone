# Learnora Frontend (`learnora-frontend`)

React + Vite single-page application for **Learnora** (*Discover Skills. Enroll. Grow.*).

## Stack

- React 19 (ES6+ JSX) & Vite 6
- React Router v7
- Axios (`VITE_AUTH_API_BASE_URL=http://localhost:8080`, `VITE_COURSE_API_BASE_URL=http://localhost:8081`, `VITE_ENROLLMENT_API_BASE_URL=http://localhost:8082`, `75000` ms request timeout in `src/services/apiClient.js` for cloud cold starts)
- JWT session storage via browser `sessionStorage` (`AuthContext`)
- Tailwind CSS v4
- Motion for React (`motion/react`)
- Lenis smooth scrolling (enabled only under Full Motion)
- Lucide React icons

## Routes

### Public Routes
- `/` — Home, Hero, Course Discovery, Search & Category Filters, Course Grid, Learning Benefits, CTA
- `/courses/:id` — Course Details with live `GET /api/courses/{id}` fetch, authenticated student enrollment check/submission, and admin edit link
- `/login` — Live Student/Admin Login (`POST /api/auth/login` + `GET /api/auth/me`)
- `/register` — Live Student Registration (`POST /api/auth/register`)
- `*` — Not Found fallback page

### Protected Student Routes (`ROLE: STUDENT`)
- `/dashboard` — Student Dashboard with enrollment summary and available course catalog
- `/my-enrollments` — Student enrolled courses view enriched with catalog metadata

### Protected Admin Routes (`ROLE: ADMIN`)
- `/admin` — Admin Dashboard with catalog metrics and quick links
- `/admin/courses` — Admin Course Catalog management table and delete confirmation
- `/admin/courses/new` — Create Course form (`POST /api/courses`)
- `/admin/courses/:id/edit` — Edit Course form (`PUT /api/courses/{id}`)

## Authentication & Token Storage

JWT tokens are stored in `sessionStorage` (`learnora.authToken`) rather than `localStorage` so credentials are scoped to the active browser tab session and automatically cleared when the tab closes. This protects across tabs, though opening a link in a new tab starts unauthenticated and tokens remain readable to same-origin scripts (an `HttpOnly` cookie backend upgrade would be required for full XSS isolation).

## Motion Preferences

Global motion control (`src/context/MotionPreferencesContext.jsx`) persisted in `localStorage`:

- **System**: respects OS `prefers-reduced-motion`
- **Full Motion**: spring physics, Lenis smooth scroll, scroll reveals, subtle parallax
- **Reduced Motion**: short opacity fades, parallax & loops disabled
- **Motion Off**: immediate state transitions with animations disabled
- **Pause decorative motion**: independent toggle for ambient SVG/geometric loops

## Commands

```powershell
npm install
npm run dev
npm run build
node --test src/utils/formatters.test.js
```

## Deployment Note

`vercel.json` configures a catch-all SPA rewrite (`/(.*)` → `/index.html`) so direct navigation and page refreshes on React Router paths work on Vercel Hobby without `404` responses.


## Production Deployment

- **Live application:** [https://learnora-wipro-capstone.vercel.app](https://learnora-wipro-capstone.vercel.app)
- **Auth API:** [https://learnora-wipro-capstone-1.onrender.com](https://learnora-wipro-capstone-1.onrender.com)
- **Course API:** [https://learnora-wipro-capstone.onrender.com](https://learnora-wipro-capstone.onrender.com)
- **Enrollment API:** [https://learnora-wipro-capstone-2.onrender.com](https://learnora-wipro-capstone-2.onrender.com)

Vercel builds the SPA from this directory. The production build uses `VITE_AUTH_API_BASE_URL`, `VITE_COURSE_API_BASE_URL`, and `VITE_ENROLLMENT_API_BASE_URL`; local development keeps localhost defaults in `.env.example`. CORS allowlists on deployed services are configured for the Vercel production origin. Production verification (31 manual smoke checks reported passed; no automated browser E2E suite executed) is recorded in the [cloud deployment record](../../docs/11_CLOUD_DEPLOYMENT_RECORD.md) and [test plan](../../docs/08_TEST_PLAN.md).
