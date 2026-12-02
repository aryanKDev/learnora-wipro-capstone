import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  RefreshCw,
  User,
} from 'lucide-react';
import {
  getMyEnrollments,
  normalizeEnrollmentError,
} from '../services/enrollmentApi';
import { getAllCourses } from '../services/courseApi';
import { AlertBanner } from '../components/AlertBanner';
import { CategoryEmblem } from '../components/CategoryEmblem';
import { SpringButton } from '../components/SpringButton';
import { formatDate, formatFee } from '../utils/formatters';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function MyEnrollmentsPage() {
  const { isMotionOff, isReduced, spring } = useMotionPreferences();
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEnrollments = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const enrollmentsData = await getMyEnrollments(signal);
      if (signal?.aborted) return;
      setEnrollments(enrollmentsData);

      try {
        const coursesData = await getAllCourses(signal);
        if (!signal?.aborted) {
          setCourses(coursesData);
        }
      } catch {
        // Enrichment fallback: still render core enrollment records if catalog read fails
      }
    } catch (err) {
      if (signal?.aborted) return;
      const normalized = normalizeEnrollmentError(err);
      if (!normalized.isCanceled) {
        setError(normalized.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadEnrollments(controller.signal);
    return () => controller.abort();
  }, [loadEnrollments]);

  const courseLookup = useMemo(() => {
    const map = new Map();
    for (const c of courses) {
      map.set(Number(c.id), c);
    }
    return map;
  }, [courses]);

  const enterProps = isMotionOff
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
    <div>
      <section className="relative overflow-hidden bg-[#09152B] py-12 text-white">
        <div
          className="learnora-hero-grid pointer-events-none absolute inset-0 opacity-65"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div {...enterProps}>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              My Enrollments
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#B6C4DC] sm:text-base">
              Courses linked to your student account, enriched with live Course
              Service details.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="learnora-light-grid bg-[#F5F7FC] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
              <div className="learnora-skeleton h-48 rounded-2xl" />
              <div className="learnora-skeleton h-48 rounded-2xl" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <AlertBanner type="error" message={error} />
              <div className="mt-4">
                <SpringButton variant="primary" onClick={() => loadEnrollments()}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </SpringButton>
              </div>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-14 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F7FC] text-[#4969FF]">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-[#09152B]">
                You have not enrolled in any courses yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#51607A]">
                Explore the live catalog to find an engineering track and enroll
                in one click.
              </p>
              <div className="mt-6">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center rounded-xl bg-[#4969FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
                >
                  Browse Course Catalog
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {enrollments.map((enrollment) => {
                const course = courseLookup.get(Number(enrollment.courseId));
                return (
                  <motion.article
                    key={enrollment.id}
                    {...enterProps}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <CategoryEmblem category={course?.category} />
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#32D6C0]/35 bg-[#32D6C0]/15 px-3 py-1 text-xs font-semibold text-[#0F766E]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#32D6C0]" />
                          <span>{enrollment.status}</span>
                        </span>
                      </div>

                      <h2 className="mt-4 font-display text-lg font-semibold text-[#09152B]">
                        {course?.title ||
                          `Course #${enrollment.courseId} (No longer in catalog)`}
                      </h2>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#51607A]">
                        <span>Enrollment #{enrollment.id}</span>
                        <span>·</span>
                        <span>Course ID #{enrollment.courseId}</span>
                        {course?.category && (
                          <>
                            <span>·</span>
                            <span className="font-semibold text-[#101F3D]">
                              {course.category}
                            </span>
                          </>
                        )}
                      </div>

                      {course && (
                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#51607A]">
                          <span className="inline-flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-[#4969FF]" aria-hidden="true" />
                            <span>{course.trainer}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#32D6C0]" aria-hidden="true" />
                            <span>{course.duration}</span>
                          </span>
                          <span className="font-semibold text-[#09152B]">
                            {formatFee(course.fee)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#51607A]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Enrolled {formatDate(enrollment.enrollmentDate)}</span>
                      </span>

                      <Link
                        to={`/courses/${enrollment.courseId}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F7FC] px-3.5 py-2 text-xs font-semibold text-[#09152B] transition-colors hover:bg-[#4969FF] hover:text-white"
                      >
                        <span>View course</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
