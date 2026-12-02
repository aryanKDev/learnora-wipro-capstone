import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  createCourse,
  getCourseById,
  normalizeApiError,
  updateCourse,
} from '../services/courseApi';
import { CourseForm } from '../components/CourseForm';
import { AlertBanner } from '../components/AlertBanner';

export function AdminCourseFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState([]);

  useEffect(() => {
    if (!isEditMode) {
      setInitialValues({});
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setLoadError('');

    getCourseById(id, controller.signal)
      .then((course) => {
        if (controller.signal.aborted) return;
        setInitialValues(course);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const normalized = normalizeApiError(err);
        if (!normalized.isCanceled) {
          setLoadError(normalized.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, isEditMode]);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setApiError('');
    setServerFieldErrors([]);

    try {
      if (isEditMode) {
        const updated = await updateCourse(id, payload);
        navigate('/admin/courses', {
          replace: true,
          state: { feedback: `Updated "${updated.title}".` },
        });
      } else {
        const created = await createCourse(payload);
        navigate('/admin/courses', {
          replace: true,
          state: { feedback: `Created "${created.title}".` },
        });
      }
    } catch (err) {
      const normalized = normalizeApiError(err);
      setApiError(normalized.message);
      setServerFieldErrors(normalized.fieldErrors || []);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#09152B] py-10 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#CBD5E1] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Manage Courses</span>
          </Link>
          <h1 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
            {isEditMode ? `Edit Course #${id}` : 'Add New Course'}
          </h1>
        </div>
      </section>

      <section className="learnora-light-grid bg-[#F5F7FC] py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                <div className="learnora-skeleton h-10 rounded-xl" />
                <div className="learnora-skeleton h-10 rounded-xl" />
                <div className="learnora-skeleton h-28 rounded-xl" />
              </div>
            ) : loadError ? (
              <AlertBanner type="error" message={loadError} />
            ) : (
              <CourseForm
                initialValues={initialValues || {}}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                apiError={apiError}
                serverFieldErrors={serverFieldErrors}
                mode={isEditMode ? 'edit' : 'create'}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
