import { AlertCircle, BookOpen, RefreshCw, SearchX } from 'lucide-react';
import { SpringButton } from './SpringButton';
import { COURSE_API_BASE_URL } from '../services/courseApi';

export function CourseGridSkeleton({ count = 3 }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading courses"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex h-[320px] flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="learnora-skeleton h-10 w-10 rounded-xl" />
              <div className="learnora-skeleton h-6 w-24 rounded-full" />
            </div>
            <div className="learnora-skeleton mt-5 h-6 w-4/5 rounded-lg" />
            <div className="learnora-skeleton mt-3 h-4 w-full rounded-md" />
            <div className="learnora-skeleton mt-2 h-4 w-3/4 rounded-md" />
          </div>
          <div className="border-t border-[#E2E8F0] pt-4">
            <div className="flex justify-between">
              <div className="learnora-skeleton h-4 w-24 rounded-md" />
              <div className="learnora-skeleton h-4 w-16 rounded-md" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="learnora-skeleton h-6 w-20 rounded-md" />
              <div className="learnora-skeleton h-9 w-28 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogEmptyState({ hasFilters, onReset }) {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-14 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F7FC] text-[#4969FF]">
        {hasFilters ? (
          <SearchX className="h-6 w-6" aria-hidden="true" />
        ) : (
          <BookOpen className="h-6 w-6" aria-hidden="true" />
        )}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-[#09152B]">
        {hasFilters
          ? 'No courses match your search'
          : 'No courses published yet'}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#51607A]">
        {hasFilters
          ? 'Try clearing your search term or switching back to all categories.'
          : 'The Course Service responded successfully, and the catalog currently contains zero courses.'}
      </p>
      {hasFilters && (
        <div className="mt-6">
          <SpringButton variant="lightOutline" onClick={onReset}>
            Reset filters
          </SpringButton>
        </div>
      )}
    </div>
  );
}

export function CatalogErrorState({ error, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#F59E0B]/35 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[#09152B]">
              {error?.isNetworkError
                ? 'Course Service is currently unavailable'
                : 'Unable to load courses'}
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#51607A]">
              {error?.message ||
                `Could not connect to ${COURSE_API_BASE_URL}.`}
            </p>
            <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#F5F7FC] px-3 py-1.5 text-xs text-[#101F3D]">
              <span className="font-semibold">Endpoint:</span>
              <code>{COURSE_API_BASE_URL}/api/courses</code>
              {error?.status && (
                <span className="text-[#51607A]">· HTTP {error.status}</span>
              )}
            </div>
          </div>
        </div>

        <SpringButton variant="primary" onClick={onRetry} className="shrink-0">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Retry connection</span>
        </SpringButton>
      </div>
    </div>
  );
}
