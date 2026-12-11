import { Command, Moon, RotateCcw, SlidersHorizontal, Sun, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ExitPeriodFilter, FilterState } from '../types/hr';

const CORE_CHAPTER_TABS = [
  { index: 0, label: 'Overview' },
  { index: 1, label: 'Where' },
  { index: 2, label: 'When' },
  { index: 4, label: 'Why' },
  { index: 8, label: 'Protect' },
  { index: 9, label: 'Act' },
] as const;

interface FilterControlsProps {
  activeSlide: number;
  onSelectSlide: (index: number) => void;
  filters: FilterState;
  options: {
    departments: string[];
    jobLevels: string[];
    locations: string[];
    workModes: string[];
  };
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onUploadFile: (file: File) => void;
  uploadNotice: { type: 'success' | 'error'; text: string } | null;
  onDismissNotice: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  onOpenCommandPalette: () => void;
}

export function FilterControls({
  activeSlide,
  onSelectSlide,
  filters,
  options,
  onChange,
  onReset,
  onUploadFile,
  uploadNotice,
  onDismissNotice,
  isDark,
  onToggleDark,
  onOpenCommandPalette,
}: FilterControlsProps) {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeCount = [
    filters.department !== 'All',
    filters.jobLevel !== 'All',
    filters.location !== 'All',
    filters.workMode !== 'All',
    filters.overtime !== 'All',
    filters.exitPeriod !== 'All',
  ].filter(Boolean).length;

  const renderSelects = (mobile: boolean) => (
    <div className={mobile ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 lg:grid-cols-6 gap-2.5'}>
      <div>
        <label
          htmlFor={`filter-dept-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Department
        </label>
        <select
          id={`filter-dept-${mobile ? 'm' : 'd'}`}
          aria-label="Department filter"
          value={filters.department}
          onChange={(e) => onChange({ ...filters, department: e.target.value })}
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          {options.departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-lvl-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Job Level
        </label>
        <select
          id={`filter-lvl-${mobile ? 'm' : 'd'}`}
          aria-label="Job Level filter"
          value={filters.jobLevel}
          onChange={(e) => onChange({ ...filters, jobLevel: e.target.value })}
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          {options.jobLevels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-loc-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Location
        </label>
        <select
          id={`filter-loc-${mobile ? 'm' : 'd'}`}
          aria-label="Location filter"
          value={filters.location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          {options.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-mode-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Work Mode
        </label>
        <select
          id={`filter-mode-${mobile ? 'm' : 'd'}`}
          aria-label="Work Mode filter"
          value={filters.workMode}
          onChange={(e) => onChange({ ...filters, workMode: e.target.value })}
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          {options.workModes.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-ot-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Overtime
        </label>
        <select
          id={`filter-ot-${mobile ? 'm' : 'd'}`}
          aria-label="Overtime filter"
          value={filters.overtime}
          onChange={(e) =>
            onChange({ ...filters, overtime: e.target.value as 'All' | 'Yes' | 'No' })
          }
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-period-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-medium text-[#4E5666] dark:text-[#B6BDCB] mb-1"
        >
          Exit Period
        </label>
        <select
          id={`filter-period-${mobile ? 'm' : 'd'}`}
          aria-label="Exit Period filter"
          value={filters.exitPeriod}
          onChange={(e) =>
            onChange({ ...filters, exitPeriod: e.target.value as ExitPeriodFilter })
          }
          className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 py-1.5 text-xs text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
        >
          <option value="All">All</option>
          <option value="Q1">Q1 Apr to Jun 2025</option>
          <option value="Q2">Q2 Jul to Sep 2025</option>
          <option value="Q3">Q3 Oct to Dec 2025</option>
          <option value="Q4">Q4 Jan to Mar 2026</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="no-print sticky top-3 z-30 px-3 sm:px-6 max-w-[1440px] mx-auto w-full space-y-2">
      {/* Floating minimal top bar */}
      <header className="glass-panel rounded-2xl border px-3 sm:px-5 py-2 shadow-sm flex items-center justify-between gap-3">
        {/* Zone 1: Brand */}
        <div className="flex items-baseline gap-2 shrink-0">
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1E2330] dark:text-[#F4F0E8] whitespace-nowrap">
            Stayline
          </span>
        </div>

        {/* Zone 2: Segmented control for core story chapters */}
        <nav
          aria-label="Primary chapters"
          className="hidden md:inline-flex items-center gap-1 rounded-xl bg-[#EFEAE0]/90 dark:bg-[#262C3D]/90 p-1"
        >
          {CORE_CHAPTER_TABS.map((tab) => {
            const isCurrent = activeSlide === tab.index;
            return (
              <button
                key={tab.index}
                type="button"
                onClick={() => onSelectSlide(tab.index)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-[0.98] focus-ring whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'bg-[#FFFFFF] dark:bg-[#1E2331] text-[#1E2330] dark:text-[#F4F0E8] shadow-xs'
                    : 'text-[#4E5666] dark:text-[#B6BDCB] hover:text-[#1E2330] dark:hover:text-[#F4F0E8]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Shortcut hint, theme toggle, filters, upload */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette (Ctrl+K)"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-2.5 sm:px-3 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <Command className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span className="hidden sm:inline font-num">Ctrl+K</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] active:scale-[0.98] transition-all focus-ring"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#1E2330]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] active:scale-[0.98] focus-ring whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </button>

          <button
            type="button"
            onClick={() => setDesktopFiltersOpen((v) => !v)}
            aria-expanded={desktopFiltersOpen}
            className="hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            aria-label="Upload Employee_Data Excel or CSV"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onUploadFile(file);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] dark:bg-[#14B8A6] px-3.5 text-xs font-medium text-white dark:text-[#0E1717] hover:bg-[#0D625B] dark:hover:bg-[#2DD4BF] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Upload Data</span>
          </button>
        </div>
      </header>

      {/* Desktop Filter Ribbon */}
      {desktopFiltersOpen && (
        <div className="hidden lg:flex items-end gap-3 rounded-2xl glass-panel border px-4 py-3 shadow-xs">
          <div className="flex-1">{renderSelects(false)}</div>
          <button
            type="button"
            onClick={onReset}
            disabled={activeCount === 0}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3.5 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      )}

      {/* Upload notice banner */}
      {uploadNotice && (
        <div
          role={uploadNotice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
            uploadNotice.type === 'error'
              ? 'border-[#C2410C]/40 bg-[#FFF5F2] dark:bg-[#341A14] text-[#9A3412] dark:text-[#FDBA74]'
              : 'border-[#0F766E]/40 bg-[#F3FAF8] dark:bg-[#132C29] text-[#0F766E] dark:text-[#5EEAD4]'
          }`}
        >
          <span>{uploadNotice.text}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Dismiss notification"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:opacity-75 focus-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet for Filters */}
      {mobileSheetOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#1E2330]/50 dark:bg-black/65">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter employees"
            className="rounded-t-2xl border-t border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] p-5 pb-7 max-h-[82vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[#1E2330] dark:text-[#F4F0E8]">
                Filter Workforce
              </h2>
              <button
                type="button"
                onClick={onReset}
                className="min-h-[44px] px-3 text-xs font-medium text-[#C2410C] dark:text-[#FB7A4B] focus-ring rounded-lg"
              >
                Reset all
              </button>
            </div>

            {renderSelects(true)}

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] dark:bg-[#14B8A6] py-2.5 text-sm font-medium text-white dark:text-[#0E1717] active:scale-[0.98] focus-ring"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
