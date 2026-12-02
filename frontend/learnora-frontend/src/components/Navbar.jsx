import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { MotionControl } from './MotionControl';
import { useMotionPreferences } from '../context/MotionPreferencesContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isMotionOff, isReduced, quickSpring } = useMotionPreferences();
  const { isAuthenticated, isStudent, isAdmin, user, logout } = useAuth();

  const isDarkHeaderRoute =
    location.pathname === '/' ||
    location.pathname === '/courses' ||
    location.pathname.startsWith('/courses/');
  const useDarkChrome = isDarkHeaderRoute && !scrolled;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = useMemo(() => {
    if (!isAuthenticated) {
      return [
        { to: '/', label: 'Catalog', matchCatalog: true },
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ];
    }
    if (isAdmin) {
      return [
        { to: '/', label: 'Catalog', matchCatalog: true },
        { to: '/admin', label: 'Admin' },
        { to: '/admin/courses', label: 'Manage Courses', matchPrefix: '/admin/courses' },
      ];
    }
    return [
      { to: '/', label: 'Catalog', matchCatalog: true },
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/my-enrollments', label: 'My Enrollments' },
    ];
  }, [isAuthenticated, isAdmin]);

  const checkActive = (item) => {
    if (item.matchCatalog) {
      return (
        location.pathname === '/' ||
        location.pathname === '/courses' ||
        location.pathname.startsWith('/courses/')
      );
    }
    if (item.matchPrefix) {
      return location.pathname.startsWith(item.matchPrefix);
    }
    return location.pathname === item.to;
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        useDarkChrome
          ? 'bg-[#09152B]/95 text-white border-b border-white/10 backdrop-blur-md'
          : 'bg-white text-[#09152B] border-b border-[#E2E8F0] shadow-xs'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-[#4969FF]"
          aria-label="Learnora Home"
        >
          <BrandMark tone={useDarkChrome ? 'dark' : 'light'} />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = checkActive(item);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? useDarkChrome
                      ? 'text-white'
                      : 'text-[#09152B]'
                    : useDarkChrome
                      ? 'text-[#A9B8D4] hover:text-white'
                      : 'text-[#51607A] hover:text-[#09152B]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="learnora-nav-pill"
                    transition={quickSpring}
                    className={`absolute inset-0 rounded-xl ${
                      useDarkChrome
                        ? 'bg-white/12 border border-white/15'
                        : 'bg-[#F5F7FC] border border-[#E2E8F0]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <MotionControl tone={useDarkChrome ? 'dark' : 'light'} />

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  useDarkChrome
                    ? 'border-white/15 bg-white/8 text-white'
                    : 'border-[#E2E8F0] bg-[#F5F7FC] text-[#09152B]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#32D6C0]" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{user?.fullName}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    isAdmin
                      ? 'bg-[#4969FF] text-white'
                      : 'bg-[#32D6C0]/20 text-[#0F766E]'
                  }`}
                >
                  {isStudent ? 'STUDENT' : user?.role}
                </span>
              </span>

              <button
                type="button"
                onClick={logout}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  useDarkChrome
                    ? 'border-white/20 bg-white/8 text-white hover:bg-white/14'
                    : 'border-[#CBD5E1] bg-white text-[#09152B] hover:bg-[#F5F7FC]'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#4969FF] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
            >
              Get started
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="learnora-mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border md:hidden cursor-pointer ${
              useDarkChrome
                ? 'border-white/15 bg-white/8 text-white'
                : 'border-[#E2E8F0] bg-white text-[#09152B]'
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            id="learnora-mobile-nav"
            initial={
              isMotionOff
                ? false
                : isReduced
                  ? { opacity: 0 }
                  : { height: 0, opacity: 0 }
            }
            animate={isReduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={
              isMotionOff
                ? { opacity: 0 }
                : isReduced
                  ? { opacity: 0 }
                  : { height: 0, opacity: 0 }
            }
            transition={quickSpring}
            style={{ overflow: 'hidden' }}
            className={`border-t md:hidden ${
              useDarkChrome
                ? 'border-white/10 bg-[#09152B] text-white'
                : 'border-[#E2E8F0] bg-white text-[#09152B]'
            }`}
          >
            <nav className="flex flex-col gap-1 px-4 py-3" aria-label="Mobile">
              {navItems.map((item) => {
                const isActive = checkActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#4969FF] text-white'
                        : useDarkChrome
                          ? 'text-[#CBD5E1] hover:bg-white/10'
                          : 'text-[#51607A] hover:bg-[#F5F7FC]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {isAuthenticated && (
                <div className="mt-2 flex items-center justify-between border-t border-current/10 pt-3">
                  <div className="text-xs">
                    <div className="font-semibold">{user?.fullName}</div>
                    <div className="opacity-75">{user?.role}</div>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4969FF] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
