import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function CtaSection() {
  const { allowFullMotion, isMotionOff, spring } = useMotionPreferences();

  const motionProps = isMotionOff
    ? {}
    : allowFullMotion
      ? {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: spring,
        }
      : {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.25 },
          transition: { duration: 0.16 },
        };

  return (
    <section className="bg-[#F5F7FC] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          {...motionProps}
          className="relative overflow-hidden rounded-3xl bg-[#101F3D] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16"
        >
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#4969FF]/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#32D6C0]/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Ready to start your next learning track?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                Browse live course details today. Student authentication and
                enrollment workflows are prepared in the interface and marked
                pending until their backend services are connected.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#32D6C0] px-5 py-3 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#28C2AD]"
              >
                <span>Register as student</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/14"
              >
                Sign in
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
