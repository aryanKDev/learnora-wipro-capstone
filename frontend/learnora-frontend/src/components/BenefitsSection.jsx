import { motion } from 'motion/react';
import { Layers, ShieldCheck, Compass, Sparkles } from 'lucide-react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

const BENEFITS = [
  {
    icon: Layers,
    title: 'Modular curriculum structure',
    description:
      'Every course pairs focused technical scope with transparent week-by-week duration and fee details.',
    accent: 'bg-[#4969FF]/10 text-[#4969FF]',
  },
  {
    icon: Compass,
    title: 'Direct discovery and filtering',
    description:
      'Search across live catalog titles and categories backed directly by the Course Service REST API.',
    accent: 'bg-[#32D6C0]/15 text-[#0F766E]',
  },
  {
    icon: ShieldCheck,
    title: 'Role-separated platform design',
    description:
      'Built around dedicated student enrollment and administrator course-management boundaries.',
    accent: 'bg-[#09152B]/8 text-[#09152B]',
  },
  {
    icon: Sparkles,
    title: 'Accessible motion by default',
    description:
      'Every transition honors operating-system preferences and lets learners pause decorative animations.',
    accent: 'bg-[#4969FF]/10 text-[#4969FF]',
  },
];

export function BenefitsSection() {
  const { allowFullMotion, isMotionOff, spring } = useMotionPreferences();

  return (
    <section className="border-t border-[#E2E8F0] bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#09152B] sm:text-4xl">
            Designed for clarity from discovery to enrollment.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#51607A]">
            Learnora removes catalog friction with accurate metadata, predictable
            navigation, and clean engineering standards.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            const motionProps = isMotionOff
              ? {}
              : allowFullMotion
                ? {
                    initial: { opacity: 0, y: 18 },
                    whileInView: { opacity: 1, y: 0 },
                    viewport: { once: true, amount: 0.2 },
                    transition: { ...spring, delay: idx * 0.06 },
                  }
                : {
                    initial: { opacity: 0 },
                    whileInView: { opacity: 1 },
                    viewport: { once: true, amount: 0.2 },
                    transition: { duration: 0.16 },
                  };

            return (
              <motion.div
                key={item.title}
                {...motionProps}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F5F7FC]/65 p-6"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-[#09152B]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#51607A]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
