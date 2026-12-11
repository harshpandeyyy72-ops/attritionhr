import { RotateCcw, SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DeepDiveTabs,
  MoodSatisfactionStrip,
  RightStoryPanel,
  WatchlistCarousel,
} from './components/DashboardBottomAndStory';
import {
  KpiBlackRow,
  LowerAnalysisRow,
  MiddleChartsRow,
} from './components/DashboardTopAndCharts';
import { FilterControls } from './components/FilterControls';
import { PrintStoryReport } from './components/PrintStoryReport';
import { DEFAULT_EMPLOYEE_DATA } from './data/employeeData';
import { DEFAULT_FILTERS, type EmployeeRecord, type FilterState } from './types/hr';
import {
  computeOverviewMetrics,
  filterEmployees,
  getFilterOptions,
  serializeFilteredCsv,
} from './utils/analytics';
import { parseEmployeeUpload } from './utils/fileParser';
import { buildStoryOutput } from './utils/storyEngine';

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Follows system dark-mode setting without storing anything in browser storage
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [dataset, setDataset] = useState<EmployeeRecord[]>(DEFAULT_EMPLOYEE_DATA);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionHandler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', motionHandler);

    const mqTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const themeHandler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mqTheme.addEventListener('change', themeHandler);

    return () => {
      mqMotion.removeEventListener('change', motionHandler);
      mqTheme.removeEventListener('change', themeHandler);
    };
  }, []);

  const filterOptions = useMemo(() => getFilterOptions(dataset), [dataset]);

  const cohortRecords = useMemo(
    () => filterEmployees(dataset, { ...filters, exitPeriod: 'All' }),
    [dataset, filters],
  );

  const filtered = useMemo(() => filterEmployees(dataset, filters), [dataset, filters]);

  const overviewMetrics = useMemo(
    () => computeOverviewMetrics(filtered, cohortRecords, filters.exitPeriod),
    [filtered, cohortRecords, filters.exitPeriod],
  );

  const story = useMemo(() => buildStoryOutput(filtered, filters), [filtered, filters]);

  const filterKey = useMemo(
    () =>
      `${dataset.length}-${filters.department}-${filters.jobLevel}-${filters.location}-${filters.workMode}-${filters.overtime}-${filters.exitPeriod}`,
    [dataset.length, filters],
  );

  const handleUploadFile = async (file: File) => {
    setIsParsing(true);
    setUploadNotice(null);
    const result = await parseEmployeeUpload(file);
    setIsParsing(false);

    if (!result.ok) {
      setUploadNotice({ type: 'error', text: result.error });
      return;
    }
    setDataset(result.records);
    setFilters(DEFAULT_FILTERS);
    setUploadNotice({
      type: 'success',
      text: `Loaded ${result.rowCount.toLocaleString()} rows from ${file.name}.`,
    });
  };

  const handleDownloadCsv = () => {
    const csv = serializeFilteredCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stayline_filtered_attrition.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] dark:bg-[#0B0D14] text-[#111827] dark:text-[#F9FAFB] py-3 sm:py-6 px-2.5 sm:px-5 lg:px-8 transition-colors duration-200">
      {/* Single large rounded white card shell */}
      <div className="no-print max-w-[1440px] mx-auto rounded-[20px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#141722] p-4 sm:p-6 lg:p-7 shadow-[0_8px_30px_rgba(17,24,39,0.06)] space-y-5">
        <FilterControls
          filters={filters}
          options={filterOptions}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          onUploadFile={handleUploadFile}
          uploadNotice={uploadNotice}
          onDismissNotice={() => setUploadNotice(null)}
          isDark={isDark}
          onToggleDark={() => setIsDark((d) => !d)}
          totalRecords={dataset.length}
          filteredRecords={filtered.length}
        />

        {/* Two-column body split: Wide dashboard left + Narrower Story Card right */}
        <div className="flex flex-col lg:flex-row items-start gap-5">
          <main className="flex-1 w-full min-w-0 space-y-4">
            {isParsing ? (
              <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading uploaded data">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-28 rounded-[18px] bg-[#E5E7EB] dark:bg-[#202536]" />
                  ))}
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div className="h-64 rounded-[18px] bg-[#E5E7EB] dark:bg-[#202536]" />
                  <div className="h-64 rounded-[18px] bg-[#E5E7EB] dark:bg-[#202536]" />
                  <div className="h-64 rounded-[18px] bg-[#E5E7EB] dark:bg-[#202536]" />
                </div>
              </div>
            ) : (
              <>
                {/* 2. Top KPI Row (5 Solid Black Tiles + Showing X of 1,200) */}
                <KpiBlackRow
                  metrics={overviewMetrics}
                  filteredCount={filtered.length}
                  totalCount={dataset.length}
                  reducedMotion={reducedMotion}
                />

                {filtered.length === 0 ? (
                  <div
                    role="status"
                    className="rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#1E2333] p-10 text-center space-y-3"
                  >
                    <SearchX
                      className="h-9 w-9 mx-auto text-[#7C3AED] dark:text-[#A78BFA]"
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                      No employees match these filters
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF] max-w-md mx-auto">
                      The current filter combination returned zero records. Reset filters to restore
                      all {dataset.length.toLocaleString()} employees.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white active:scale-[0.98] transition-all focus-ring"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Reset Filters
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* 3. Middle Row: Department Bar, Monthly Line, Voluntary & Exit Reasons Donuts */}
                    <MiddleChartsRow
                      filtered={filtered}
                      reducedMotion={reducedMotion}
                      filterKey={filterKey}
                      isDark={isDark}
                    />

                    {/* 4. Lower Row: Driver Explorer, Dept x Level Heatmap, Strong Performers */}
                    <LowerAnalysisRow filtered={filtered} />

                    {/* 5. Mood & Rating Strip: Job Satisfaction 1 to 5 */}
                    <MoodSatisfactionStrip filtered={filtered} isDark={isDark} />

                    {/* 6. Watchlist Carousel: Top 10 Risk Segments */}
                    <WatchlistCarousel filtered={filtered} />

                    {/* Additional Interactive Views: Pay Quartiles, Balance & Climate, Simulator */}
                    <DeepDiveTabs
                      filtered={filtered}
                      reducedMotion={reducedMotion}
                      filterKey={filterKey}
                      isDark={isDark}
                    />
                  </>
                )}
              </>
            )}
          </main>

          {/* 7. Right Panel: Always-Visible Story Card (below charts on mobile) */}
          <RightStoryPanel
            story={story}
            filters={filters}
            metrics={overviewMetrics}
            onDownloadCsv={handleDownloadCsv}
            onDownloadPdf={handleDownloadPdf}
          />
        </div>

        {/* Required Page Footer */}
        <footer className="pt-4 border-t border-[#E5E7EB] dark:border-[#2B3146] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          <span>Synthetic classroom data. Patterns show associations, not proven causes.</span>
          <span className="font-num">
            {filtered.length.toLocaleString()} / {dataset.length.toLocaleString()} records active
          </span>
        </footer>
      </div>

      {/* Print / PDF Story Report */}
      <PrintStoryReport
        filtered={filtered}
        totalCount={dataset.length}
        filters={filters}
        metrics={overviewMetrics}
        story={story}
      />
    </div>
  );
}
