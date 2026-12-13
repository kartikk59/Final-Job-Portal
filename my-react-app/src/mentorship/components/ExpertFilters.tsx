export interface FilterOptions {
  searchQuery?: string;
  domain?: string;
  serviceType?: string;
}

interface ExpertFiltersProps {
  filters: FilterOptions;
  onChange: (updated: FilterOptions) => void;
  totalResults: number;
}

export function ExpertFilters({ filters, onChange, totalResults }: ExpertFiltersProps) {
  const domains = [
    { label: "All Domains", value: "all" },
    { label: "Software Engineering", value: "Software Engineering" },
    { label: "AI & Machine Learning", value: "AI & Machine Learning" },
    { label: "Product Management", value: "Product Management" },
    { label: "Cloud & DevOps", value: "Cloud & DevOps" },
    { label: "Data Science & Analytics", value: "Data Science & Analytics" },
    { label: "UI/UX Design", value: "UI/UX Design" },
  ];

  const sessionTypes = [
    { label: "All Sessions", value: "all" },
    { label: "Mock Interview", value: "Mock Interview" },
    { label: "Career Guidance", value: "Career Guidance" },
    { label: "Resume Review", value: "Resume Review" },
    { label: "Advanced Tech", value: "Advanced Technical Interview" },
  ];

  const hasActiveFilters = Boolean(
    (filters.searchQuery && filters.searchQuery.trim() !== "") ||
      (filters.domain && filters.domain !== "all") ||
      (filters.serviceType && filters.serviceType !== "all")
  );

  const resetFilters = () => {
    onChange({
      searchQuery: "",
      domain: "all",
      serviceType: "all",
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-white/80 p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
      {/* Search Bar */}
      <div className="mentorship-search-box">
        <div className="mentorship-search-icon">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={filters.searchQuery || ""}
          onChange={(e) => onChange({ ...filters, searchQuery: e.target.value })}
          placeholder="Search by mentor name, company (e.g. Google, Microsoft), role, or skill..."
          className="mentorship-search-input"
        />
        {filters.searchQuery && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, searchQuery: "" })}
            className="mentorship-search-clear"
          >
            Clear
          </button>
        )}
      </div>

      {/* Filter Row: Domain & Session Type */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-orange-100/50">
        <div className="flex flex-wrap items-center gap-3">
          {/* Domain Dropdown */}
          <div className="relative">
            <select
              value={filters.domain || "all"}
              onChange={(e) => onChange({ ...filters, domain: e.target.value })}
              className="mentorship-filter-select"
            >
              {domains.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-500">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Session Type Pill Buttons */}
          <div className="mentorship-pill-group overflow-x-auto max-w-full">
            {sessionTypes.map((st) => {
              const active = (filters.serviceType || "all") === st.value;
              return (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => onChange({ ...filters, serviceType: st.value })}
                  className={`mentorship-pill ${active ? "active" : ""}`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Counter and Reset button */}
        <div className="flex items-center gap-3 ml-auto">
          <span className="text-xs font-medium text-gray-600">
            Showing <strong className="text-gray-900 font-bold">{totalResults}</strong>{" "}
            {totalResults === 1 ? "mentor" : "mentors"}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#FF7A00] hover:text-[#e66e00] underline underline-offset-2 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
