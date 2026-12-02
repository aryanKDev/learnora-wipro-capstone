import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { SpringButton } from './SpringButton';
import { AlertBanner } from './AlertBanner';

const DEFAULT_VALUES = {
  title: '',
  category: '',
  description: '',
  duration: '',
  trainer: '',
  fee: '',
};

export function validateCourseForm(values) {
  const errors = {};
  const title = (values.title || '').trim();
  const category = (values.category || '').trim();
  const description = (values.description || '').trim();
  const duration = (values.duration || '').trim();
  const trainer = (values.trainer || '').trim();
  const feeNum = Number(values.fee);

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < 3 || title.length > 150) {
    errors.title = 'Title must be between 3 and 150 characters.';
  }

  if (!category) {
    errors.category = 'Category is required.';
  } else if (category.length < 2 || category.length > 80) {
    errors.category = 'Category must be between 2 and 80 characters.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 10 || description.length > 2000) {
    errors.description = 'Description must be between 10 and 2000 characters.';
  }

  if (!duration) {
    errors.duration = 'Duration is required.';
  } else if (duration.length < 2 || duration.length > 50) {
    errors.duration = 'Duration must be between 2 and 50 characters.';
  }

  if (!trainer) {
    errors.trainer = 'Trainer name is required.';
  } else if (trainer.length < 2 || trainer.length > 100) {
    errors.trainer = 'Trainer must be between 2 and 100 characters.';
  }

  if (values.fee === '' || values.fee === null || values.fee === undefined) {
    errors.fee = 'Fee is required.';
  } else if (Number.isNaN(feeNum) || feeNum < 0) {
    errors.fee = 'Fee must be a non-negative number.';
  }

  return errors;
}

export function CourseForm({
  initialValues = DEFAULT_VALUES,
  onSubmit,
  isSubmitting = false,
  apiError = '',
  serverFieldErrors = [],
  mode = 'create',
}) {
  const [values, setValues] = useState({
    ...DEFAULT_VALUES,
    ...initialValues,
    fee:
      initialValues?.fee !== undefined && initialValues?.fee !== null
        ? String(initialValues.fee)
        : '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setValues({
      ...DEFAULT_VALUES,
      ...initialValues,
      fee:
        initialValues?.fee !== undefined && initialValues?.fee !== null
          ? String(initialValues.fee)
          : '',
    });
  }, [initialValues]);

  useEffect(() => {
    if (!serverFieldErrors?.length) return;
    const mapped = {};
    for (const fe of serverFieldErrors) {
      if (fe.field && fe.message) {
        mapped[fe.field] = fe.message;
      }
    }
    setFieldErrors((prev) => ({ ...prev, ...mapped }));
  }, [serverFieldErrors]);

  const handleChange = (field) => (event) => {
    const val = event.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const errors = validateCourseForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    await onSubmit({
      title: values.title.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      duration: values.duration.trim(),
      trainer: values.trainer.trim(),
      fee: Number(values.fee),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {apiError && <AlertBanner type="error" message={apiError} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="course-title"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Course title
          </label>
          <input
            id="course-title"
            type="text"
            disabled={isSubmitting}
            value={values.title}
            onChange={handleChange('title')}
            placeholder="e.g. Distributed Java Microservices"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="course-category"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Category
          </label>
          <input
            id="course-category"
            type="text"
            disabled={isSubmitting}
            value={values.category}
            onChange={handleChange('category')}
            placeholder="e.g. Java Development"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.category && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="course-duration"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Duration
          </label>
          <input
            id="course-duration"
            type="text"
            disabled={isSubmitting}
            value={values.duration}
            onChange={handleChange('duration')}
            placeholder="e.g. 8 Weeks"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.duration && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.duration}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="course-trainer"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Trainer
          </label>
          <input
            id="course-trainer"
            type="text"
            disabled={isSubmitting}
            value={values.trainer}
            onChange={handleChange('trainer')}
            placeholder="e.g. Rahul Verma"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.trainer && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.trainer}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="course-fee"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Fee (INR)
          </label>
          <input
            id="course-fee"
            type="number"
            step="0.01"
            min="0"
            disabled={isSubmitting}
            value={values.fee}
            onChange={handleChange('fee')}
            placeholder="4999"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.fee && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.fee}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="course-description"
            className="block text-sm font-semibold text-[#09152B]"
          >
            Description
          </label>
          <textarea
            id="course-description"
            rows={4}
            disabled={isSubmitting}
            value={values.description}
            onChange={handleChange('description')}
            placeholder="Describe curriculum goals, core modules, and learning outcomes..."
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] px-4 py-2.5 text-sm text-[#09152B] focus:border-[#4969FF] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs font-medium text-[#DC2626]">
              {fieldErrors.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] pt-5">
        <Link
          to="/admin/courses"
          className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#09152B] transition-colors hover:bg-[#F5F7FC]"
        >
          Cancel
        </Link>
        <SpringButton type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <span>{mode === 'edit' ? 'Save changes' : 'Create course'}</span>
          )}
        </SpringButton>
      </div>
    </form>
  );
}
