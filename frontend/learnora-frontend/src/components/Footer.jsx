import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { MotionControl } from './MotionControl';

const PLATFORM_LINKS = [
  { to: '/courses', label: 'Course Catalog' },
  { to: '/dashboard', label: 'Student Dashboard' },
  { to: '/my-enrollments', label: 'My Enrollments' },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#09152B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <BrandMark tone="dark" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A9B8D4]">
              A structured learning and course discovery platform built around
              categorized courses, instructor details, and accessible motion
              controls.
            </p>
            <div className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-[#101F3D]/85 px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1]">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#32D6C0]"
                aria-hidden="true"
              />
              <span>Integrated Learning Platform</span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Platform
            </h3>
            <nav aria-label="Footer platform navigation" className="mt-4">
              <ul className="space-y-1.5 text-sm">
                {PLATFORM_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-[36px] items-center rounded-lg px-1 -mx-1 text-[#A9B8D4] transition-colors duration-150 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4969FF]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Accessibility &amp; Motion
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A9B8D4]">
              Adjust global motion intensity or pause decorative animations
              anytime. Your preference persists across sessions.
            </p>
            <div className="mt-5">
              <MotionControl tone="dark" align="left" variant="footer" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#8FA2C4] sm:flex-row sm:items-center">
          <p>Learnora Platform · Discover Skills. Enroll. Grow.</p>
          <p>Auth Service · Course Service · Enrollment Service</p>
        </div>
      </div>
    </footer>
  );
}
