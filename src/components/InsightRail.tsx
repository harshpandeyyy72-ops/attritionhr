import { ChevronDown, ChevronUp, UserCheck, UserMinus } from 'lucide-react';
import { useState } from 'react';
import type { FilterState, OverviewMetrics, StoryOutput } from '../types/hr';
import { formatFilterSummary } from '../utils/storyEngine';

interface InsightRailProps {
  filteredCount: number;
  totalCount: number;
  filters: FilterState;
  metrics: OverviewMetrics;
  story: StoryOutput;
}

export function InsightRailMobile({
  filteredCount,
  totalCount,
  filters,
  metrics,
  story,
}: InsightRailProps) {
  const [expanded, setExpanded] = useState(false);
  const filterSummary = formatFilterSummary(filters);

  return (
    <div
      data-testid="insight-rail-mobile"
      className="lg:hidden mx-3 mt-3 rounded-2xl glass-panel border px-4 py-2.5 shadow-xs"
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left focus-ring rounded-lg"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-num">
            <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()}
            </span>
            <span aria-hidden="true" className="text-[#4E5666] dark:text-[#B6BDCB]">·</span>
            <span className="font-semibold text-[#C2410C] dark:text-[#FB7A4B]">
              {metrics.attritionRate.toFixed(2)}% attrition
            </span>
          </div>
          <p className="text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] mt-0.5 truncate">
            {story.headline}
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#4E5666] dark:text-[#B6BDCB]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#4E5666] dark:text-[#B6BDCB]" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-[#E2DBD0] dark:border-[#31384C] space-y-2 text-xs">
          <p className="font-medium text-[#1E2330] dark:text-[#F4F0E8]">{story.headline}</p>
          <p className="text-[#4E5666] dark:text-[#B6BDCB]">
            <strong className="text-[#1E2330] dark:text-[#F4F0E8]">Filters:</strong> {filterSummary}
          </p>
        </div>
      )}
    </div>
  );
}

export function InsightRailDesktop({
  filteredCount,
  totalCount,
  filters,
  metrics,
  story,
}: InsightRailProps) {
  const filterSummary = formatFilterSummary(filters);

  return (
    <aside
      data-testid="insight-rail"
      aria-label="Insight Rail"
      className="hidden lg:block w-[320px] xl:w-[340px] shrink-0"
    >
      <div className="sticky top-28 rounded-2xl glass-panel border p-5 space-y-4 shadow-sm">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#0F766E] dark:text-[#2DD4BF]">
            Insight Rail
          </p>
          <p className="mt-1.5 text-sm font-semibold text-[#1E2330] dark:text-[#F4F0E8] font-num">
            Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} employees
          </p>
        </div>

        <div className="border-t border-[#E2DBD0] dark:border-[#31384C] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB7A4B]">
            Live Headline
          </p>
          <p className="font-display text-lg font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1.5 leading-snug">
            {story.headline}
          </p>
        </div>

        <div className="border-t border-[#E2DBD0] dark:border-[#31384C] pt-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#4E5666] dark:text-[#B6BDCB]">
            Active Scope
          </p>
          <p className="text-xs text-[#1E2330] dark:text-[#F4F0E8] mt-1.5 leading-relaxed">
            {filterSummary}
          </p>
        </div>

        <div className="border-t border-[#E2DBD0] dark:border-[#31384C] pt-4 grid grid-cols-2 gap-2.5 font-num">
          <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-sans text-[#C2410C] dark:text-[#FB7A4B]">
              <UserMinus className="h-3 w-3" aria-hidden="true" />
              Attrition
            </span>
            <span className="block text-lg font-semibold text-[#C2410C] dark:text-[#FB7A4B] mt-0.5">
              {metrics.attritionRate.toFixed(2)}%
            </span>
          </div>

          <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-sans text-[#0F766E] dark:text-[#2DD4BF]">
              <UserCheck className="h-3 w-3" aria-hidden="true" />
              Active
            </span>
            <span className="block text-lg font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-0.5">
              {metrics.activeEmployees.toLocaleString()}
            </span>
          </div>

          <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-3">
            <span className="block text-[11px] font-sans text-[#4E5666] dark:text-[#B6BDCB]">
              Voluntary
            </span>
            <span className="block text-lg font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-0.5">
              {metrics.voluntaryShare.toFixed(1)}%
            </span>
          </div>

          <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-3">
            <span className="block text-[11px] font-sans text-[#4E5666] dark:text-[#B6BDCB]">
              Leaver Tenure
            </span>
            <span className="block text-lg font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-0.5">
              {metrics.avgTenureLeavers.toFixed(2)}y
            </span>
          </div>
        </div>

        {story.actions.length > 0 && (
          <div className="border-t border-[#E2DBD0] dark:border-[#31384C] pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6314] dark:text-[#FBBF24]">
              First Focus
            </p>
            <p className="text-xs font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1">
              {story.actions[0].reason}
            </p>
            <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1 leading-relaxed">
              {story.actions[0].target}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
