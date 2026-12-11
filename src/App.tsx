import { ChevronLeft, ChevronRight, RotateCcw, SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { FilterControls } from './components/FilterControls';
import { InsightRailDesktop, InsightRailMobile } from './components/InsightRail';
import { OpeningSequence } from './components/OpeningSequence';
import { PrintStoryReport } from './components/PrintStoryReport';
import { SkeletonSlide } from './components/SkeletonSlide';
import {
  SlideDrivers,
  SlideHotspots,
  SlideOverview,
  SlideWhen,
  SlideWhere,
  SlideWhy,
} from './components/slides/SlidesPart1';
import {
  SlideAct,
  SlideBalance,
  SlidePay,
  SlideProtect,
  SlideSimulate,
  SlideWatchlist,
} from './components/slides/SlidesPart2';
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

interface ChapterDef {
  number: string;
  shortTitle: string;
  title: string;
  takeaway: string;
}

const CHAPTERS: ChapterDef[] = [
  {
    number: '01',
    shortTitle: 'Overview',
    title: 'Overview: The Workforce Picture',
    takeaway: 'Roughly one in four employees left—almost nine in ten by choice.',
  },
  {
    number: '02',
    shortTitle: 'Where',
    title: 'Where: Attrition by Group',
    takeaway: 'Customer Support and Sales carry the sharpest concentration of exits.',
  },
  {
    number: '03',
    shortTitle: 'When',
    title: 'When: Monthly Exit Cadence',
    takeaway: 'Monthly exits surge in spring and autumn quarters rather than staying flat.',
  },
  {
    number: '04',
    shortTitle: 'Hotspots',
    title: 'Hotspots: Department × Job Level',
    takeaway: 'Junior and mid-level cohorts inside frontline teams show the hottest rates.',
  },
  {
    number: '05',
    shortTitle: 'Why',
    title: 'Why: Stated Exit Reasons',
    takeaway: 'Work-life balance, better pay, and manager relationships drive most exits.',
  },
  {
    number: '06',
    shortTitle: 'Drivers',
    title: 'Drivers: Factors Associated with Exits',
    takeaway: 'Wide attrition gaps separate strained cohorts from supported teams.',
  },
  {
    number: '07',
    shortTitle: 'Balance',
    title: 'Balance: Overtime & Manager Climate',
    takeaway: 'Overtime combined with low work-life balance aligns with steep departure risk.',
  },
  {
    number: '08',
    shortTitle: 'Pay',
    title: 'Pay: Quartiles Within Each Level',
    takeaway: 'Lower-quartile earners leave faster than top-quartile peers at the same level.',
  },
  {
    number: '09',
    shortTitle: 'Protect',
    title: 'Protect: Strong Performers (Ratings 4–5)',
    takeaway: 'Retaining top-rated talent starts with addressing their top three exit reasons.',
  },
  {
    number: '10',
    shortTitle: 'Act',
    title: 'Act: Story and First Priorities',
    takeaway: 'Turn the current slice into a focused Context, Insight, and measurable HR plan.',
  },
  {
    number: '11',
    shortTitle: 'Simulate',
    title: 'Simulate: Retention Scenario Estimate',
    takeaway: 'Estimate exits avoided and potential cost savings under targeted retention goals.',
  },
  {
    number: '12',
    shortTitle: 'Watchlist',
    title: 'Watchlist: Top 10 Priority Segments',
    takeaway: 'Focus on highest-attrition segments and export the filtered data or story.',
  },
];

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Respects system setting on load and stores nothing in browser storage
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [showOpening, setShowOpening] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  const [dataset, setDataset] = useState<EmployeeRecord[]>(DEFAULT_EMPLOYEE_DATA);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<number>(1);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const slideBodyRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionHandler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setShowOpening(false);
    };
    mqMotion.addEventListener('change', motionHandler);

    const mqTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const themeHandler = (e: MediaQueryListEvent) => {
      setIsDark(e.matches);
    };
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

  const goToSlide = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx));
      if (clamped === activeSlide) return;
      setSlideDir(clamped > activeSlide ? 1 : -1);
      setActiveSlide(clamped);
    },
    [activeSlide],
  );

  // Global keyboard shortcuts: Ctrl+K / Cmd+K for Command Palette, Left/Right arrows for chapters
  useEffect(() => {
    if (showOpening) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (paletteOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(activeSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(activeSlide - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showOpening, paletteOpen, activeSlide, goToSlide]);

  // Smooth GSAP slide transition (240ms easing under 1s)
  useEffect(() => {
    if (showOpening || reducedMotion || isParsing || !slideBodyRef.current || !window.gsap) return;
    window.gsap.fromTo(
      slideBodyRef.current,
      { opacity: 0, x: slideDir * 22 },
      { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [activeSlide, showOpening, reducedMotion, isParsing, slideDir]);

  const handleUploadFile = async (file: File) => {
    setIsParsing(true);
    setUploadNotice(null);
    const result = await parseEmployeeUpload(file);
    if (!reducedMotion) {
      await new Promise((r) => setTimeout(r, 220));
    }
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

  const chapter = CHAPTERS[activeSlide];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] dark:bg-[#13161E] text-[#1E2330] dark:text-[#F4F0E8] relative transition-colors duration-200">
      {/* Subtle ambient accent glow in corners (never behind body text) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-60 dark:opacity-35"
        style={{
          background:
            'radial-gradient(circle at 12% 14%, rgba(15, 118, 110, 0.08), transparent 40%), radial-gradient(circle at 88% 82%, rgba(194, 65, 12, 0.08), transparent 40%)',
        }}
      />

      {showOpening && (
        <OpeningSequence
          reducedMotion={reducedMotion}
          onComplete={() => setShowOpening(false)}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        chapters={CHAPTERS.map((c, idx) => ({
          index: idx,
          number: c.number,
          shortTitle: c.shortTitle,
          title: c.title,
        }))}
        onSelectChapter={goToSlide}
        filters={filters}
        options={filterOptions}
        onChangeFilter={setFilters}
        onResetFilters={() => setFilters(DEFAULT_FILTERS)}
        onDownloadCsv={handleDownloadCsv}
        onDownloadPdf={handleDownloadPdf}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
      />

      {/* Floating Minimal Top Bar + Filter Controls */}
      <FilterControls
        activeSlide={activeSlide}
        onSelectSlide={goToSlide}
        filters={filters}
        options={filterOptions}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        onUploadFile={handleUploadFile}
        uploadNotice={uploadNotice}
        onDismissNotice={() => setUploadNotice(null)}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      {/* Collapsible Mobile Insight Bar */}
      <div className="no-print relative z-10">
        <InsightRailMobile
          filteredCount={filtered.length}
          totalCount={dataset.length}
          filters={filters}
          metrics={overviewMetrics}
          story={story}
        />
      </div>

      {/* Main Content + Sticky Right Insight Rail */}
      <div className="no-print relative z-10 flex-1 flex flex-col lg:flex-row items-start gap-5 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <main
          className="flex-1 w-full min-w-0 flex flex-col justify-between gap-4"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 55) {
              if (delta < 0) goToSlide(activeSlide + 1);
              else goToSlide(activeSlide - 1);
            }
          }}
        >
          {/* Slide Glass Shell */}
          <div
            ref={slideBodyRef}
            data-testid={`slide-${activeSlide + 1}`}
            className="glass-panel rounded-2xl border p-4 sm:p-6 shadow-sm"
          >
            {isParsing ? (
              <SkeletonSlide />
            ) : (
              <>
                {/* Large one-line takeaway opening each chapter */}
                <div className="border-b border-[#E2DBD0] dark:border-[#31384C] pb-4 mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                    <span>
                      Chapter {chapter.number} of 12 · {chapter.shortTitle}
                    </span>
                    <span className="text-[#4E5666] dark:text-[#B6BDCB] hidden sm:inline">
                      Press ← / → to navigate · Ctrl+K for commands
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1.5 leading-tight">
                    {chapter.takeaway}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#4E5666] dark:text-[#B6BDCB] mt-1">
                    {chapter.title}
                  </p>
                </div>

                {/* Friendly empty state when filters return 0 employees */}
                {filtered.length === 0 ? (
                  <div
                    role="status"
                    className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-10 text-center space-y-3"
                  >
                    <SearchX
                      className="h-9 w-9 mx-auto text-[#C2410C] dark:text-[#FB7A4B]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-xl font-semibold text-[#1E2330] dark:text-[#F4F0E8]">
                      No employees match these filters
                    </h2>
                    <p className="text-sm text-[#4E5666] dark:text-[#B6BDCB] max-w-md mx-auto">
                      The current filter combination returned zero records. Reset filters to restore all{' '}
                      {dataset.length.toLocaleString()} employees.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0F766E] dark:bg-[#14B8A6] px-5 py-2.5 text-sm font-medium text-white dark:text-[#0E1717] hover:bg-[#0D625B] dark:hover:bg-[#2DD4BF] active:scale-[0.98] transition-all focus-ring"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Reset Filters
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {activeSlide === 0 && (
                      <SlideOverview
                        filtered={filtered}
                        metrics={overviewMetrics}
                        exitPeriod={filters.exitPeriod}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 1 && (
                      <SlideWhere
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 2 && (
                      <SlideWhen
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 3 && (
                      <SlideHotspots
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 4 && (
                      <SlideWhy
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 5 && (
                      <SlideDrivers
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 6 && (
                      <SlideBalance
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 7 && (
                      <SlidePay
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 8 && (
                      <SlideProtect
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 9 && (
                      <SlideAct
                        story={story}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                      />
                    )}
                    {activeSlide === 10 && (
                      <SlideSimulate
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                      />
                    )}
                    {activeSlide === 11 && (
                      <SlideWatchlist
                        filtered={filtered}
                        reducedMotion={reducedMotion}
                        filterKey={filterKey}
                        isDark={isDark}
                        onDownloadCsv={handleDownloadCsv}
                        onDownloadPdf={handleDownloadPdf}
                      />
                    )}
                  </>
                )}

                {/* Required Slide Footer */}
                <footer className="mt-5 pt-3 border-t border-[#E2DBD0] dark:border-[#31384C] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5666] dark:text-[#B6BDCB]">
                  <span>Synthetic classroom data. Patterns show associations, not proven causes.</span>
                  <span className="font-num">
                    Slide {activeSlide + 1} / {CHAPTERS.length}
                  </span>
                </footer>
              </>
            )}
          </div>

          {/* Bottom Chapter Dots & Previous / Next Controls */}
          <nav
            aria-label="Slide navigation"
            className="glass-panel rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 shadow-xs"
          >
            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Previous slide"
              className="min-h-[44px] inline-flex items-center gap-1 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 py-1.5 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className="flex items-center justify-center gap-0.5 sm:gap-1.5 py-1">
              {CHAPTERS.map((c, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={c.number}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Chapter ${idx + 1}: ${c.shortTitle}`}
                    aria-current={isActive ? 'step' : undefined}
                    title={`${c.number}. ${c.shortTitle}`}
                    className={`group flex items-center justify-center min-w-[16px] sm:min-w-[24px] min-h-[44px] rounded-full transition-all focus-ring ${
                      isActive ? 'px-1 sm:px-2 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15' : ''
                    }`}
                  >
                    <span
                      className={`block rounded-full transition-all ${
                        isActive
                          ? 'h-2.5 w-4 sm:w-6 bg-[#0F766E] dark:bg-[#2DD4BF]'
                          : 'h-1.5 w-1.5 sm:h-2 sm:w-2 bg-[#C8BFB0] dark:bg-[#475569] group-hover:bg-[#1E2330] dark:group-hover:bg-[#F4F0E8]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1)}
              disabled={activeSlide === CHAPTERS.length - 1}
              aria-label="Next slide"
              className="min-h-[44px] inline-flex items-center gap-1 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 py-1.5 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </main>

        {/* Sticky Desktop Right-Hand Insight Rail */}
        <InsightRailDesktop
          filteredCount={filtered.length}
          totalCount={dataset.length}
          filters={filters}
          metrics={overviewMetrics}
          story={story}
        />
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
