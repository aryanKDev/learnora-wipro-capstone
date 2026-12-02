import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  deleteCourse,
  getAllCourses,
  normalizeApiError,
} from '../services/courseApi';
import { AlertBanner } from '../components/AlertBanner';
import { Modal } from '../components/Modal';
import { SpringButton } from '../components/SpringButton';
import { formatFee } from '../utils/formatters';

export function AdminCoursesPage() {
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(
    location.state?.feedback ? { type: 'success', message: location.state.feedback } : null
  );

  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const filteredCourses = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.trainer?.toLowerCase().includes(q)
    );
  }, [courses, filter]);

  const handleConfirmDelete = async () => {
    if (!courseToDelete || isDeleting) return;
    setIsDeleting(true);
    setFeedback(null);
    try {
      await deleteCourse(courseToDelete.id);
      const deletedTitle = courseToDelete.title;
      setCourses((prev) => prev.filter((c) => c.id !== courseToDelete.id));
      setCourseToDelete(null);
      setFeedback({
        type: 'success',
        message: `Deleted "${deletedTitle}" from catalog.`,
      });
    } catch (err) {
      const normalized = normalizeApiError(err);
      setCourseToDelete(null);
      setFeedback({
        type: 'error',
        message: normalized.message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#09152B] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Manage Courses
            </h1>
            <p className="mt-1 text-sm text-[#B6C4DC]">
              Create, update, and remove courses via Course Service (:8081).
            </p>
          </div>
          <Link
            to="/admin/courses/new"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#4969FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A58E8] sm:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add course</span>
          </Link>
        </div>
      </section>

      <section className="learnora-light-grid bg-[#F5F7FC] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {feedback && (
            <AlertBanner
              type={feedback.type}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
              className="mb-6"
            />
          )}

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter by title, category, or trainer..."
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2 pl-10 pr-4 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none"
                />
              </div>
              <SpringButton
                variant="lightOutline"
                onClick={() => loadCourses()}
                className="py-2"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Refresh</span>
              </SpringButton>
            </div>

            {loading ? (
              <div className="mt-6 space-y-3" aria-busy="true">
                <div className="learnora-skeleton h-14 rounded-xl" />
                <div className="learnora-skeleton h-14 rounded-xl" />
                <div className="learnora-skeleton h-14 rounded-xl" />
              </div>
            ) : error ? (
              <div className="mt-6">
                <AlertBanner type="error" message={error} />
              </div>
            ) : filteredCourses.length === 0 ? (
              <p className="mt-8 text-center text-sm text-[#51607A]">
                No courses match your filter.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#51607A]">
                      <th className="py-3 pr-4">Course</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Trainer</th>
                      <th className="px-4 py-3">Duration</th>
                      <th className="px-4 py-3">Fee</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredCourses.map((course) => (
                      <tr key={course.id} className="hover:bg-[#F5F7FC]/60">
                        <td className="py-4 pr-4">
                          <div className="font-semibold text-[#09152B]">
                            {course.title}
                          </div>
                          <div className="text-xs text-[#51607A]">
                            ID #{course.id}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-[#101F3D]">
                          {course.category}
                        </td>
                        <td className="px-4 py-4 text-[#51607A]">
                          {course.trainer}
                        </td>
                        <td className="px-4 py-4 text-[#51607A]">
                          {course.duration}
                        </td>
                        <td className="px-4 py-4 font-display font-semibold tabular-nums text-[#09152B]">
                          {formatFee(course.fee)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/courses/${course.id}`}
                              aria-label={`View ${course.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#51607A] hover:bg-white hover:text-[#09152B]"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link
                              to={`/admin/courses/${course.id}/edit`}
                              aria-label={`Edit ${course.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#4969FF] hover:bg-white"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setCourseToDelete(course)}
                              aria-label={`Delete ${course.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={() => {
          if (!isDeleting) setCourseToDelete(null);
        }}
        title="Delete course"
        description={courseToDelete?.title}
      >
        <div className="space-y-4 text-sm text-[#51607A]">
          <p>
            Are you sure you want to permanently remove Course #
            {courseToDelete?.id} from the catalog? This calls{' '}
            <code>DELETE /api/courses/{courseToDelete?.id}</code>.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setCourseToDelete(null)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#09152B] hover:bg-[#F5F7FC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Confirm delete</span>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
