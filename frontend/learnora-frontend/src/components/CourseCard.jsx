import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Clock, User } from 'lucide-react';
import { CategoryEmblem } from './CategoryEmblem';
import { formatFee, getCategoryStyle } from '../utils/formatters';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function CourseCard({ course, index = 0 }) {
  const { allowFullMotion, isMotionOff, isReduced, spring, quickSpring } =
    useMotionPreferences();
  const categoryStyle = getCategoryStyle(course.category);

  const entranceProps = isMotionOff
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
          transition: { ...spring, delay: Math.min(index * 0.05, 0.25) },
        };

  return (
    <motion.article
      layout={allowFullMotion}
      {...entranceProps}
      whileHover={allowFullMotion ? { y: -4 } : undefined}
      transition={quickSpring}
      className="group flex h-full flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-shadow hover:border-[#4969FF]/35 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <CategoryEmblem category={course.category} />
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${categoryStyle.badgeBg}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${categoryStyle.dot}`}
              aria-hidden="true"
            />
            <span>{course.category}</span>
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[#09152B] transition-colors group-hover:text-[#4969FF]">
          <Link
            to={`/courses/${course.id}`}
            className="focus-visible:outline-2 focus-visible:outline-[#4969FF]"
          >
            {course.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#51607A]">
          {course.description}
        </p>
      </div>

      <div className="mt-6 border-t border-[#E2E8F0] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#51607A]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#101F3D]">
            <User className="h-3.5 w-3.5 text-[#4969FF]" aria-hidden="true" />
            <span>{course.trainer}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#32D6C0]" aria-hidden="true" />
            <span>{course.duration}</span>
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-lg font-semibold tabular-nums text-[#09152B]">
            {formatFee(course.fee)}
          </span>
          <Link
            to={`/courses/${course.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F7FC] px-3.5 py-2 text-xs font-semibold text-[#09152B] transition-colors group-hover:bg-[#4969FF] group-hover:text-white"
          >
            <span>View details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
