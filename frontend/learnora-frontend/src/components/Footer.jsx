import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { MotionControl } from './MotionControl';
import { COURSE_API_BASE_URL } from '../services/courseApi';
import { useAuth } from '../context/AuthContext';

export function Footer() {
  const { isAuthenticated, isAdmin, isStudent } = useAuth();

  return (
    <footer className="border-t border-white/10 bg-[#09152B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark tone="dark" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A9B8D4]">
              A structured learning and course discovery platform built around
              modular training tracks, verified instructor metadata, and
              accessible motion engineering.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#101F3D] px-3 py-1.5 text-xs text-[#CBD5E1]">
              <span className="h-2 w-2 rounded-full bg-[#32D6C0]" aria-hidden="true" />
              <span>Course API: {COURSE_API_BASE_URL}</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#A9B8D4]">
              <li>
                <Link to="/courses" className="transition-colors hover:text-white">
                  Course Catalog
                </Link>
              </li>
              {!isAuthenticated && (
                <>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Student Registration
                    </Link>
                  </li>
                </>
              )}
              {isStudent && (
                <>
                  <li>
                    <Link to="/dashboard" className="transition-colors hover:text-white">
                      Student Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/my-enrollments" className="transition-colors hover:text-white">
                      My Enrollments
                    </Link>
                  </li>
                </>
              )}
              {isAdmin && (
                <>
                  <li>
                    <Link to="/admin" className="transition-colors hover:text-white">
                      Admin Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/courses" className="transition-colors hover:text-white">
                      Manage Courses
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold text-white">
              Accessibility &amp; Motion
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#A9B8D4]">
              Adjust global motion intensity or pause decorative loops anytime.
              Your preference persists across sessions.
            </p>
            <div className="mt-4">
              <MotionControl tone="dark" align="left" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8FA2C4] sm:flex-row sm:items-center">
          <p>Learnora Platform · Discover Skills. Enroll. Grow.</p>
          <p>Auth Service · Course Service · Enrollment Service</p>
        </div>
      </div>
    </footer>
  );
}
