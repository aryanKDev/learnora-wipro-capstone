import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function NotFoundPage() {
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const motionProps = isMotionOff
    ? {}
    : isReduced
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.16 },
        }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: spring,
        };

  return (
    <section className="learnora-light-grid flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#F5F7FC] px-4 py-16">
      <motion.div
        {...motionProps}
        className="w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm sm:p-10"
      >
        <svg
          width="120"
          height="84"
          viewBox="0 0 120 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
          aria-hidden="true"
        >
          <rect x="10" y="10" width="100" height="64" rx="16" fill="#09152B" />
          <circle cx="42" cy="42" r="14" stroke="#4969FF" strokeWidth="3" />
          <path d="M72 30L90 54M90 30L72 54" stroke="#32D6C0" strokeWidth="3.5" strokeLinecap="round" />
        </svg>

        <h1 className="mt-6 font-display text-3xl font-semibold text-[#09152B]">
          Page not found
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#51607A]">
          The route you requested does not exist on Learnora. Return to the
          course catalog to continue browsing available programs.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#4969FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to catalog</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
