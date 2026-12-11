import { AlertTriangle, Award } from 'lucide-react';
import { useState } from 'react';
import type { DriverKey, EmployeeRecord, OverviewMetrics } from '../types/hr';
import {
  computeDeptLevelHeatmap,
  computeDriverStats,
  computeExitReasons,
  computeGroupAttrition,
  computeMonthlyExits,
  computeStrongPerformerPanel,
} from '../utils/analytics';
import { ChartCanvas } from './ChartCanvas';
import { CountUpNumber } from './CountUpNumber';

interface KpiBlackRowProps {
  metrics: OverviewMetrics;
  filteredCount: number;
  totalCount: number;
  reducedMotion: boolean;
}

export function KpiBlackRow({
  metrics,
  filteredCount,
  totalCount,
  reducedMotion,
}: KpiBlackRowProps) {
  const tileBase =
    'dashboard-card relative overflow-hidden rounded-[18px] bg-[#11131A] dark:bg-[#090B10] border border-[#232736] px-4 py-4 flex flex-col justify-between text-white';

  return (
    <section aria-label="Key workforce metrics" className="space-y-2.5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {/* 1. Headcount */}
        <div className={tileBase}>
          <span className="text-xs font-medium text-[#9CA3AF]">Headcount</span>
          <div className="mt-2">
            <p className="font-num text-2xl sm:text-3xl font-bold tracking-tight text-white">
              <CountUpNumber value={metrics.headcount} reducedMotion={reducedMotion} />
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">
              <span className="text-[#2DD4BF] font-medium">
                {metrics.activeEmployees.toLocaleString()} active
              </span>
            </p>
          </div>
        </div>

        {/* 2. Exits */}
        <div className={tileBase}>
          <span className="text-xs font-medium text-[#9CA3AF]">Exits</span>
          <div className="mt-2">
            <p className="font-num text-2xl sm:text-3xl font-bold tracking-tight text-white">
              <CountUpNumber value={metrics.exits} reducedMotion={reducedMotion} />
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">
              <span className="text-[#FB7A4B] font-medium">Leavers in view</span>
            </p>
          </div>
        </div>

        {/* 3. Attrition Rate (Highlighted with purple accent bar) */}
        <div className={`${tileBase} ring-1 ring-[#7C3AED]/45`}>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-[#7C3AED]"
          />
          <span className="text-xs font-semibold text-[#C4B5FD] pt-0.5">Attrition Rate</span>
          <div className="mt-2">
            <p className="font-num text-2xl sm:text-3xl font-bold tracking-tight text-white">
              <CountUpNumber
                value={metrics.attritionRate}
                decimals={2}
                suffix="%"
                reducedMotion={reducedMotion}
              />
            </p>
            <p className="text-[11px] text-[#A1A1AA] mt-1 font-num">
              {metrics.exits.toLocaleString()} / {metrics.headcount.toLocaleString()} employees
            </p>
          </div>
        </div>

        {/* 4. Voluntary Share */}
        <div className={tileBase}>
          <span className="text-xs font-medium text-[#9CA3AF]">Voluntary Share</span>
          <div className="mt-2">
            <p className="font-num text-2xl sm:text-3xl font-bold tracking-tight text-white">
              <CountUpNumber
                value={metrics.voluntaryShare}
                decimals={1}
                suffix="%"
                reducedMotion={reducedMotion}
              />
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1 font-num">
              {metrics.voluntaryExits.toLocaleString()} voluntary · {metrics.involuntaryExits.toLocaleString()} invol.
            </p>
          </div>
        </div>

        {/* 5. Average Tenure of Leavers */}
        <div className={`${tileBase} col-span-2 lg:col-span-1`}>
          <span className="text-xs font-medium text-[#9CA3AF]">Avg Tenure of Leavers</span>
          <div className="mt-2">
            <p className="font-num text-2xl sm:text-3xl font-bold tracking-tight text-white">
              <CountUpNumber
                value={metrics.avgTenureLeavers}
                decimals={2}
                suffix=" yrs"
                reducedMotion={reducedMotion}
              />
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">Mean years before exit</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] font-num">
        Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} employees.
      </p>
    </section>
  );
}

interface MiddleChartsRowProps {
  filtered: EmployeeRecord[];
  reducedMotion: boolean;
  filterKey: string;
  isDark: boolean;
}

export function MiddleChartsRow({
  filtered,
  reducedMotion,
  filterKey,
  isDark,
}: MiddleChartsRowProps) {
  const [groupDim, setGroupDim] = useState<'Department' | 'Job_Level' | 'Location'>('Department');
  const [reasonMode, setReasonMode] = useState<'All' | 'Voluntary' | 'Involuntary'>('All');

  const groupRows = computeGroupAttrition(filtered, groupDim);
  const monthly = computeMonthlyExits(filtered);
  const reasonsData = computeExitReasons(filtered, reasonMode);

  const volExits = filtered.filter((r) => r.Attrition === 'Yes' && r.Exit_Type === 'Voluntary').length;
  const invExits = filtered.filter((r) => r.Attrition === 'Yes' && r.Exit_Type === 'Involuntary').length;
  const totalExits = volExits + invExits;

  const textCol = isDark ? '#F9FAFB' : '#111827';
  const mutedCol = isDark ? '#9CA3AF' : '#4B5563';
  const gridCol = isDark ? '#252B3D' : '#F3F4F6';
  const barDefaultCol = isDark ? '#52525B' : '#18181B';
  const purpleCol = isDark ? '#8B5CF6' : '#7C3AED';
  const tealCol = isDark ? '#2DD4BF' : '#0F766E';
  const terracottaCol = isDark ? '#FB7A4B' : '#C2410C';

  const cardBase =
    'dashboard-card rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 sm:p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] flex flex-col justify-between';

  const groupTitle =
    groupDim === 'Department'
      ? 'Department attrition'
      : groupDim === 'Job_Level'
        ? 'Job Level attrition'
        : 'Location attrition';

  const highestGroup = groupRows[0];
  const deptBarConfig = {
    type: 'bar',
    data: {
      labels: groupRows.map((r) => (r.smallSample ? `${r.group} (<10)` : r.group)),
      datasets: [
        {
          label: 'Attrition Rate %',
          data: groupRows.map((r) => Number(r.attritionRate.toFixed(2))),
          backgroundColor: groupRows.map((_, idx) => (idx === 0 ? purpleCol : barDefaultCol)),
          borderRadius: 7,
          barThickness: 18,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 380 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const r = groupRows[ctx.dataIndex];
              if (!r) return '';
              return ` ${r.attritionRate.toFixed(2)}% (${r.exits} exits of ${r.headcount})`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          suggestedMax: 45,
          grid: { color: gridCol },
          ticks: { color: mutedCol, font: { size: 11 }, callback: (v: number) => `${v}%` },
        },
        y: {
          grid: { display: false },
          ticks: { color: textCol, font: { size: 11, weight: '600' } },
        },
      },
    },
  };

  // Quarter band shading plugin for Monthly Exits
  const quarterBandPlugin = {
    id: 'quarterBands',
    beforeDraw(chart: any) {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales?.x) return;
      const xAxis = scales.x;
      const bandRanges: Array<[number, number, string]> = [
        [0, 2, 'Q1'],
        [6, 8, 'Q3'],
      ];
      ctx.save();
      for (const [startIdx, endIdx, qLabel] of bandRanges) {
        const x1 = Math.max(chartArea.left, xAxis.getPixelForValue(startIdx) - 10);
        const x2 = Math.min(chartArea.right, xAxis.getPixelForValue(endIdx) + 10);
        ctx.fillStyle = isDark ? 'rgba(139, 92, 246, 0.08)' : 'rgba(124, 58, 237, 0.055)';
        ctx.fillRect(x1, chartArea.top, x2 - x1, chartArea.bottom - chartArea.top);
        ctx.fillStyle = isDark ? 'rgba(167, 139, 250, 0.6)' : 'rgba(124, 58, 237, 0.55)';
        ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(qLabel, x1 + 6, chartArea.top + 12);
      }
      ctx.restore();
    },
  };

  const monthlyLineConfig = {
    type: 'line',
    data: {
      labels: monthly.map((m) => m.label.replace(' 20', " '")),
      datasets: [
        {
          label: 'Exits',
          data: monthly.map((m) => m.exits),
          borderColor: purpleCol,
          backgroundColor: isDark ? 'rgba(139, 92, 246, 0.14)' : 'rgba(124, 58, 237, 0.1)',
          fill: true,
          tension: 0.32,
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: purpleCol,
          pointBorderColor: isDark ? '#1A1E2C' : '#FFFFFF',
          pointBorderWidth: 1.5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 400 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const m = monthly[ctx.dataIndex];
              if (!m) return '';
              return ` ${m.exits} exits (${m.voluntary} vol · ${m.involuntary} invol)`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: mutedCol, font: { size: 10 }, maxRotation: 40 },
        },
        y: {
          beginAtZero: true,
          grid: { color: gridCol },
          ticks: { color: mutedCol, font: { size: 11 }, precision: 0 },
        },
      },
    },
  };

  const exitTypeDonutConfig = {
    type: 'doughnut',
    data: {
      labels: ['Voluntary', 'Involuntary'],
      datasets: [
        {
          data: [volExits, invExits],
          backgroundColor: [tealCol, terracottaCol],
          borderColor: isDark ? '#1A1E2C' : '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      animation: reducedMotion ? false : { duration: 360 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const count = Number(ctx.raw ?? 0);
              const pct = totalExits > 0 ? ((count / totalExits) * 100).toFixed(1) : '0.0';
              return ` ${ctx.label}: ${count} exits (${pct}%)`;
            },
          },
        },
      },
    },
  };

  const reasonPalette = isDark
    ? ['#8B5CF6', '#2DD4BF', '#FB7A4B', '#FBBF24', '#60A5FA', '#A1A1AA', '#F472B6', '#34D399']
    : ['#7C3AED', '#0F766E', '#C2410C', '#D97706', '#2563EB', '#52525B', '#DB2777', '#059669'];

  const reasonsDonutConfig = {
    type: 'doughnut',
    data: {
      labels: reasonsData.reasons.map((r) => r.reason),
      datasets: [
        {
          data: reasonsData.reasons.map((r) => r.count),
          backgroundColor: reasonsData.reasons.map((_, i) => reasonPalette[i % reasonPalette.length]),
          borderColor: isDark ? '#1A1E2C' : '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      animation: reducedMotion ? false : { duration: 360 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const r = reasonsData.reasons[ctx.dataIndex];
              if (!r) return '';
              return ` ${r.reason}: ${r.count} exits (${r.share.toFixed(1)}%)`;
            },
          },
        },
      },
    },
  };

  return (
    <section aria-label="Attrition trends and breakdowns" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Left: Department / Group Attrition Horizontal Bar Chart */}
      <div className={`${cardBase} xl:col-span-4`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">{groupTitle}</h2>
          <select
            aria-label="Group attrition dimension"
            value={groupDim}
            onChange={(e) => setGroupDim(e.target.value as 'Department' | 'Job_Level' | 'Location')}
            className="min-h-[36px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
          >
            <option value="Department">Department</option>
            <option value="Job_Level">Job Level</option>
            <option value="Location">Location</option>
          </select>
        </div>

        <ChartCanvas
          config={deptBarConfig}
          deps={[filterKey, groupDim, reducedMotion, isDark]}
          ariaLabel={`${groupTitle} bar chart`}
          heightClass="h-[225px]"
          summaryText={
            highestGroup
              ? `Highest: ${highestGroup.group} at ${highestGroup.attritionRate.toFixed(2)}% (${highestGroup.exits} of ${highestGroup.headcount}).`
              : 'No groups in selection.'
          }
          tableData={{
            columns: [
              { header: 'Group', align: 'left' },
              { header: 'Exits', align: 'right' },
              { header: 'Total', align: 'right' },
              { header: 'Rate', align: 'right' },
            ],
            rows: groupRows.map((r) => [
              r.smallSample ? `${r.group} (<10 exits)` : r.group,
              r.exits,
              r.headcount,
              `${r.attritionRate.toFixed(2)}%`,
            ]),
          }}
        />
      </div>

      {/* Centre: Monthly Exits Line Chart */}
      <div className={`${cardBase} xl:col-span-4`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">Monthly exits</h2>
            <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
              Apr 2025 to Mar 2026 · Q1 &amp; Q3 lightly shaded
            </p>
          </div>
        </div>

        <ChartCanvas
          config={monthlyLineConfig}
          plugins={[quarterBandPlugin]}
          deps={[filterKey, reducedMotion, isDark]}
          ariaLabel="Monthly exits line chart across Apr 2025 to Mar 2026"
          heightClass="h-[225px]"
          summaryText={(() => {
            const peak = [...monthly].sort((a, b) => b.exits - a.exits)[0];
            return peak
              ? `Peak month: ${peak.label} (${peak.exits} exits, ${peak.quarter}).`
              : 'No monthly exits in selection.';
          })()}
          tableData={{
            columns: [
              { header: 'Month', align: 'left' },
              { header: 'Quarter', align: 'left' },
              { header: 'Exits', align: 'right' },
              { header: 'Voluntary', align: 'right' },
            ],
            rows: monthly.map((m) => [m.label, m.quarter, m.exits, m.voluntary]),
          }}
        />
      </div>

      {/* Right: Two Donut / Ring Charts */}
      <div className={`${cardBase} xl:col-span-4 space-y-4`}>
        {/* Donut 1: Voluntary vs Involuntary */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
              Voluntary vs Involuntary
            </h2>
            <span className="text-[11px] font-num font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
              {totalExits} exits
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-[104px] h-[104px] shrink-0">
              <ChartCanvas
                config={exitTypeDonutConfig}
                deps={[filterKey, reducedMotion, isDark]}
                ariaLabel="Voluntary versus involuntary exits donut chart"
                heightClass="h-[104px]"
              />
            </div>
            <div className="flex-1 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#111827] dark:text-[#F9FAFB] font-medium">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
                  Voluntary
                </span>
                <span className="font-num font-bold text-[#111827] dark:text-[#F9FAFB]">
                  {volExits}{' '}
                  <span className="font-normal text-[#4B5563] dark:text-[#9CA3AF]">
                    ({totalExits > 0 ? ((volExits / totalExits) * 100).toFixed(1) : '0.0'}%)
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#111827] dark:text-[#F9FAFB] font-medium">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C2410C] dark:bg-[#FB7A4B]" />
                  Involuntary
                </span>
                <span className="font-num font-bold text-[#111827] dark:text-[#F9FAFB]">
                  {invExits}{' '}
                  <span className="font-normal text-[#4B5563] dark:text-[#9CA3AF]">
                    ({totalExits > 0 ? ((invExits / totalExits) * 100).toFixed(1) : '0.0'}%)
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-[#E5E7EB] dark:border-[#2B3146]" />

        {/* Donut 2: Exit Reasons with Total in Center & Toggle */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">Exit Reasons</h3>
            <div
              role="group"
              aria-label="Filter exit reasons by type"
              className="inline-flex rounded-xl bg-[#F3F4F6] dark:bg-[#202536] p-0.5"
            >
              {(
                [
                  { id: 'All', label: 'All' },
                  { id: 'Voluntary', label: 'Voluntary only' },
                  { id: 'Involuntary', label: 'Involuntary only' },
                ] as const
              ).map((t) => {
                const active = reasonMode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setReasonMode(t.id)}
                    aria-pressed={active}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors focus-ring whitespace-nowrap ${
                      active
                        ? 'bg-[#FFFFFF] dark:bg-[#1A1E2C] text-[#7C3AED] dark:text-[#A78BFA] shadow-xs'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="relative w-[112px] h-[112px] shrink-0">
              <ChartCanvas
                config={reasonsDonutConfig}
                deps={[filterKey, reasonMode, reducedMotion, isDark]}
                ariaLabel="Exit reasons donut chart"
                heightClass="h-[112px]"
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-num text-lg font-extrabold text-[#111827] dark:text-[#F9FAFB] leading-none">
                  {reasonsData.total}
                </span>
                <span className="text-[10px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">exits</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1 text-[11px]">
              {reasonsData.reasons.slice(0, 4).map((r, idx) => (
                <div key={r.reason} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 truncate text-[#111827] dark:text-[#F9FAFB]">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: reasonPalette[idx % reasonPalette.length] }}
                    />
                    <span className="truncate">{r.reason}</span>
                  </span>
                  <span className="font-num font-semibold text-[#4B5563] dark:text-[#9CA3AF] shrink-0">
                    {r.share.toFixed(0)}%
                  </span>
                </div>
              ))}
              {reasonsData.reasons.length === 0 && (
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">No exits in this mode.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface LowerAnalysisRowProps {
  filtered: EmployeeRecord[];
}

export function LowerAnalysisRow({ filtered }: LowerAnalysisRowProps) {
  const [driverKey, setDriverKey] = useState<DriverKey>('Overtime');

  const driverStats = computeDriverStats(filtered, driverKey);
  const heatmap = computeDeptLevelHeatmap(filtered);
  const strong = computeStrongPerformerPanel(filtered);

  const maxDriverRate = Math.max(1, ...driverStats.levels.map((l) => l.attritionRate));

  const cardBase =
    'dashboard-card rounded-[18px] border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-4 sm:p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] flex flex-col justify-between';

  const cellStyle = (rate: number, headcount: number) => {
    if (headcount === 0) {
      return 'bg-[#F3F4F6] dark:bg-[#202536] text-[#6B7280] dark:text-[#9CA3AF]';
    }
    if (rate >= 38) return 'bg-[#7C3AED] text-white';
    if (rate >= 28) return 'bg-[#A78BFA] dark:bg-[#6D28D9] text-[#111827] dark:text-white';
    if (rate >= 20) return 'bg-[#EDE9FE] dark:bg-[#3B2A6E] text-[#3B0764] dark:text-[#EDE9FE]';
    return 'bg-[#F3F4F6] dark:bg-[#22283A] text-[#111827] dark:text-[#E5E7EB]';
  };

  return (
    <section aria-label="Drivers, hotspots, and strong performers" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Left: Driver Explorer Bar List */}
      <div className={`${cardBase} xl:col-span-4`}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">Driver explorer</h2>
            <select
              aria-label="Select attrition driver"
              value={driverKey}
              onChange={(e) => setDriverKey(e.target.value as DriverKey)}
              className="min-h-[36px] rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus-ring"
            >
              <option value="Overtime">Overtime</option>
              <option value="Job_Satisfaction">Job Satisfaction</option>
              <option value="Work_Life_Balance">Work-Life Balance</option>
              <option value="Manager_Rating">Manager Rating</option>
              <option value="Training_Hours">Training Hours</option>
              <option value="Years_Since_Promotion">Years Since Promotion</option>
            </select>
          </div>

          <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mb-3.5 leading-relaxed">
            {driverStats.levels.length > 0 ? (
              <>
                <span className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  {driverStats.worstBand}
                </span>{' '}
                is associated with{' '}
                <span className="font-num font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                  {driverStats.worstRate.toFixed(1)}%
                </span>{' '}
                attrition vs{' '}
                <span className="font-num font-semibold">{driverStats.bestRate.toFixed(1)}%</span> for{' '}
                {driverStats.bestBand}.
              </>
            ) : (
              'No records available for driver breakdown.'
            )}
          </p>

          <div className="space-y-2.5">
            {driverStats.levels.map((lvl) => {
              const isWorst = lvl.level === driverStats.worstBand && driverStats.levels.length > 1;
              const widthPct = Math.max(4, Math.min(100, (lvl.attritionRate / maxDriverRate) * 100));
              return (
                <div key={lvl.level} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111827] dark:text-[#F9FAFB]">{lvl.level}</span>
                    <span className="font-num text-[#4B5563] dark:text-[#9CA3AF]">
                      <strong className="text-[#111827] dark:text-[#F9FAFB]">
                        {lvl.attritionRate.toFixed(1)}%
                      </strong>{' '}
                      ({lvl.exits}/{lvl.headcount})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F3F4F6] dark:bg-[#252B3D] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isWorst ? 'bg-[#7C3AED] dark:bg-[#8B5CF6]' : 'bg-[#18181B] dark:bg-[#52525B]'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Centre: Department × Job Level Heatmap */}
      <div className={`${cardBase} xl:col-span-5`}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
              Department × Job Level heatmap
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C2410C] dark:text-[#FB7A4B]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              * &lt;10 people
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 sm:border-spacing-1.5 text-xs">
              <thead>
                <tr className="text-[#4B5563] dark:text-[#9CA3AF]">
                  <th className="text-left font-semibold pb-1 pr-1 sm:pr-2 text-[11px] sm:text-xs">Dept</th>
                  {heatmap.levels.map((lvl) => (
                    <th key={lvl} className="text-center font-semibold pb-1 text-[11px] sm:text-xs">
                      {lvl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmap.departments.map((dept) => (
                  <tr key={dept}>
                    <td
                      title={dept}
                      className="font-semibold text-[#111827] dark:text-[#F9FAFB] pr-1 sm:pr-2 max-w-[74px] sm:max-w-none truncate text-[10px] sm:text-[11px]"
                    >
                      {dept}
                    </td>
                    {heatmap.levels.map((lvl) => {
                      const cell = heatmap.cells.find((c) => c.row === dept && c.col === lvl);
                      if (!cell || cell.headcount === 0) {
                        return (
                          <td
                            key={lvl}
                            className="rounded-lg bg-[#F3F4F6] dark:bg-[#202536] py-1.5 px-1 text-center font-num text-[11px] text-[#6B7280]"
                          >
                            —
                          </td>
                        );
                      }
                      return (
                        <td
                          key={lvl}
                          title={`${dept} · ${lvl}: ${cell.attritionRate.toFixed(1)}% (${cell.exits} of ${cell.headcount})`}
                          className={`rounded-lg py-1.5 px-1 text-center font-num ${cellStyle(
                            cell.attritionRate,
                            cell.headcount,
                          )}`}
                        >
                          <div className="font-bold leading-tight text-[11px]">
                            {cell.attritionRate.toFixed(1)}%
                            {cell.smallSample ? '*' : ''}
                          </div>
                          <div className="text-[10px] opacity-85 leading-tight">
                            {cell.exits} exits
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
      </div>

      {/* Right: Strong Performers (Ratings 4 and 5) */}
      <div className={`${cardBase} xl:col-span-3`}>
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
              Strong performers
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Ratings 4–5
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F9FAFB] dark:bg-[#202536] border border-[#E5E7EB] dark:border-[#2B3146] p-3 text-center">
            <div>
              <div className="text-[10px] text-[#4B5563] dark:text-[#9CA3AF]">Headcount</div>
              <div className="font-num text-base font-bold text-[#111827] dark:text-[#F9FAFB] mt-0.5">
                {strong.headcount.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#4B5563] dark:text-[#9CA3AF]">Exits</div>
              <div className="font-num text-base font-bold text-[#C2410C] dark:text-[#FB7A4B] mt-0.5">
                {strong.exits.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#4B5563] dark:text-[#9CA3AF]">Rate</div>
              <div className="font-num text-base font-bold text-[#7C3AED] dark:text-[#A78BFA] mt-0.5">
                {strong.attritionRate.toFixed(1)}%
              </div>
            </div>
          </div>

          {strong.smallSample && (
            <div
              role="note"
              className="flex items-start gap-2 rounded-xl border border-[#C2410C]/35 bg-[#FFF7ED] dark:bg-[#311A14] px-3 py-2 text-[11px] text-[#9A3412] dark:text-[#FDBA74]"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Small sample: fewer than 10 exits among strong performers in this slice.</span>
            </div>
          )}

          <div>
            <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-2">
              Top 3 exit reasons
            </p>
            <div className="space-y-2">
              {strong.topReasons.length > 0 ? (
                strong.topReasons.map((r, i) => (
                  <div key={r.reason} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#111827] dark:text-[#F9FAFB]">
                        {i + 1}. {r.reason}
                      </span>
                      <span className="font-num text-[#4B5563] dark:text-[#9CA3AF]">
                        {r.count} ({r.share.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#F3F4F6] dark:bg-[#252B3D] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#7C3AED] dark:bg-[#8B5CF6]"
                        style={{ width: `${Math.min(100, Math.max(8, r.share))}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                  No strong-performer exits in this view.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
