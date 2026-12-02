import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  User,
} from 'lucide-react';
import { CategoryEmblem } from '../components/CategoryEmblem';
import { SpringButton } from '../components/SpringButton';
import { Modal } from '../components/Modal';
import { AlertBanner } from '../components/AlertBanner';
import {
  COURSE_API_BASE_URL,
  getCourseById,
  normalizeApiError,
} from '../services/courseApi';
import {
  enrollInCourse,
  getMyEnrollments,
  normalizeEnrollmentError,
} from '../services/enrollmentApi';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatFee, getCategoryStyle } from '../utils/formatters';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isStudent, isAdmin } = useAuth();
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollFeedback, setEnrollFeedback] = useState(null);
  const [modalError, setModalError] = useState('');

  const fetchCourse = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await getCourseById(id, signal);
        if (signal?.aborted) return;
        setCourse(data);
      } catch (err) {
        if (signal?.aborted) return;
        const normalized = normalizeApiError(err);
        if (!normalized.isCanceled) {
          setError(normalized);
          setCourse(null);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchCourse(controller.signal);
    return () => controller.abort();
  }, [fetchCourse]);

  useEffect(() => {
    if (!isStudent || !course?.id) {
      setAlreadyEnrolled(false);
      return undefined;
    }

    const controller = new AbortController();
    setCheckingEnrollment(true);

    getMyEnrollments(controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return;
        const matched = list.some(
          (item) => Number(item.courseId) === Number(course.id)
        );
        setAlreadyEnrolled(matched);
      })
      .catch(() => {
        // Non-blocking check; POST /api/enrollments remains authoritative
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCheckingEnrollment(false);
        }
      });

    return () => controller.abort();
  }, [isStudent, course?.id]);

  const handleEnrollClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setModalError('');
    setEnrollModalOpen(true);
  };

  const handleConfirmEnroll = async () => {
    if (isEnrolling || !course?.id) return;
    setIsEnrolling(true);
    setModalError('');
    setEnrollFeedback(null);

    try {
      const created = await enrollInCourse(course.id);
      setAlreadyEnrolled(true);
      setEnrollModalOpen(false);
      setEnrollFeedback({
        type: 'success',
        message: `Enrolled in "${created.courseTitle || course.title}".`,
      });
    } catch (err) {
      const normalized = normalizeEnrollmentError(err);
      if (normalized.status === 409) {
        setAlreadyEnrolled(true);
        setEnrollModalOpen(false);
        setEnrollFeedback({
          type: 'info',
          message: normalized.message,
        });
      } else {
        setModalError(normalized.message);
      }
    } finally {
      setIsEnrolling(false);
    }
  };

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

  if (loading || (!course && !error)) {
    return (
      <div>
        <section className="bg-[#09152B] py-16 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-5 w-36 rounded-lg bg-white/15" />
            <div className="mt-6 h-10 w-2/3 rounded-xl bg-white/15" />
            <div className="mt-4 h-5 w-1/2 rounded-lg bg-white/10" />
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="learnora-skeleton h-64 rounded-2xl lg:col-span-8" />
            <div className="learnora-skeleton h-64 rounded-2xl lg:col-span-4" />
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    const isNotFound = error.status === 404;
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4969FF] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Course Catalog</span>
        </Link>

        <div
          role="alert"
          className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-xs"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#B45309]">
              {isNotFound ? (
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#09152B]">
                {isNotFound
                  ? 'Course not found'
                  : error.isNetworkError
                    ? 'Course Service is unavailable'
                    : 'Unable to load course details'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#51607A]">
                {error.message}
              </p>
              <div className="mt-3 text-xs text-[#64748B]">
                Requested endpoint: <code>{COURSE_API_BASE_URL}/api/courses/{id}</code>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {!isNotFound && (
                  <SpringButton variant="primary" onClick={() => fetchCourse()}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Retry</span>
                  </SpringButton>
                )}
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#F5F7FC]"
                >
                  Return to catalog
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const categoryStyle = getCategoryStyle(course.category);

  return (
    <div>
      <section className="relative overflow-hidden bg-[#09152B] py-14 text-white sm:py-16">
        <div
          className="learnora-hero-grid pointer-events-none absolute inset-0 opacity-65"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#4969FF]/22 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Course Catalog</span>
          </Link>

          <motion.div {...enterProps} className="mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                <span
                  className={`h-2 w-2 rounded-full ${categoryStyle.dot}`}
                  aria-hidden="true"
                />
                <span>{course.category}</span>
              </span>
              <span className="text-xs font-medium text-[#8FA2C4]">
                Course ID #{course.id}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
              {course.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-[#CBD5E1]">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-[#32D6C0]" aria-hidden="true" />
                <span>Instructor: {course.trainer}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#4969FF]" aria-hidden="true" />
                <span>Duration: {course.duration}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#A9B8D4]" aria-hidden="true" />
                <span>Updated {formatDate(course.updatedAt || course.createdAt)}</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-[#F5F7FC] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {enrollFeedback && (
            <div className="mb-6">
              <AlertBanner
                type={enrollFeedback.type}
                message={enrollFeedback.message}
                onDismiss={() => setEnrollFeedback(null)}
              />
            </div>
          )}

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <motion.div
              {...enterProps}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8 lg:col-span-8"
            >
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-5">
                <CategoryEmblem category={course.category} size={44} />
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#09152B]">
                    Course overview
                  </h2>
                  <p className="text-xs text-[#51607A]">
                    Verified catalog metadata from Course Service
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-[#101F3D]">
                <p>{course.description}</p>
              </div>

              <div className="mt-8 grid gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3">
                <div className="rounded-xl bg-[#F5F7FC] p-4">
                  <div className="text-xs font-medium text-[#51607A]">Category</div>
                  <div className="mt-1 font-display text-sm font-semibold text-[#09152B]">
                    {course.category}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F5F7FC] p-4">
                  <div className="text-xs font-medium text-[#51607A]">Duration</div>
                  <div className="mt-1 font-display text-sm font-semibold text-[#09152B]">
                    {course.duration}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F5F7FC] p-4">
                  <div className="text-xs font-medium text-[#51607A]">Trainer</div>
                  <div className="mt-1 font-display text-sm font-semibold text-[#09152B]">
                    {course.trainer}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.aside
              {...enterProps}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-4"
            >
              <div className="text-xs font-semibold text-[#51607A]">Program fee</div>
              <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-[#09152B]">
                {formatFee(course.fee)}
              </div>

              {isAdmin ? (
                <div className="mt-5 rounded-xl border border-[#4969FF]/20 bg-[#4969FF]/6 p-3.5 text-xs leading-relaxed text-[#101F3D]">
                  <div className="flex items-start gap-2.5">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#4969FF]"
                      aria-hidden="true"
                    />
                    <span>
                      Signed in as <strong>Administrator</strong>. Enrollment is
                      reserved for Student accounts.
                    </span>
                  </div>
                </div>
              ) : alreadyEnrolled ? (
                <div className="mt-5 rounded-xl border border-[#32D6C0]/45 bg-[#32D6C0]/12 p-3.5 text-xs leading-relaxed text-[#09152B]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <span>
                      You are <strong>enrolled</strong> in this course. View your
                      enrollment record anytime in My Enrollments.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-[#4969FF]/20 bg-[#4969FF]/6 p-3.5 text-xs leading-relaxed text-[#101F3D]">
                  <div className="flex items-start gap-2.5">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#4969FF]"
                      aria-hidden="true"
                    />
                    <span>
                      {isAuthenticated
                        ? 'Enrollment creates a verified registration linked to your student account.'
                        : 'Sign in with a student account to enroll in this course.'}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-3">
                {isAdmin ? (
                  <Link
                    to={`/admin/courses/${course.id}/edit`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-[#4969FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8]"
                  >
                    Edit course in Admin
                  </Link>
                ) : alreadyEnrolled ? (
                  <Link
                    to="/my-enrollments"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#32D6C0] px-5 py-3 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#28C2AD]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>View My Enrollments</span>
                  </Link>
                ) : (
                  <SpringButton
                    variant="primary"
                    className="w-full"
                    disabled={checkingEnrollment}
                    onClick={handleEnrollClick}
                  >
                    {checkingEnrollment
                      ? 'Checking enrollment...'
                      : isAuthenticated
                        ? 'Enroll in course'
                        : 'Sign in to enroll'}
                  </SpringButton>
                )}

                <Link
                  to="/courses"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#F5F7FC]"
                >
                  Browse other courses
                </Link>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      <Modal
        isOpen={enrollModalOpen}
        onClose={() => {
          if (!isEnrolling) setEnrollModalOpen(false);
        }}
        title="Confirm course enrollment"
        description={course.title}
      >
        <div className="space-y-4 text-sm leading-relaxed text-[#51607A]">
          {modalError && (
            <AlertBanner
              type="error"
              message={modalError}
              onDismiss={() => setModalError('')}
            />
          )}

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FC] p-4 text-[#09152B]">
            <div className="flex items-center justify-between text-xs text-[#51607A]">
              <span>Instructor: {course.trainer}</span>
              <span>Duration: {course.duration}</span>
            </div>
            <div className="mt-2 font-display text-lg font-semibold tabular-nums">
              {formatFee(course.fee)}
            </div>
          </div>

          <p className="text-xs text-[#51607A]">
            Submitting sends an authenticated enrollment request for Course #
            {course.id} to Learnora Enrollment Service.
          </p>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isEnrolling}
              onClick={() => setEnrollModalOpen(false)}
              className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#F5F7FC] disabled:opacity-60 cursor-pointer"
            >
              Cancel
            </button>
            <SpringButton
              variant="primary"
              disabled={isEnrolling}
              onClick={handleConfirmEnroll}
            >
              {isEnrolling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Enrolling...</span>
                </>
              ) : (
                <span>Confirm &amp; enroll</span>
              )}
            </SpringButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
