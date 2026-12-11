import { AlertTriangle, Award, Download, FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { EmployeeRecord, StoryOutput } from '../../types/hr';
import {
  computeDeptBubbles,
  computeOvertimeWlbMatrix,
  computePayQuartilesByLevel,
  computeSimulationScenario,
  computeStrongPerformerPanel,
  computeTopWatchlistSegments,
} from '../../utils/analytics';
import { ChartCanvas } from '../ChartCanvas';

interface SlideCommonProps {
  filtered: EmployeeRecord[];
  reducedMotion: boolean;
  filterKey: string;
  isDark: boolean;
}

function SideNoteCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
          {title}
        </p>
        <p className="mt-2.5 text-sm text-[#1E2330] dark:text-[#F4F0E8] leading-relaxed">
          {children}
        </p>
      </div>
      <p className="mt-4 pt-3 border-t border-[#EFEAE0] dark:border-[#262C3D] text-xs text-[#4E5666] dark:text-[#B6BDCB]">
        Patterns reflect associations in the current slice, not proven causes.
      </p>
    </aside>
  );
}

/* ---------------- SLIDE 7: BALANCE ---------------- */
export function SlideBalance({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const { overtimeRows, wlbCols, cells } = computeOvertimeWlbMatrix(filtered);
  const bubbles = computeDeptBubbles(filtered);

  const cellStyle = (rate: number, headcount: number) => {
    if (headcount === 0) return 'bg-[#F7F4EC] dark:bg-[#262C3D] text-[#4E5666] dark:text-[#B6BDCB]';
    if (rate >= 38) return 'bg-[#C2410C] text-white';
    if (rate >= 28) return 'bg-[#D97742] text-white';
    if (rate >= 20) return 'bg-[#F2E0C4] dark:bg-[#6B4F24] text-[#1E2330] dark:text-[#FEF3C7]';
    return 'bg-[#E3F1EE] dark:bg-[#14433F] text-[#0F766E] dark:text-[#99F6E4]';
  };

  const minSat = bubbles.length ? Math.min(...bubbles.map((b) => b.avgSatisfaction)) : 2.5;
  const maxSat = bubbles.length ? Math.max(...bubbles.map((b) => b.avgSatisfaction)) : 3.8;
  const minMgr = bubbles.length ? Math.min(...bubbles.map((b) => b.avgManagerRating)) : 2.5;
  const maxMgr = bubbles.length ? Math.max(...bubbles.map((b) => b.avgManagerRating)) : 3.8;

  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';
  const gridCol = isDark ? '#262C3D' : '#EFEAE0';

  const bubbleConfig = {
    type: 'bubble',
    data: {
      datasets: bubbles.map((b) => ({
        label: b.department,
        data: [
          {
            x: Number(b.avgSatisfaction.toFixed(2)),
            y: Number(b.avgManagerRating.toFixed(2)),
            r: Math.max(6, Math.min(18, Math.sqrt(b.headcount) * 1.05)),
          },
        ],
        backgroundColor:
          b.attritionRate >= 30
            ? isDark
              ? 'rgba(251, 122, 75, 0.85)'
              : 'rgba(194, 65, 12, 0.82)'
            : b.attritionRate >= 23
              ? isDark
                ? 'rgba(251, 191, 36, 0.85)'
                : 'rgba(183, 121, 31, 0.82)'
              : isDark
                ? 'rgba(45, 212, 191, 0.85)'
                : 'rgba(15, 118, 110, 0.82)',
        borderColor: isDark ? '#1E2331' : '#FFFFFF',
        borderWidth: 1.5,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 360 },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 10, color: textCol, font: { size: 11 } },
        },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const b = bubbles[ctx.datasetIndex];
              if (!b) return '';
              return ` ${b.department}: Sat ${b.avgSatisfaction.toFixed(2)}, Mgr ${b.avgManagerRating.toFixed(2)} · ${b.attritionRate.toFixed(1)}% (${b.headcount})`;
            },
          },
        },
      },
      scales: {
        x: {
          title: { display: true, text: 'Avg Job Satisfaction (1–5)', color: mutedCol },
          min: Number(Math.max(1, minSat - 0.14).toFixed(2)),
          max: Number(Math.min(5, maxSat + 0.14).toFixed(2)),
          grid: { color: gridCol },
          ticks: { color: mutedCol },
        },
        y: {
          title: { display: true, text: 'Avg Manager Rating (1–5)', color: mutedCol },
          min: Number(Math.max(1, minMgr - 0.14).toFixed(2)),
          max: Number(Math.min(5, maxMgr + 0.14).toFixed(2)),
          grid: { color: gridCol },
          ticks: { color: mutedCol },
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-6 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
        <h3 className="font-display text-base font-semibold text-[#1E2330] dark:text-[#F4F0E8] mb-1">
          Overtime × Work-Life Balance Matrix
        </h3>
        <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mb-3">
          Attrition rate by overtime status and WLB score (1 = poor, 5 = strong).
        </p>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1.5 text-xs font-num">
            <thead>
              <tr>
                <th className="text-left font-sans font-medium text-[#4E5666] dark:text-[#B6BDCB] pb-1">
                  Overtime
                </th>
                {wlbCols.map((w) => (
                  <th key={w} className="text-center font-sans font-medium text-[#1E2330] dark:text-[#F4F0E8] pb-1">
                    WLB {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overtimeRows.map((ot) => (
                <tr key={ot}>
                  <td className="font-sans font-semibold text-[#1E2330] dark:text-[#F4F0E8] pr-2">
                    Overtime: {ot}
                  </td>
                  {wlbCols.map((w) => {
                    const cell = cells.find((c) => c.row === ot && c.col === w);
                    if (!cell || cell.headcount === 0) {
                      return (
                        <td
                          key={w}
                          className="rounded-lg bg-[#F7F4EC] dark:bg-[#262C3D] p-2.5 text-center text-[#4E5666] dark:text-[#B6BDCB]"
                        >
                          —
                        </td>
                      );
                    }
                    return (
                      <td
                        key={w}
                        className={`rounded-lg p-2 text-center ${cellStyle(cell.attritionRate, cell.headcount)}`}
                      >
                        <div className="font-semibold">{cell.attritionRate.toFixed(1)}%</div>
                        <div className="text-[11px] opacity-90">
                          {cell.exits}/{cell.headcount}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
        <h3 className="font-display text-base font-semibold text-[#1E2330] dark:text-[#F4F0E8] mb-1">
          Satisfaction vs Manager Rating by Department
        </h3>
        <ChartCanvas
          config={bubbleConfig}
          deps={[filterKey, reducedMotion, isDark]}
          ariaLabel="Bubble chart of satisfaction against manager rating by department"
          summaryText="Bubble size reflects headcount; color signals attrition level (teal lower, gold mid, terracotta higher)."
          tableData={{
            columns: [
              { header: 'Department' },
              { header: 'Avg Satisfaction', align: 'right' },
              { header: 'Avg Manager Rating', align: 'right' },
              { header: 'Headcount', align: 'right' },
              { header: 'Attrition Rate', align: 'right' },
            ],
            rows: bubbles.map((b) => [
              b.department,
              b.avgSatisfaction.toFixed(2),
              b.avgManagerRating.toFixed(2),
              b.headcount,
              `${b.attritionRate.toFixed(1)}%`,
            ]),
          }}
          heightClass="h-[245px] sm:h-[265px]"
        />
      </div>
    </div>
  );
}

/* ---------------- SLIDE 8: PAY ---------------- */
export function SlidePay({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const rows = computePayQuartilesByLevel(filtered);
  const levels = Array.from(new Set(rows.map((r) => r.jobLevel)));
  const quartiles = ['Q1 (Lowest)', 'Q2', 'Q3', 'Q4 (Highest)'] as const;

  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';
  const gridCol = isDark ? '#262C3D' : '#EFEAE0';
  const qColors = isDark
    ? ['#FB7A4B', '#F59E0B', '#D97706', '#2DD4BF']
    : ['#C2410C', '#D97742', '#B7791F', '#0F766E'];

  const chartConfig = {
    type: 'bar',
    data: {
      labels: levels,
      datasets: quartiles.map((q, idx) => ({
        label: q,
        data: levels.map((lvl) => {
          const found = rows.find((r) => r.jobLevel === lvl && r.quartile === q);
          return found ? Number(found.attritionRate.toFixed(2)) : 0;
        }),
        backgroundColor: qColors[idx],
        borderRadius: 4,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 350, easing: 'easeOutQuart' },
      plugins: {
        legend: { position: 'bottom', labels: { color: textCol, boxWidth: 12 } },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const lvl = levels[ctx.dataIndex];
              const q = quartiles[ctx.datasetIndex];
              const found = rows.find((r) => r.jobLevel === lvl && r.quartile === q);
              return found
                ? ` ${q}: ${found.attritionRate.toFixed(2)}% (median ₹${found.medianCtc.toFixed(1)}L · ${found.exits}/${found.headcount})`
                : '';
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: 50,
          grid: { color: gridCol },
          ticks: { color: mutedCol, callback: (v: number) => `${v}%` },
        },
        x: { grid: { display: false }, ticks: { color: textCol } },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-8 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
        <ChartCanvas
          config={chartConfig}
          deps={[filterKey, reducedMotion, isDark]}
          ariaLabel="Attrition rate by pay quartile within each job level"
          summaryText="Employees in the lowest pay quartile (Q1) consistently exit at higher rates than top-quartile peers (Q4) at the same level."
          tableData={{
            columns: [
              { header: 'Job Level' },
              { header: 'Pay Quartile' },
              { header: 'Median CTC (L)', align: 'right' },
              { header: 'Exits', align: 'right' },
              { header: 'Headcount', align: 'right' },
              { header: 'Attrition Rate', align: 'right' },
            ],
            rows: rows.map((r) => [
              r.jobLevel,
              r.quartile,
              `₹${r.medianCtc.toFixed(1)}L`,
              r.exits,
              r.headcount,
              `${r.attritionRate.toFixed(2)}%`,
            ]),
          }}
          heightClass="h-[275px] sm:h-[305px]"
        />
      </div>

      <div className="lg:col-span-4 flex">
        <SideNoteCard title="Compensation Signal">
          Comparing peers within the same Job Level isolates pay positioning from seniority. Lower-quartile pay bands are consistently associated with elevated exits, reinforcing &ldquo;Better pay&rdquo; as a primary departure theme.
        </SideNoteCard>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 9: PROTECT ---------------- */
export function SlideProtect({ filtered }: SlideCommonProps) {
  const panel = computeStrongPerformerPanel(filtered);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-9 space-y-4">
        {panel.smallSample && (
          <div
            role="status"
            className="rounded-2xl border border-[#B7791F]/40 bg-[#FDF8EC] dark:bg-[#2F2514] px-4 py-3 text-sm text-[#784B0A] dark:text-[#FDE68A] flex items-center gap-2"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Small-sample warning: fewer than 10 strong-performer exits ({panel.exits} recorded) in this selection.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
              Strong Performer Headcount
            </p>
            <p className="font-num text-4xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-2">
              {panel.headcount.toLocaleString()}
            </p>
            <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-2">Ratings 4 and 5</p>
          </div>

          <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-[#C2410C] dark:text-[#FB7A4B]">
              Strong Performer Exits
            </p>
            <p className="font-num text-4xl font-semibold text-[#C2410C] dark:text-[#FB7A4B] mt-2">
              {panel.exits.toLocaleString()}
            </p>
            <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-2">Top-rated talent departing</p>
          </div>

          <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#9A6314] dark:text-[#FBBF24]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Attrition Rate
            </p>
            <p className="font-num text-4xl font-semibold text-[#9A6314] dark:text-[#FBBF24] mt-2">
              {panel.attritionRate.toFixed(2)}%
            </p>
            <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-2">Share of 4–5 rated exiting</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
          <h3 className="font-display text-lg font-semibold text-[#1E2330] dark:text-[#F4F0E8] mb-3">
            Top Three Exit Reasons Among Strong Performers
          </h3>
          {panel.topReasons.length === 0 ? (
            <p className="text-sm text-[#4E5666] dark:text-[#B6BDCB]">
              No strong-performer exits in the current filter slice.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {panel.topReasons.map((r, idx) => (
                <div
                  key={r.reason}
                  className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] p-4"
                >
                  <p className="text-xs font-semibold text-[#9A6314] dark:text-[#FBBF24]">
                    Rank {idx + 1}
                  </p>
                  <p className="font-display text-xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1">
                    {r.reason}
                  </p>
                  <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-2 font-num">
                    {r.count} exits ({r.share.toFixed(1)}%)
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-3 flex">
        <SideNoteCard title="Why Protect Matters">
          Losing employees rated 4 or 5 carries outsized institutional knowledge cost. Targeted retention conversations with high performers should focus directly on their top three cited reasons.
        </SideNoteCard>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 10: ACT ---------------- */
interface SlideActProps {
  story: StoryOutput;
  reducedMotion: boolean;
  filterKey: string;
}

export function SlideAct({ story, reducedMotion, filterKey }: SlideActProps) {
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !cardsRef.current || !window.gsap) return;
    const items = cardsRef.current.querySelectorAll('.story-card-item');
    window.gsap.fromTo(
      items,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.36, stagger: 0.14, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [filterKey, reducedMotion]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB7A4B]">
          Headline Finding
        </p>
        <p className="font-display text-xl sm:text-2xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1.5 leading-snug">
          {story.headline}
        </p>
      </div>

      <div ref={cardsRef} className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="story-card-item rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
            Context
          </p>
          <p className="text-sm text-[#1E2330] dark:text-[#F4F0E8] mt-2.5 leading-relaxed">
            {story.context}
          </p>
        </div>

        <div className="story-card-item rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6314] dark:text-[#FBBF24]">
            Insight
          </p>
          <p className="text-sm text-[#1E2330] dark:text-[#F4F0E8] mt-2.5 leading-relaxed">
            {story.insight}
          </p>
        </div>

        <div className="story-card-item rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB7A4B]">
            Recommended Action
          </p>
          <div className="mt-2.5 space-y-3">
            {story.actions.slice(0, 2).map((act) => (
              <div
                key={act.reason}
                className="border-b last:border-b-0 border-[#EFEAE0] dark:border-[#262C3D] pb-2.5 last:pb-0"
              >
                <p className="text-xs font-semibold text-[#1E2330] dark:text-[#F4F0E8]">
                  {act.reason}{' '}
                  <span className="font-normal text-[#4E5666] dark:text-[#B6BDCB]">
                    · {act.shareLabel}
                  </span>
                </p>
                <p className="text-xs text-[#1E2330] dark:text-[#F4F0E8] mt-1 leading-relaxed">
                  {act.recommendation}
                </p>
                <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] mt-1">
                  {act.target}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 11: SIMULATE ---------------- */
export function SlideSimulate({ filtered }: SlideCommonProps) {
  const departments = Array.from(new Set(filtered.map((r) => r.Department))).sort();
  const [segment, setSegment] = useState<string>('All');
  const [reductionPct, setReductionPct] = useState<number>(25);
  const [replacementCost, setReplacementCost] = useState<number>(250000);

  const activeSegment = segment !== 'All' && !departments.includes(segment) ? 'All' : segment;
  const sim = computeSimulationScenario(filtered, activeSegment, reductionPct, replacementCost);

  const formatInr = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${Math.round(val).toLocaleString('en-IN')}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-5 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 space-y-5">
        <div>
          <label
            htmlFor="sim-segment"
            className="block text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8] mb-1.5"
          >
            Target segment
          </label>
          <select
            id="sim-segment"
            value={activeSegment}
            onChange={(e) => setSegment(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 py-2 text-sm text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
          >
            <option value="All">All Filtered Employees</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="sim-reduction" className="text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8]">
              Target attrition reduction
            </label>
            <span className="font-num text-lg font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              {reductionPct}%
            </span>
          </div>
          <input
            id="sim-reduction"
            type="range"
            min={5}
            max={60}
            step={5}
            value={reductionPct}
            onChange={(e) => setReductionPct(Number(e.target.value))}
            className="w-full editorial-range focus-ring"
          />
          <div className="flex justify-between text-[11px] text-[#4E5666] dark:text-[#B6BDCB] mt-1 font-num">
            <span>5%</span>
            <span>25% default</span>
            <span>60%</span>
          </div>
        </div>

        <div>
          <label htmlFor="sim-cost" className="block text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8] mb-1.5">
            Estimated replacement cost per exit (INR)
          </label>
          <input
            id="sim-cost"
            type="number"
            min={10000}
            step={10000}
            value={replacementCost}
            onChange={(e) => setReplacementCost(Math.max(0, Number(e.target.value) || 0))}
            className="w-full min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 py-2 text-sm text-[#1E2330] dark:text-[#F4F0E8] font-num focus-ring"
          />
          <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1">
            Default ₹2,50,000 covers recruiting, onboarding, and ramp time.
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6314] dark:text-[#FBBF24]">
            Scenario Estimate · {sim.segment}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 font-num">
            <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] p-4">
              <p className="text-xs font-sans text-[#4E5666] dark:text-[#B6BDCB]">Exits Avoided (Est.)</p>
              <p className="text-3xl font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-1">
                {sim.exitsAvoided}
              </p>
              <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1">
                From {sim.currentExits} to {sim.projectedExits}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] p-4">
              <p className="text-xs font-sans text-[#4E5666] dark:text-[#B6BDCB]">Projected Rate</p>
              <p className="text-3xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1">
                {sim.projectedRate.toFixed(2)}%
              </p>
              <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1">
                From {sim.currentRate.toFixed(2)}%
              </p>
            </div>

            <div className="rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] p-4">
              <p className="text-xs font-sans text-[#4E5666] dark:text-[#B6BDCB]">Estimated Saving</p>
              <p className="text-3xl font-semibold text-[#9A6314] dark:text-[#FBBF24] mt-1">
                {formatInr(sim.estimatedSavingInr)}
              </p>
              <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1">
                {sim.exactAvoided.toFixed(1)} × ₹{replacementCost.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#F7F4EC] dark:bg-[#181C27] px-4 py-3 text-xs text-[#4E5666] dark:text-[#B6BDCB] leading-relaxed">
          Scenario estimate only — not a guaranteed saving. Projections assume a proportional reduction across current exit patterns and depend on execution quality.
        </p>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 12: WATCHLIST ---------------- */
interface SlideWatchlistProps extends SlideCommonProps {
  onDownloadCsv: () => void;
  onDownloadPdf: () => void;
}

export function SlideWatchlist({ filtered, onDownloadCsv, onDownloadPdf }: SlideWatchlistProps) {
  const segments = computeTopWatchlistSegments(filtered, 10);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB]">
          Aggregated segments only (Department × Job Level × Location). Individual records are never displayed.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onDownloadCsv}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#0F766E] dark:border-[#2DD4BF] bg-[#FFFFFF] dark:bg-[#1E2331] text-xs sm:text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#F3FAF8] dark:hover:bg-[#15302E] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download filtered data (CSV)
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] dark:bg-[#14B8A6] text-xs sm:text-sm font-medium text-white dark:text-[#0E1717] hover:bg-[#0D625B] dark:hover:bg-[#2DD4BF] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Download story as PDF
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-4">
        {segments.length === 0 ? (
          <p className="text-sm text-[#4E5666] dark:text-[#B6BDCB] py-12 text-center">
            No exiting segments match the current filters.
          </p>
        ) : (
          <>
            <div className="sm:hidden divide-y divide-[#EFEAE0] dark:divide-[#262C3D] font-num">
              {segments.map((seg, idx) => (
                <div
                  key={`${seg.department}-${seg.jobLevel}-${seg.location}`}
                  className="py-2.5 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="font-sans">
                    <p className="font-semibold text-[#1E2330] dark:text-[#F4F0E8]">
                      {idx + 1}. {seg.department} · {seg.jobLevel}
                    </p>
                    <p className="text-[#4E5666] dark:text-[#B6BDCB] mt-0.5">
                      {seg.location} · {seg.topReason}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-[#C2410C] dark:text-[#FB7A4B]">
                      {seg.attritionRate.toFixed(1)}%
                      {seg.smallSample && (
                        <span className="ml-1 text-[10px] text-[#9A6314] dark:text-[#FBBF24]">(small n)</span>
                      )}
                    </p>
                    <p className="text-[#4E5666] dark:text-[#B6BDCB]">
                      {seg.exits}/{seg.headcount}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E2DBD0] dark:border-[#31384C] text-[#4E5666] dark:text-[#B6BDCB]">
                    <th className="pb-2 font-medium">#</th>
                    <th className="pb-2 font-medium">Department</th>
                    <th className="pb-2 font-medium">Job Level</th>
                    <th className="pb-2 font-medium">Location</th>
                    <th className="pb-2 font-medium text-right">Exits / Total</th>
                    <th className="pb-2 font-medium text-right">Rate</th>
                    <th className="pb-2 font-medium pl-4">Top Exit Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#262C3D]">
                  {segments.map((seg, idx) => (
                    <tr key={`${seg.department}-${seg.jobLevel}-${seg.location}`}>
                      <td className="py-2 font-num text-[#4E5666] dark:text-[#B6BDCB]">{idx + 1}</td>
                      <td className="py-2 font-medium text-[#1E2330] dark:text-[#F4F0E8]">
                        {seg.department}
                      </td>
                      <td className="py-2 text-[#1E2330] dark:text-[#F4F0E8]">{seg.jobLevel}</td>
                      <td className="py-2 text-[#1E2330] dark:text-[#F4F0E8]">{seg.location}</td>
                      <td className="py-2 text-right font-num text-[#4E5666] dark:text-[#B6BDCB]">
                        {seg.exits} / {seg.headcount}
                      </td>
                      <td className="py-2 text-right font-num font-semibold text-[#C2410C] dark:text-[#FB7A4B]">
                        {seg.attritionRate.toFixed(1)}%
                        {seg.smallSample && (
                          <span className="ml-1 text-[11px] font-normal text-[#9A6314] dark:text-[#FBBF24]">
                            (small n)
                          </span>
                        )}
                      </td>
                      <td className="py-2 pl-4 text-[#1E2330] dark:text-[#F4F0E8]">{seg.topReason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
