import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { MotionControl } from './MotionControl';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const NAV_ITEMS = [
  { to: '/', label: 'Catalog', matchExact: true },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isMotionOff, isReduced, quickSpring } = useMotionPreferences();

  const isDarkHeaderRoute =
    location.pathname === '/' || location.pathname.startsWith('/courses/');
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
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchExact
              ? location.pathname === item.to || location.pathname.startsWith('/courses/')
              : location.pathname === item.to;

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

          <Link
            to="/register"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#4969FF] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
          >
            Get started
          </Link>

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
              {NAV_ITEMS.map((item) => {
                const isActive = item.matchExact
                  ? location.pathname === item.to ||
                    location.pathname.startsWith('/courses/')
                  : location.pathname === item.to;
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
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
