import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, CheckCircle2, Compass, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  COURSE_API_BASE_URL,
  getAllCourses,
  normalizeApiError,
} from '../services/courseApi';
import {
  getMyEnrollments,
  normalizeEnrollmentError,
} from '../services/enrollmentApi';
import { AlertBanner } from '../components/AlertBanner';
import { CourseCard } from '../components/CourseCard';
import { SpringButton } from '../components/SpringButton';
import { formatDate } from '../utils/formatters';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const { isMotionOff, isReduced, spring } = useMotionPreferences();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [coursesData, enrollmentsData] = await Promise.all([
        getAllCourses(signal),
        getMyEnrollments(signal),
      ]);
      if (signal?.aborted) return;
      setCourses(coursesData);
      setEnrollments(enrollmentsData);
    } catch (err) {
      if (signal?.aborted) return;
      const isCourseErr =
        err?.config?.serviceName === 'Course Service' ||
        err?.config?.baseURL === COURSE_API_BASE_URL;
      const normalized = isCourseErr
        ? normalizeApiError(err)
        : normalizeEnrollmentError(err);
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
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const courseMap = useMemo(() => {
    const map = new Map();
    for (const c of courses) {
      map.set(Number(c.id), c);
    }
    return map;
  }, [courses]);

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.map((e) => Number(e.courseId))),
    [enrollments]
  );

  const recommendedCourses = useMemo(
    () => courses.filter((c) => !enrolledCourseIds.has(Number(c.id))).slice(0, 3),
    [courses, enrolledCourseIds]
  );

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
      <section className="relative overflow-hidden bg-[#09152B] py-12 text-white sm:py-14">
        <div
          className="learnora-hero-grid pointer-events-none absolute inset-0 opacity-65"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...enterProps}
            className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101F3D] px-3 py-1 text-xs font-semibold text-[#32D6C0]">
                Student Dashboard
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Welcome back, {user?.fullName}
              </h1>
              <p className="mt-2 text-sm text-[#B6C4DC]">{user?.email}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4969FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Browse courses</span>
              </Link>
              <Link
                to="/my-enrollments"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/14"
              >
                <span>My Enrollments</span>
                <ArrowRight className="h-4 w-4 text-[#32D6C0]" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="learnora-light-grid bg-[#F5F7FC] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {error && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <AlertBanner type="error" message={error} className="flex-1" />
              <SpringButton
                variant="lightOutline"
                onClick={() => loadDashboard()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </SpringButton>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#51607A]">
                  Enrolled Courses
                </span>
                <CheckCircle2 className="h-5 w-5 text-[#32D6C0]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-semibold tabular-nums text-[#09152B]">
                {loading ? '—' : enrollments.length}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#51607A]">
                  Available Catalog
                </span>
                <BookOpen className="h-5 w-5 text-[#4969FF]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-semibold tabular-nums text-[#09152B]">
                {loading ? '—' : courses.length}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="text-xs font-semibold text-[#51607A]">Account Role</div>
              <div className="mt-3 font-display text-xl font-semibold text-[#09152B]">
                {user?.role}
              </div>
              <p className="mt-1 text-xs text-[#51607A]">
                Student ID #{user?.id}
              </p>
            </div>
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#09152B]">
                Recent Enrollments
              </h2>
              <Link
                to="/my-enrollments"
                className="text-sm font-semibold text-[#4969FF] hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="learnora-skeleton h-28 rounded-2xl" />
                <div className="learnora-skeleton h-28 rounded-2xl" />
              </div>
            ) : enrollments.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
                <p className="text-sm text-[#51607A]">
                  You have not enrolled in any courses yet.
                </p>
                <div className="mt-4">
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#4969FF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A58E8]"
                  >
                    Explore course catalog
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {enrollments.slice(0, 4).map((item) => {
                  const courseInfo = courseMap.get(Number(item.courseId));
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
                    >
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#32D6C0]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                          {item.status}
                        </span>
                        <h3 className="mt-2 font-display text-base font-semibold text-[#09152B]">
                          {courseInfo?.title || `Course #${item.courseId}`}
                        </h3>
                        <p className="mt-1 text-xs text-[#51607A]">
                          Enrolled {formatDate(item.enrollmentDate)}
                        </p>
                      </div>
                      <Link
                        to={`/courses/${item.courseId}`}
                        className="shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F5F7FC] px-3.5 py-2 text-xs font-semibold text-[#09152B] hover:border-[#4969FF]/40"
                      >
                        Open
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!loading && recommendedCourses.length > 0 && (
            <div className="mt-12">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#09152B]">
                  Explore Next
                </h2>
                <Link
                  to="/courses"
                  className="text-sm font-semibold text-[#4969FF] hover:underline"
                >
                  Full catalog
                </Link>
              </div>
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {recommendedCourses.map((course, idx) => (
                  <CourseCard key={course.id} course={course} index={idx} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
