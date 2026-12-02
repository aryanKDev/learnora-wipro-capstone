import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, Layers, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllCourses, normalizeApiError } from '../services/courseApi';
import { AlertBanner } from '../components/AlertBanner';
import { SpringButton } from '../components/SpringButton';
import { formatFee } from '../utils/formatters';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { isMotionOff, isReduced, spring } = useMotionPreferences();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourses = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllCourses(signal);
      if (signal?.aborted) return;
      setCourses(data);
    } catch (err) {
      if (signal?.aborted) return;
      const normalized = normalizeApiError(err);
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
    loadCourses(controller.signal);
    return () => controller.abort();
  }, [loadCourses]);

  const categoriesCount = useMemo(() => {
    return new Set(courses.map((c) => c.category?.trim()).filter(Boolean)).size;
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
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...enterProps}
            className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101F3D] px-3 py-1 text-xs font-semibold text-[#32D6C0]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Administrator Workspace</span>
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Welcome, {user?.fullName}
              </h1>
              <p className="mt-2 text-sm text-[#B6C4DC]">
                Manage Learnora courses backed by Course Service (:8081) with
                role-verified JWT access.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/admin/courses/new"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4969FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add course</span>
              </Link>
              <Link
                to="/admin/courses"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/8 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/14"
              >
                Manage courses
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
              <SpringButton variant="lightOutline" onClick={() => loadCourses()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </SpringButton>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#51607A]">
                  Published Courses
                </span>
                <BookOpen className="h-5 w-5 text-[#4969FF]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-semibold tabular-nums text-[#09152B]">
                {loading ? '—' : courses.length}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#51607A]">
                  Active Categories
                </span>
                <Layers className="h-5 w-5 text-[#32D6C0]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-semibold tabular-nums text-[#09152B]">
                {loading ? '—' : categoriesCount}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="text-xs font-semibold text-[#51607A]">Access Level</div>
              <div className="mt-3 font-display text-xl font-semibold text-[#09152B]">
                {user?.role}
              </div>
              <p className="mt-1 text-xs text-[#51607A]">{user?.email}</p>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <h2 className="font-display text-lg font-semibold text-[#09152B]">
                Catalog Snapshot
              </h2>
              <Link
                to="/admin/courses"
                className="text-sm font-semibold text-[#4969FF] hover:underline"
              >
                Open full table
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="learnora-skeleton h-12 rounded-xl" />
                <div className="learnora-skeleton h-12 rounded-xl" />
              </div>
            ) : courses.length === 0 ? (
              <p className="mt-6 text-sm text-[#51607A]">
                No courses in catalog yet. Click Add course to publish the first
                program.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2E8F0]">
                {courses.slice(0, 5).map((course) => (
                  <li
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-[#09152B]">
                        {course.title}
                      </div>
                      <div className="text-xs text-[#51607A]">
                        {course.category} · {course.trainer} · {course.duration}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display font-semibold tabular-nums text-[#09152B]">
                        {formatFee(course.fee)}
                      </span>
                      <Link
                        to={`/admin/courses/${course.id}/edit`}
                        className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#09152B] hover:bg-[#F5F7FC]"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
