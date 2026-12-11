import { Moon, RotateCcw, SlidersHorizontal, Sun, Upload, User, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ExitPeriodFilter, FilterState } from '../types/hr';

interface FilterControlsProps {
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
  totalRecords: number;
  filteredRecords: number;
}

export function FilterControls({
  filters,
  options,
  onChange,
  onReset,
  onUploadFile,
  uploadNotice,
  onDismissNotice,
  isDark,
  onToggleDark,
  totalRecords,
  filteredRecords,
}: FilterControlsProps) {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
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
    <div className={mobile ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5'}>
      <div>
        <label
          htmlFor={`filter-dept-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
        >
          Department
        </label>
        <select
          id={`filter-dept-${mobile ? 'm' : 'd'}`}
          aria-label="Department filter"
          value={filters.department}
          onChange={(e) => onChange({ ...filters, department: e.target.value })}
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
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
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
        >
          Job Level
        </label>
        <select
          id={`filter-lvl-${mobile ? 'm' : 'd'}`}
          aria-label="Job Level filter"
          value={filters.jobLevel}
          onChange={(e) => onChange({ ...filters, jobLevel: e.target.value })}
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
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
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
        >
          Location
        </label>
        <select
          id={`filter-loc-${mobile ? 'm' : 'd'}`}
          aria-label="Location filter"
          value={filters.location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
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
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
        >
          Work Mode
        </label>
        <select
          id={`filter-mode-${mobile ? 'm' : 'd'}`}
          aria-label="Work Mode filter"
          value={filters.workMode}
          onChange={(e) => onChange({ ...filters, workMode: e.target.value })}
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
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
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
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
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
        >
          <option value="All">All</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={`filter-period-${mobile ? 'm' : 'd'}`}
          className="block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1"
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
          className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-2.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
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
    <div className="no-print space-y-4">
      {/* Header Row inside Main Card */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#2B3146]">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-none">
            Stayline
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#4B5563] dark:text-[#9CA3AF] mt-1">
            Attrition Story Atlas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#2B3146] active:scale-[0.97] transition-all focus-ring"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#111827]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-3 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] active:scale-[0.97] focus-ring whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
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
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] px-3.5 text-xs font-semibold text-white active:scale-[0.97] transition-all focus-ring whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Data</span>
          </button>

          {/* Small User / Workspace Profile Block (matches reference header right) */}
          <div className="relative sm:pl-3 sm:border-l border-[#E5E7EB] dark:border-[#2B3146] flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-[#11131A] dark:bg-[#252B3D] text-white flex items-center justify-center shrink-0">
              <User className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                People Analytics
              </div>
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">HR Story Workspace</div>
            </div>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-expanded={profileOpen}
              className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline focus-ring rounded px-1 py-1 whitespace-nowrap"
            >
              View profile
            </button>

            {profileOpen && (
              <div
                role="dialog"
                aria-label="Workspace profile"
                className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 shadow-xl space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                    Stayline Workspace
                  </span>
                  <button
                    type="button"
                    onClick={() => setProfileOpen(false)}
                    aria-label="Close profile details"
                    className="p-1 rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#252B3D] focus-ring"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                  Static HR story explorer running locally with no login, no server, and zero
                  browser storage.
                </p>
                <div className="rounded-xl bg-[#F9FAFB] dark:bg-[#202536] border border-[#E5E7EB] dark:border-[#2B3146] p-2.5 text-[11px] space-y-1 font-num">
                  <div className="flex justify-between">
                    <span className="text-[#4B5563] dark:text-[#9CA3AF]">Loaded rows:</span>
                    <span className="font-bold">{totalRecords.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4B5563] dark:text-[#9CA3AF]">Active slice:</span>
                    <span className="font-bold">{filteredRecords.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Inline Filters */}
      <div className="hidden lg:flex items-end gap-3 rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#1E2333] p-3.5">
        <div className="flex-1">{renderSelects(false)}</div>
        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] px-3.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#252B3D] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.97] transition-all focus-ring whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Upload Feedback Banner */}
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
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter employees"
            className="rounded-t-[20px] border-t border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#161923] p-5 pb-7 max-h-[84vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                Filter Workforce
              </h2>
              <button
                type="button"
                onClick={onReset}
                className="min-h-[44px] px-3 text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] focus-ring rounded-lg"
              >
                Reset all
              </button>
            </div>

            {renderSelects(true)}

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] py-2.5 text-sm font-semibold text-white active:scale-[0.98] focus-ring"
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
