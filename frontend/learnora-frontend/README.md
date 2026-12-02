# Learnora Frontend (`learnora-frontend`)

React + Vite single-page application for **Learnora** (*Discover Skills. Enroll. Grow.*).

## Stack

- React 19 (ES6+ JSX) & Vite 6
- React Router v7
- Axios (`VITE_COURSE_API_BASE_URL=http://localhost:8081`)
- Tailwind CSS v4
- Motion for React (`motion/react`)
- Lenis smooth scrolling (enabled only under Full Motion)
- Lucide React icons

## Routes

- `/` — Home, Hero, Course Discovery, Search & Category Filters, Course Grid, Learning Benefits, CTA
- `/courses/:id` — Course Details with live `GET /api/courses/{id}` fetch and pending enrollment modal
- `/login` — Student/Admin Login with client-side validation & pending Auth Service notice
- `/register` — Student Registration with client-side validation & pending Auth Service notice
- `*` — Not Found fallback page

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
```
