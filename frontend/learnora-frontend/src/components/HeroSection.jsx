import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, Compass, Radio } from 'lucide-react';
import { HeroIllustration } from './HeroIllustration';
import { SpringButton } from './SpringButton';
import { useMotionPreferences } from '../context/MotionPreferencesContext';
import { useAuth } from '../context/AuthContext';

export function HeroSection({
  onExploreClick,
  serviceStatus,
  totalCourses,
}) {
  const heroRef = useRef(null);
  const { isAuthenticated, isAdmin } = useAuth();
  const { allowFullMotion, isMotionOff, isReduced, spring } =
    useMotionPreferences();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 44]);

  const statusConfig = {
    online: {
      dot: 'bg-[#32D6C0]',
      text: `Course catalog live · ${totalCourses} ${totalCourses === 1 ? 'course' : 'courses'} available`,
    },
    loading: {
      dot: 'bg-[#4969FF]',
      text: 'Connecting to Course Service (port 8081)',
    },
    offline: {
      dot: 'bg-[#F59E0B]',
      text: 'Course Service offline (port 8081)',
    },
  }[serviceStatus] || {
    dot: 'bg-[#4969FF]',
    text: 'Course Catalog',
  };

  const revealProps = (delay = 0) => {
    if (isMotionOff) {
      return {};
    }
    if (isReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.18, delay: delay * 0.4 },
      };
    }
    return {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { ...spring, delay },
    };
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#09152B] text-white"
    >
      {/* Original CSS lighting & architectural grid */}
      <div
        className="learnora-hero-grid pointer-events-none absolute inset-0 opacity-75"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#4969FF]/22 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 left-[-8%] h-[420px] w-[420px] rounded-full bg-[#32D6C0]/14 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <motion.div
              {...revealProps(0)}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/14 bg-[#101F3D]/85 px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1]"
            >
              <span
                className={`h-2 w-2 rounded-full ${statusConfig.dot}`}
                aria-hidden="true"
              />
              <span>{statusConfig.text}</span>
            </motion.div>

            <motion.h1
              {...revealProps(0.08)}
              className="mt-6 font-display text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]"
            >
              Structured engineering courses built for real capability.
            </motion.h1>

            <motion.p
              {...revealProps(0.16)}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#B6C4DC] sm:text-lg"
            >
              Discover Skills. Enroll. Grow. Search verified curricula across
              backend, frontend, databases, and cloud security with clear
              outcomes, duration, and trainer transparency.
            </motion.p>

            <motion.div
              {...revealProps(0.24)}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <SpringButton variant="primary" onClick={onExploreClick}>
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore courses</span>
              </SpringButton>

              <Link
                to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/register'}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/6 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/12"
              >
                <span>
                  {isAuthenticated
                    ? isAdmin
                      ? 'Open admin dashboard'
                      : 'Open student dashboard'
                    : 'Create student account'}
                </span>
                <ArrowDownRight className="h-4 w-4 text-[#32D6C0]" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.dl
              {...revealProps(0.32)}
              className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-white/12 pt-6"
            >
              <div>
                <dt className="text-xs font-medium text-[#8FA2C4]">Catalog API</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-display text-sm font-semibold text-white">
                  <Radio className="h-3.5 w-3.5 text-[#32D6C0]" aria-hidden="true" />
                  <span>Live REST</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#8FA2C4]">Tracks</dt>
                <dd className="mt-1 font-display text-sm font-semibold text-white">
                  Instructor-led
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#8FA2C4]">Access</dt>
                <dd className="mt-1 font-display text-sm font-semibold text-white">
                  Student &amp; Admin
                </dd>
              </div>
            </motion.dl>
          </div>

          <motion.div
            {...revealProps(0.14)}
            className="lg:col-span-6"
          >
            <HeroIllustration parallaxY={allowFullMotion ? parallaxY : undefined} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
