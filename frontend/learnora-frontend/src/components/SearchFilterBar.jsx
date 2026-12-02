import { Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  onReset,
  isSearching,
}) {
  const { quickSpring, isMotionOff } = useMotionPreferences();
  const hasFilters = Boolean(searchQuery.trim()) || selectedCategory !== 'All';

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <label htmlFor="course-search-input" className="sr-only">
            Search courses by title
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#51607A]"
            aria-hidden="true"
          />
          <input
            id="course-search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search courses by title (e.g. Spring Boot, React)"
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#F5F7FC] py-2.5 pl-10 pr-10 text-sm text-[#09152B] placeholder:text-[#64748B] transition-colors focus:border-[#4969FF] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-[#51607A] hover:bg-[#E2E8F0] hover:text-[#09152B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                aria-pressed={active}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-[#F5F7FC] text-[#51607A] hover:bg-[#EBF0FA] hover:text-[#09152B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isMotionOff ? undefined : 'learnora-category-pill'}
                    transition={quickSpring}
                    className="absolute inset-0 rounded-xl bg-[#09152B]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#51607A] transition-colors hover:border-[#4969FF]/40 hover:text-[#09152B] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {isSearching && (
        <div className="mt-3 flex items-center gap-2 text-xs text-[#4969FF]">
          <span className="h-2 w-2 rounded-full bg-[#4969FF]" aria-hidden="true" />
          <span>Querying Course Service...</span>
        </div>
      )}
    </div>
  );
}
