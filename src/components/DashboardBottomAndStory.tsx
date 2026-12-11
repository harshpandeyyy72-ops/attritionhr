import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { EmployeeRecord, FilterState, OverviewMetrics, StoryOutput } from '../types/hr';
import {
  computeDeptBubbles,
  computeJobSatisfactionStrip,
  computeOvertimeWlbMatrix,
  computePayQuartilesByLevel,
  computeSimulationScenario,
  computeTopWatchlistSegments,
} from '../utils/analytics';
import { formatFilterSummary } from '../utils/storyEngine';
import { ChartCanvas } from './ChartCanvas';

/* ---------------- 5. MOOD & RATING STRIP (JOB SATISFACTION 1 TO 5) ---------------- */
function SatisfactionFaceIcon({ level, isDark }: { level: number; isDark: boolean }) {
  // Light-to-dark progression across levels 1 to 5
  const lightShades = ['#E5E7EB', '#D1D5DB', '#9CA3AF', '#4B5563', '#111827'];
  const darkShades = ['#E5E7EB', '#D1D5DB', '#9CA3AF', '#6B7280', '#374151'];
  const bg = isDark ? darkShades[level - 1] : lightShades[level - 1];
  const stroke = level >= 4 && !isDark ? '#FFFFFF' : '#111827';

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="14" fill={bg} />
      <circle cx="11.5" cy="13" r="1.5" fill={stroke} />
      <circle cx="20.5" cy="13" r="1.5" fill={stroke} />
      {level === 1 && (
        <path
          d="M11 21.5 Q16 17.5 21 21.5"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {level === 2 && (
        <path
          d="M11.5 20.5 Q16 18.5 20.5 20.5"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {level === 3 && (
        <line
          x1="11.5"
          y1="19.5"
          x2="20.5"
          y2="19.5"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {level === 4 && (
        <path
          d="M11.5 18.5 Q16 21.5 20.5 18.5"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {level === 5 && (
        <path
          d="M10.5 18 Q16 23 21.5 18"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function MoodSatisfactionStrip({
  filtered,
  isDark,
}: {
  filtered: EmployeeRecord[];
  isDark: boolean;
}) {
  const items = computeJobSatisfactionStrip(filtered);

  return (
    <section
      aria-label="Attrition by Job Satisfaction"
      className="dashboard-card rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 sm:p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
          Job Satisfaction rating strip
        </h2>
        <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          Attrition rate across satisfaction levels 1 to 5 (light to dark)
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {items.map((item) => (
          <div
            key={item.level}
            className="rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] p-3 flex items-center gap-3"
          >
            <SatisfactionFaceIcon level={item.level} isDark={isDark} />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#4B5563] dark:text-[#9CA3AF] truncate">
                {item.level} · {item.label}
              </div>
              <div className="font-num text-base font-bold text-[#111827] dark:text-[#F9FAFB] leading-tight mt-0.5">
                {item.attritionRate.toFixed(1)}%
              </div>
              <div className="font-num text-[10px] text-[#4B5563] dark:text-[#9CA3AF]">
                {item.exits}/{item.headcount}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- 6. WATCHLIST CAROUSEL (TOP 10 RISK SEGMENTS) ---------------- */
export function WatchlistCarousel({ filtered }: { filtered: EmployeeRecord[] }) {
  const segments = computeTopWatchlistSegments(filtered, 10);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 280, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Top 10 risk segments"
      className="dashboard-card rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 sm:p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            Top 10 risk segments
          </h2>
          <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            Aggregated segments only (Department × Job Level × Location) — no individual records
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll segments left"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#2B3146] active:scale-[0.97] transition-all focus-ring"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll segments right"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#2B3146] active:scale-[0.97] transition-all focus-ring"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {segments.length === 0 ? (
        <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] py-4">
          No segments with exits match the current filter slice.
        </p>
      ) : (
        <div
          ref={trackRef}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1"
        >
          {segments.map((seg, idx) => (
            <article
              key={`${seg.department}-${seg.jobLevel}-${seg.location}`}
              className="snap-start shrink-0 w-[235px] sm:w-[248px] rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                    Segment #{idx + 1}
                  </div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug mt-0.5">
                    {seg.department} · {seg.jobLevel}
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">{seg.location}</p>
                </div>
                <span className="font-num text-sm font-extrabold text-[#C2410C] dark:text-[#FB7A4B] shrink-0">
                  {seg.attritionRate.toFixed(1)}%
                </span>
              </div>

              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#2B3146] flex items-center justify-between text-[11px]">
                <span className="text-[#4B5563] dark:text-[#9CA3AF] truncate pr-2">
                  {seg.topReason}
                </span>
                <span className="font-num font-semibold text-[#111827] dark:text-[#F9FAFB] shrink-0">
                  {seg.exits}/{seg.headcount}
                  {seg.smallSample ? ' (<10)' : ''}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- DEEP-DIVE WORKSPACE (PAY QUARTILES, BALANCE & CLIMATE, SIMULATOR) ---------------- */
export function DeepDiveTabs({
  filtered,
  reducedMotion,
  filterKey,
  isDark,
}: {
  filtered: EmployeeRecord[];
  reducedMotion: boolean;
  filterKey: string;
  isDark: boolean;
}) {
  const [tab, setTab] = useState<'pay' | 'balance' | 'simulate'>('pay');
  const [simDept, setSimDept] = useState<string>('All');
  const [reductionPct, setReductionPct] = useState<number>(20);
  const [costPerExit, setCostPerExit] = useState<number>(250000);

  const quartiles = computePayQuartilesByLevel(filtered);
  const levels = Array.from(new Set(quartiles.map((q) => q.jobLevel)));
  const quartileOrder: Array<'Q1 (Lowest)' | 'Q2' | 'Q3' | 'Q4 (Highest)'> = [
    'Q1 (Lowest)',
    'Q2',
    'Q3',
    'Q4 (Highest)',
  ];

  const { overtimeRows, wlbCols, cells } = computeOvertimeWlbMatrix(filtered);
  const bubbles = computeDeptBubbles(filtered);

  const availableDepts = Array.from(new Set(filtered.map((r) => r.Department))).sort();
  const activeSimDept = simDept === 'All' || availableDepts.includes(simDept) ? simDept : 'All';
  const sim = computeSimulationScenario(filtered, activeSimDept, reductionPct, costPerExit);

  const textCol = isDark ? '#F9FAFB' : '#111827';
  const mutedCol = isDark ? '#9CA3AF' : '#4B5563';
  const gridCol = isDark ? '#252B3D' : '#F3F4F6';

  const payColors = ['#7C3AED', '#4B5563', '#9CA3AF', '#0F766E'];
  const payConfig = {
    type: 'bar',
    data: {
      labels: levels,
      datasets: quartileOrder.map((qName, qi) => ({
        label: qName,
        data: levels.map((lvl) => {
          const match = quartiles.find((r) => r.jobLevel === lvl && r.quartile === qName);
          return match ? Number(match.attritionRate.toFixed(1)) : 0;
        }),
        backgroundColor: payColors[qi],
        borderRadius: 5,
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
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: textCol, font: { size: 11 } } },
        y: {
          beginAtZero: true,
          grid: { color: gridCol },
          ticks: { color: mutedCol, font: { size: 11 }, callback: (v: number) => `${v}%` },
        },
      },
    },
  };

  const minSat = bubbles.length ? Math.min(...bubbles.map((b) => b.avgSatisfaction)) : 2.5;
  const maxSat = bubbles.length ? Math.max(...bubbles.map((b) => b.avgSatisfaction)) : 3.8;
  const minMgr = bubbles.length ? Math.min(...bubbles.map((b) => b.avgManagerRating)) : 2.5;
  const maxMgr = bubbles.length ? Math.max(...bubbles.map((b) => b.avgManagerRating)) : 3.8;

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
            ? 'rgba(194, 65, 12, 0.82)'
            : b.attritionRate >= 23
              ? 'rgba(124, 58, 237, 0.8)'
              : 'rgba(15, 118, 110, 0.82)',
        borderColor: isDark ? '#1A1E2C' : '#FFFFFF',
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

  const otCellColor = (rate: number, headcount: number) => {
    if (headcount === 0) return 'bg-[#F3F4F6] dark:bg-[#202536] text-[#6B7280]';
    if (rate >= 38) return 'bg-[#C2410C] text-white';
    if (rate >= 28) return 'bg-[#7C3AED] text-white';
    if (rate >= 20) return 'bg-[#EDE9FE] dark:bg-[#3B2A6E] text-[#3B0764] dark:text-[#EDE9FE]';
    return 'bg-[#E6F4F1] dark:bg-[#133B37] text-[#0F766E] dark:text-[#99F6E4]';
  };

  return (
    <section
      aria-label="Additional analysis tools"
      className="dashboard-card rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 sm:p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            Deeper Workforce Views
          </h2>
          <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            Pay quartiles, overtime × balance matrix, and retention scenario simulator
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Additional analysis views"
          className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F3F4F6] dark:bg-[#202536] p-1 max-w-full"
        >
          {(
            [
              { id: 'pay', label: 'Pay Quartiles' },
              { id: 'balance', label: 'Balance & Climate' },
              { id: 'simulate', label: 'Retention Simulator' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors focus-ring whitespace-nowrap ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#1A1E2C] text-[#7C3AED] dark:text-[#A78BFA] shadow-xs'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'pay' && (
        <ChartCanvas
          config={payConfig}
          deps={[filterKey, reducedMotion, isDark]}
          ariaLabel="Attrition rate by pay quartile within each job level"
          heightClass="h-[240px]"
          summaryText="Compares attrition across CTC quartiles computed within each Job Level."
          tableData={{
            columns: [
              { header: 'Level', align: 'left' },
              { header: 'Quartile', align: 'left' },
              { header: 'Median CTC', align: 'right' },
              { header: 'Rate', align: 'right' },
            ],
            rows: quartiles.map((q) => [
              q.jobLevel,
              q.quartile,
              `₹${q.medianCtc.toFixed(1)}L`,
              `${q.attritionRate.toFixed(1)}%`,
            ]),
          }}
        />
      )}

      {tab === 'balance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5">
            <h3 className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB] mb-2">
              Overtime × Work-Life Balance (1–5)
            </h3>
            <table className="w-full border-separate border-spacing-1 text-xs">
              <thead>
                <tr className="text-[#4B5563] dark:text-[#9CA3AF]">
                  <th className="text-left pb-1">Overtime</th>
                  {wlbCols.map((c) => (
                    <th key={c} className="text-center pb-1">
                      WLB {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overtimeRows.map((ot) => (
                  <tr key={ot}>
                    <td className="font-semibold text-[#111827] dark:text-[#F9FAFB] pr-2">
                      {ot}
                    </td>
                    {wlbCols.map((wlb) => {
                      const cell = cells.find((c) => c.row === ot && c.col === wlb);
                      if (!cell || cell.headcount === 0) {
                        return (
                          <td
                            key={wlb}
                            className="rounded-lg bg-[#F3F4F6] dark:bg-[#202536] p-1.5 text-center font-num"
                          >
                            —
                          </td>
                        );
                      }
                      return (
                        <td
                          key={wlb}
                          className={`rounded-lg p-1.5 text-center font-num ${otCellColor(
                            cell.attritionRate,
                            cell.headcount,
                          )}`}
                        >
                          <div className="font-bold text-[11px]">{cell.attritionRate.toFixed(0)}%</div>
                          <div className="text-[10px] opacity-85">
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
          <div className="lg:col-span-7">
            <ChartCanvas
              config={bubbleConfig}
              deps={[filterKey, reducedMotion, isDark]}
              ariaLabel="Department satisfaction vs manager rating bubble chart"
              heightClass="h-[225px]"
              summaryText="Bubble size reflects department headcount; color indicates attrition intensity."
            />
          </div>
        </div>
      )}

      {tab === 'simulate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 space-y-3">
            <div>
              <label
                htmlFor="sim-dept-select"
                className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] mb-1"
              >
                Target segment
              </label>
              <select
                id="sim-dept-select"
                value={activeSimDept}
                onChange={(e) => setSimDept(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-3 text-xs text-[#111827] dark:text-[#F9FAFB] focus-ring"
              >
                <option value="All">All Filtered Employees</option>
                {availableDepts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="sim-pct-slider" className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Target exit reduction
                </label>
                <span className="font-num font-bold text-[#7C3AED] dark:text-[#A78BFA]">
                  {reductionPct}%
                </span>
              </div>
              <input
                id="sim-pct-slider"
                type="range"
                min={5}
                max={50}
                step={5}
                value={reductionPct}
                onChange={(e) => setReductionPct(Number(e.target.value))}
                className="editorial-range w-full"
              />
            </div>

            <div>
              <label
                htmlFor="sim-cost-input"
                className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] mb-1"
              >
                Estimated replacement cost per exit (INR)
              </label>
              <input
                id="sim-cost-input"
                type="number"
                min={50000}
                step={25000}
                value={costPerExit}
                onChange={(e) => setCostPerExit(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-3 text-xs font-num text-[#111827] dark:text-[#F9FAFB] focus-ring"
              />
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] p-3.5">
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Projected Exits Avoided</div>
              <div className="font-num text-2xl font-bold text-[#0F766E] dark:text-[#2DD4BF] mt-1">
                {sim.exitsAvoided}
              </div>
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5 font-num">
                From {sim.currentExits} to {sim.projectedExits}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] p-3.5">
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Projected Attrition Rate</div>
              <div className="font-num text-2xl font-bold text-[#7C3AED] dark:text-[#A78BFA] mt-1">
                {sim.projectedRate.toFixed(2)}%
              </div>
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5 font-num">
                Down from {sim.currentRate.toFixed(2)}%
              </div>
            </div>
            <div className="col-span-2 rounded-2xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] p-3.5">
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
                Estimated Replacement Cost Saved
              </div>
              <div className="font-num text-xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
                ₹{(sim.estimatedSavingInr / 100000).toFixed(2)} Lakh
              </div>
              <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
                Directional planning estimate only; not a financial guarantee.
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- 7. RIGHT PANEL: STORY CARD ---------------- */
interface RightStoryPanelProps {
  story: StoryOutput;
  filters: FilterState;
  metrics: OverviewMetrics;
  onDownloadCsv: () => void;
  onDownloadPdf: () => void;
}

export function RightStoryPanel({
  story,
  filters,
  metrics,
  onDownloadCsv,
  onDownloadPdf,
}: RightStoryPanelProps) {
  return (
    <aside
      aria-label="Story card"
      className="w-full lg:w-[340px] xl:w-[360px] shrink-0 lg:sticky lg:top-6 rounded-[20px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#1E2333] p-5 flex flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#2B3146]">
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-xl bg-[#7C3AED] text-white inline-flex items-center justify-center">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] leading-none">
                Attrition Story
              </h2>
              <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
                Live narrative for current slice
              </p>
            </div>
          </div>
          <span className="font-num text-xs font-bold text-[#7C3AED] dark:text-[#A78BFA]">
            {metrics.attritionRate.toFixed(1)}%
          </span>
        </div>

        {/* Headline Finding */}
        <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#161923] border border-[#E5E7EB] dark:border-[#2B3146] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C3AED] dark:text-[#A78BFA]">
            Headline Finding
          </p>
          <p className="mt-1 text-sm font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug">
            {story.headline}
          </p>
          <p className="mt-2 text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
            Scope: {formatFilterSummary(filters)}
          </p>
        </div>

        {/* Context */}
        <div className="space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Context
          </h3>
          <p className="text-xs text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
            {story.context}
          </p>
        </div>

        {/* Insight */}
        <div className="space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#C2410C] dark:text-[#FB7A4B]">
            Insight
          </h3>
          <p className="text-xs text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
            {story.insight}
          </p>
        </div>

        {/* Recommended Action */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#7C3AED] dark:text-[#A78BFA]">
            Recommended Action
          </h3>
          <div className="space-y-2">
            {story.actions.map((act, idx) => (
              <div
                key={act.reason}
                className="rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#161923] p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {idx + 1}. {act.reason}
                  </span>
                  <span className="text-[10px] font-num text-[#4B5563] dark:text-[#9CA3AF]">
                    {act.shareLabel}
                  </span>
                </div>
                <p className="text-xs text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
                  {act.recommendation}
                </p>
                <p className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                  {act.target}
                </p>
              </div>
            ))}
            {story.actions.length === 0 && (
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                Adjust filters to view recommended HR actions.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Downloads */}
      <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#2B3146] space-y-2">
        <button
          type="button"
          onClick={onDownloadCsv}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#161923] px-4 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#252B3D] active:scale-[0.98] transition-all focus-ring"
        >
          <Download className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" aria-hidden="true" />
          <span>Download filtered data (CSV)</span>
        </button>

        <button
          type="button"
          onClick={onDownloadPdf}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] px-4 py-2.5 text-xs font-semibold text-white active:scale-[0.98] transition-all focus-ring"
        >
          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Download story as PDF</span>
        </button>
      </div>
    </aside>
  );
}
