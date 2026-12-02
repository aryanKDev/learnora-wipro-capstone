import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { CourseCard } from '../components/CourseCard';
import {
  CatalogEmptyState,
  CatalogErrorState,
  CourseGridSkeleton,
} from '../components/CatalogStates';
import { BenefitsSection } from '../components/BenefitsSection';
import { CtaSection } from '../components/CtaSection';
import {
  getAllCourses,
  normalizeApiError,
  searchCourses,
} from '../services/courseApi';

export function HomePage() {
  const catalogSectionRef = useRef(null);
  const [courses, setCourses] = useState([]);
  const [allCategories, setAllCategories] = useState(['All']);
  const [totalCourses, setTotalCourses] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [hasLoadedInitial, setHasLoadedInitial] = useState(false);

  const loadInitialCatalog = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllCourses(signal);
      if (signal?.aborted) return;
      setCourses(data);
      setTotalCourses(data.length);
      const uniqueCategories = Array.from(
        new Set(
          data
            .map((course) => course.category?.trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b));
      setAllCategories(['All', ...uniqueCategories]);
      setHasLoadedInitial(true);
    } catch (err) {
      if (signal?.aborted) return;
      const normalized = normalizeApiError(err);
      if (!normalized.isCanceled) {
        setError(normalized);
        setCourses([]);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadInitialCatalog(controller.signal);
    return () => controller.abort();
  }, [loadInitialCatalog]);

  useEffect(() => {
    if (!hasLoadedInitial) return undefined;

    const trimmedQuery = searchQuery.trim();
    const hasFilter = Boolean(trimmedQuery) || selectedCategory !== 'All';
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setError(null);
      try {
        const data = hasFilter
          ? await searchCourses(
              { title: trimmedQuery, category: selectedCategory },
              controller.signal
            )
          : await getAllCourses(controller.signal);
        if (controller.signal.aborted) return;
        setCourses(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const normalized = normalizeApiError(err);
        if (!normalized.isCanceled) {
          setError(normalized);
          setCourses([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 240);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedCategory, hasLoadedInitial]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handleRetry = () => {
    const controller = new AbortController();
    setSearchQuery('');
    setSelectedCategory('All');
    loadInitialCatalog(controller.signal);
  };

  const scrollToCatalog = () => {
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const serviceStatus = useMemo(() => {
    if (loading && !hasLoadedInitial) return 'loading';
    if (error?.isNetworkError || (error && !hasLoadedInitial)) return 'offline';
    return 'online';
  }, [loading, hasLoadedInitial, error]);

  const hasFilters = Boolean(searchQuery.trim()) || selectedCategory !== 'All';

  return (
    <div>
      <HeroSection
        onExploreClick={scrollToCatalog}
        serviceStatus={serviceStatus}
        totalCourses={totalCourses}
      />

      <section
        id="catalog"
        ref={catalogSectionRef}
        className="learnora-light-grid bg-[#F5F7FC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#09152B] sm:text-4xl">
                Course Discovery
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#51607A] sm:text-base">
                Browse published courses fetched directly from the Learnora Course
                Service. Select any course to inspect its full syllabus overview,
                instructor, duration, and fee.
              </p>
            </div>

            {!loading && !error && (
              <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#101F3D] shadow-xs sm:self-auto">
                <span className="h-2 w-2 rounded-full bg-[#32D6C0]" aria-hidden="true" />
                <span>
                  Showing {courses.length} {courses.length === 1 ? 'course' : 'courses'}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8">
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categories={allCategories}
              onReset={handleResetFilters}
              isSearching={isSearching}
            />
          </div>

          <div className="mt-8">
            {loading ? (
              <CourseGridSkeleton count={3} />
            ) : error ? (
              <CatalogErrorState error={error} onRetry={handleRetry} />
            ) : courses.length === 0 ? (
              <CatalogEmptyState
                hasFilters={hasFilters}
                onReset={handleResetFilters}
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course, index) => (
                  <CourseCard key={course.id} course={course} index={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <BenefitsSection />
      <CtaSection />
    </div>
  );
}
