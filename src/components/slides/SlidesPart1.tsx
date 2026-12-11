import { AlertTriangle, Award, CalendarClock, TrendingUp, UserCheck, UserMinus, Users } from 'lucide-react';
import { useState } from 'react';
import type {
  DriverKey,
  EmployeeRecord,
  ExitPeriodFilter,
  OverviewMetrics,
} from '../../types/hr';
import {
  computeAllDriverGaps,
  computeDeptLevelHeatmap,
  computeDriverStats,
  computeExitReasons,
  computeGroupAttrition,
  computeMonthlyExits,
} from '../../utils/analytics';
import { ChartCanvas } from '../ChartCanvas';
import { CountUpNumber } from '../CountUpNumber';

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
        Hover or tap chart elements for exact counts, rates, and headcount.
      </p>
    </aside>
  );
}

/* ---------------- SLIDE 1: OVERVIEW (BENTO GRID) ---------------- */
interface SlideOverviewProps extends SlideCommonProps {
  metrics: OverviewMetrics;
  exitPeriod: ExitPeriodFilter;
}

export function SlideOverview({ metrics, exitPeriod, reducedMotion }: SlideOverviewProps) {
  const periodLabel =
    exitPeriod === 'All' ? 'All Quarters (Apr 2025–Mar 2026)' : `${exitPeriod} Selected Window`;

  const cardBase =
    'rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Hero Bento Tile: Most important number is the largest tile */}
        <div
          className={`${cardBase} md:col-span-2 md:row-span-2 flex flex-col justify-between relative overflow-hidden`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#C2410C] via-[#B7791F] to-[#0F766E]"
          />
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB7A4B]">
              <UserMinus className="h-4 w-4" aria-hidden="true" />
              Attrition Rate · Primary Metric
            </span>
            <span className="text-xs font-medium text-[#4E5666] dark:text-[#B6BDCB]">
              Leavers ÷ selection
            </span>
          </div>

          <div className="my-4">
            <p className="font-num text-5xl sm:text-6xl font-bold tracking-tight text-[#C2410C] dark:text-[#FB7A4B]">
              <CountUpNumber
                value={metrics.attritionRate}
                decimals={2}
                suffix="%"
                reducedMotion={reducedMotion}
              />
            </p>
            <p className="mt-2 text-sm text-[#1E2330] dark:text-[#F4F0E8]">
              <span className="font-num font-semibold">
                <CountUpNumber value={metrics.exits} reducedMotion={reducedMotion} />
              </span>{' '}
              exited out of{' '}
              <span className="font-num font-semibold">
                <CountUpNumber value={metrics.headcount} reducedMotion={reducedMotion} />
              </span>{' '}
              employees in view.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#EFEAE0] dark:border-[#262C3D]">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C2410C] dark:text-[#FB7A4B]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                Total Exits
              </span>
              <p className="font-num text-2xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-0.5">
                <CountUpNumber value={metrics.exits} reducedMotion={reducedMotion} />
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Active Employees
              </span>
              <p className="font-num text-2xl font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-0.5">
                <CountUpNumber value={metrics.activeEmployees} reducedMotion={reducedMotion} />
              </p>
            </div>
          </div>
        </div>

        {/* Headcount Tile */}
        <div className={cardBase}>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
            <Users className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            Headcount
          </span>
          <p className="font-num text-3xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-2">
            <CountUpNumber value={metrics.headcount} reducedMotion={reducedMotion} />
          </p>
          <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1.5">
            Employees in current slice
          </p>
        </div>

        {/* Voluntary Share Tile */}
        <div className={cardBase}>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
            <UserMinus className="h-3.5 w-3.5 text-[#C2410C] dark:text-[#FB7A4B]" aria-hidden="true" />
            Voluntary Share
          </span>
          <p className="font-num text-3xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-2">
            <CountUpNumber value={metrics.voluntaryShare} decimals={1} suffix="%" reducedMotion={reducedMotion} />
          </p>
          <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1.5 font-num">
            {metrics.voluntaryExits.toLocaleString()} voluntary · {metrics.involuntaryExits.toLocaleString()} involuntary
          </p>
        </div>

        {/* Avg Tenure of Leavers */}
        <div className={cardBase}>
          <span className="text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
            Avg Tenure of Leavers
          </span>
          <p className="font-num text-2xl sm:text-3xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-2">
            <CountUpNumber value={metrics.avgTenureLeavers} decimals={2} suffix=" yrs" reducedMotion={reducedMotion} />
          </p>
          <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1.5">
            Mean years prior to exit
          </p>
        </div>

        {/* Strong Performer Attrition */}
        <div className={cardBase}>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#9A6314] dark:text-[#FBBF24]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Strong Performer Attrition
          </span>
          <p className="font-num text-2xl sm:text-3xl font-semibold text-[#9A6314] dark:text-[#FBBF24] mt-2">
            <CountUpNumber
              value={metrics.strongPerformerAttritionRate}
              decimals={2}
              suffix="%"
              reducedMotion={reducedMotion}
            />
          </p>
          <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-1.5 font-num">
            {metrics.strongPerformerExits} of {metrics.strongPerformerHeadcount} rated 4–5
          </p>
        </div>

        {/* Avg Monthly Pay + Exits in Selected Period */}
        <div className={`${cardBase} flex flex-col justify-between`}>
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
              Avg Monthly Pay
            </span>
            <p className="font-num text-2xl font-semibold text-[#1E2330] dark:text-[#F4F0E8] mt-1">
              <CountUpNumber
                value={metrics.avgMonthlyPayInrLakh}
                decimals={2}
                prefix="₹"
                suffix=" L"
                reducedMotion={reducedMotion}
              />
            </p>
          </div>
          <div className="pt-3 mt-3 border-t border-[#EFEAE0] dark:border-[#262C3D]">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C2410C] dark:text-[#FB7A4B]">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Exits in Period ({periodLabel.split(' ')[0]})
            </span>
            <p className="font-num text-xl font-semibold text-[#C2410C] dark:text-[#FB7A4B] mt-0.5">
              <CountUpNumber value={metrics.exitsInSelectedPeriod} reducedMotion={reducedMotion} />
            </p>
          </div>
        </div>
      </div>

      {/* Plain-language side note */}
      <div className="lg:col-span-3 flex">
        <SideNoteCard title="Plain-Language Note">
          Nearly nine in ten departures ({metrics.voluntaryShare.toFixed(1)}%) are voluntary choices rather than terminations, and leavers stay an average of {metrics.avgTenureLeavers.toFixed(2)} years before moving on.
        </SideNoteCard>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 2: WHERE ---------------- */
export function SlideWhere({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const [groupBy, setGroupBy] = useState<'Department' | 'Job_Level' | 'Location'>('Department');
  const rows = computeGroupAttrition(filtered, groupBy);

  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';
  const gridCol = isDark ? '#262C3D' : '#EFEAE0';
  const tealCol = isDark ? '#2DD4BF' : '#0F766E';
  const terraCol = isDark ? '#FB7A4B' : '#C2410C';
  const smallCol = isDark ? '#64748B' : '#CBD5E1';

  const chartConfig = {
    type: 'bar',
    data: {
      labels: rows.map((r) => (r.smallSample ? `${r.group} (<10 exits)` : r.group)),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: rows.map((r) => Number(r.attritionRate.toFixed(2))),
          backgroundColor: rows.map((r, idx) =>
            r.smallSample ? smallCol : idx === 0 ? terraCol : tealCol,
          ),
          borderRadius: 6,
          barThickness: 22,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 350, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const row = rows[ctx.dataIndex];
              if (!row) return '';
              const warn = row.smallSample ? ' · Small sample (<10 exits)' : '';
              return ` ${row.attritionRate.toFixed(2)}% · ${row.exits} exits of ${row.headcount}${warn}`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          suggestedMax: 45,
          grid: { color: gridCol },
          ticks: {
            color: mutedCol,
            callback: (val: number) => `${val}%`,
          },
        },
        y: {
          grid: { display: false },
          ticks: { color: textCol, font: { size: 12 } },
        },
      },
    },
  };

  const leader = rows.find((r) => !r.smallSample) ?? rows[0];
  const summaryText = leader
    ? `${leader.group} has the highest rate in this view at ${leader.attritionRate.toFixed(2)}% (${leader.exits} of ${leader.headcount}).`
    : 'No groups in view.';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label htmlFor="where-group-select" className="text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8]">
            Group by
          </label>
          <select
            id="where-group-select"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as 'Department' | 'Job_Level' | 'Location')}
            className="min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3.5 py-2 text-sm text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
          >
            <option value="Department">Department</option>
            <option value="Job_Level">Job Level</option>
            <option value="Location">Location</option>
          </select>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#9A6314] dark:text-[#FBBF24]">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          Groups with fewer than 10 exits carry a small-sample warning.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
          <ChartCanvas
            config={chartConfig}
            deps={[groupBy, filterKey, reducedMotion, isDark]}
            ariaLabel={`Ranked attrition rate by ${groupBy}`}
            summaryText={summaryText}
            tableData={{
              columns: [
                { header: groupBy.replace('_', ' ') },
                { header: 'Exits', align: 'right' },
                { header: 'Headcount', align: 'right' },
                { header: 'Attrition Rate', align: 'right' },
                { header: 'Sample Note' },
              ],
              rows: rows.map((r) => [
                r.group,
                r.exits,
                r.headcount,
                `${r.attritionRate.toFixed(2)}%`,
                r.smallSample ? 'Small sample (<10 exits)' : 'Adequate sample',
              ]),
            }}
            heightClass="h-[290px] sm:h-[320px]"
          />
        </div>

        <div className="lg:col-span-4 flex">
          <SideNoteCard title="What This Shows">
            {leader
              ? `Turnover is uneven across ${groupBy.replace('_', ' ').toLowerCase()}s: ${leader.group} stands at ${leader.attritionRate.toFixed(2)}% (${leader.exits} of ${leader.headcount}), showing where immediate retention interviews should start.`
              : 'No groups match the current filters.'}
          </SideNoteCard>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 3: WHEN ---------------- */
export function SlideWhen({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const monthly = computeMonthlyExits(filtered);
  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';
  const gridCol = isDark ? '#262C3D' : '#EFEAE0';
  const tealCol = isDark ? '#2DD4BF' : '#0F766E';
  const terraCol = isDark ? '#FB7A4B' : '#C2410C';

  const quarterBandsPlugin = {
    id: 'quarterBands',
    beforeDatasetsDraw(chart: any) {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales?.x) return;
      const bands = [
        { start: 0, end: 2, label: 'Q1 · Apr–Jun', fill: isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(15, 118, 110, 0.06)' },
        { start: 3, end: 5, label: 'Q2 · Jul–Sep', fill: isDark ? 'rgba(251, 191, 36, 0.06)' : 'rgba(183, 121, 31, 0.06)' },
        { start: 6, end: 8, label: 'Q3 · Oct–Dec', fill: isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(15, 118, 110, 0.06)' },
        { start: 9, end: 11, label: 'Q4 · Jan–Mar', fill: isDark ? 'rgba(251, 122, 75, 0.07)' : 'rgba(194, 65, 12, 0.06)' },
      ];
      ctx.save();
      const xAxis = scales.x;
      const step = (xAxis.getPixelForValue(1) - xAxis.getPixelForValue(0)) / 2;
      for (const b of bands) {
        const left = Math.max(chartArea.left, xAxis.getPixelForValue(b.start) - step);
        const right = Math.min(chartArea.right, xAxis.getPixelForValue(b.end) + step);
        ctx.fillStyle = b.fill;
        ctx.fillRect(left, chartArea.top, right - left, chartArea.bottom - chartArea.top);
        ctx.fillStyle = mutedCol;
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText(b.label, (left + right) / 2, chartArea.top + 16);
      }
      ctx.restore();
    },
  };

  const chartConfig = {
    type: 'line',
    data: {
      labels: monthly.map((m) => m.label),
      datasets: [
        {
          label: 'Total Exits',
          data: monthly.map((m) => m.exits),
          borderColor: terraCol,
          backgroundColor: terraCol,
          pointBackgroundColor: terraCol,
          pointBorderColor: isDark ? '#1E2331' : '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 5,
          borderWidth: 2.5,
          tension: 0.28,
          fill: false,
        },
        {
          label: 'Voluntary Exits',
          data: monthly.map((m) => m.voluntary),
          borderColor: tealCol,
          backgroundColor: tealCol,
          pointBackgroundColor: tealCol,
          pointRadius: 3.5,
          borderDash: [5, 4],
          borderWidth: 1.8,
          tension: 0.28,
          fill: false,
        },
      ],
    },
    plugins: [quarterBandsPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 360, easing: 'easeOutQuart' },
      layout: { padding: { top: 8 } },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: textCol, usePointStyle: true, padding: 16 },
        },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const pt = monthly[ctx.dataIndex];
              if (!pt) return '';
              return ` ${ctx.dataset.label}: ${ctx.parsed.y} exits (${pt.quarter})`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: Math.max(10, ...monthly.map((m) => m.exits + 6)),
          grid: { color: gridCol },
          ticks: { color: mutedCol, precision: 0 },
        },
        x: {
          grid: { display: false },
          ticks: { color: textCol, maxRotation: 35 },
        },
      },
    },
  };

  const peakMonth = [...monthly].sort((a, b) => b.exits - a.exits)[0];
  const quarterTotals = (['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => ({
    quarter: q,
    exits: monthly.filter((m) => m.quarter === q).reduce((s, i) => s + i.exits, 0),
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
          <ChartCanvas
            config={chartConfig}
            deps={[filterKey, reducedMotion, isDark]}
            ariaLabel="Monthly exits from April 2025 to March 2026 with quarterly shading"
            summaryText={
              peakMonth
                ? `Peak monthly departures occurred in ${peakMonth.label} (${peakMonth.exits} exits, ${peakMonth.voluntary} voluntary).`
                : 'No monthly exits recorded.'
            }
            tableData={{
              columns: [
                { header: 'Month' },
                { header: 'Quarter' },
                { header: 'Total Exits', align: 'right' },
                { header: 'Voluntary', align: 'right' },
                { header: 'Involuntary', align: 'right' },
              ],
              rows: monthly.map((m) => [m.label, m.quarter, m.exits, m.voluntary, m.involuntary]),
            }}
            heightClass="h-[260px] sm:h-[290px]"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quarterTotals.map((qt) => (
            <div
              key={qt.quarter}
              className="rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-4 py-3 flex items-baseline justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="text-xs font-medium uppercase tracking-wide text-[#4E5666] dark:text-[#B6BDCB]">
                {qt.quarter}
              </span>
              <span className="font-num text-xl font-semibold text-[#1E2330] dark:text-[#F4F0E8]">
                {qt.exits}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 flex">
        <SideNoteCard title="Seasonal Pattern">
          {peakMonth && peakMonth.exits > 0
            ? `Departures peaked in ${peakMonth.label} (${peakMonth.exits} exits). Shaded quarterly bands help HR time stay interviews and pay reviews ahead of spring and autumn spikes.`
            : 'Filter to a wider exit window to compare monthly departure cadence.'}
        </SideNoteCard>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 4: HOTSPOTS ---------------- */
export function SlideHotspots({ filtered }: SlideCommonProps) {
  const { departments, levels, cells } = computeDeptLevelHeatmap(filtered);

  const cellBg = (rate: number, count: number) => {
    if (count === 0) return 'bg-[#F7F4EC] dark:bg-[#262C3D] text-[#4E5666] dark:text-[#B6BDCB]';
    if (rate >= 38) return 'bg-[#C2410C] text-white';
    if (rate >= 30) return 'bg-[#D97742] text-white';
    if (rate >= 22) return 'bg-[#F2E0C4] dark:bg-[#6B4F24] text-[#1E2330] dark:text-[#FEF3C7]';
    return 'bg-[#E3F1EE] dark:bg-[#14433F] text-[#0F766E] dark:text-[#99F6E4]';
  };

  const hottest = [...cells].filter((c) => c.headcount >= 10).sort((a, b) => b.attritionRate - a.attritionRate)[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-8 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#4E5666] dark:text-[#B6BDCB]">
          <span>Each cell shows attrition rate, exits, and headcount.</span>
          <span className="inline-flex items-center gap-1 text-[#9A6314] dark:text-[#FBBF24]">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Cells marked * have fewer than 10 employees.
          </span>
        </div>

        <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-xs">
          <thead>
            <tr>
              <th className="text-left font-medium text-[#4E5666] dark:text-[#B6BDCB] pb-1 pr-2">Department</th>
              {levels.map((lvl) => (
                <th key={lvl} className="text-center font-medium text-[#1E2330] dark:text-[#F4F0E8] pb-1">
                  {lvl}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-num">
            {departments.map((dept) => (
              <tr key={dept}>
                <td className="font-sans font-medium text-[#1E2330] dark:text-[#F4F0E8] pr-2 whitespace-nowrap">
                  {dept}
                </td>
                {levels.map((lvl) => {
                  const cell = cells.find((c) => c.row === dept && c.col === lvl);
                  if (!cell || cell.headcount === 0) {
                    return (
                      <td
                        key={lvl}
                        className="rounded-lg bg-[#F7F4EC] dark:bg-[#262C3D] p-2.5 text-center text-[#4E5666] dark:text-[#B6BDCB]"
                      >
                        —
                      </td>
                    );
                  }
                  return (
                    <td
                      key={lvl}
                      className={`rounded-lg p-2 text-center transition-colors ${cellBg(
                        cell.attritionRate,
                        cell.headcount,
                      )}`}
                    >
                      <div className="font-semibold text-sm">
                        {cell.attritionRate.toFixed(1)}%{cell.smallSample ? '*' : ''}
                      </div>
                      <div className="text-[11px] opacity-90">
                        {cell.exits} of {cell.headcount}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:col-span-4 flex">
        <SideNoteCard title="Hotspot Takeaway">
          {hottest
            ? `${hottest.row} (${hottest.col} level) carries the sharpest established hotspot at ${hottest.attritionRate.toFixed(1)}% (${hottest.exits} of ${hottest.headcount}). Early-career cohorts show higher turnover pressure across service and sales teams.`
            : 'No department-level cell has 10 or more employees in this narrow filter slice.'}
        </SideNoteCard>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 5: WHY ---------------- */
export function SlideWhy({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const [mode, setMode] = useState<'All' | 'Voluntary' | 'Involuntary'>('All');
  const { total, reasons } = computeExitReasons(filtered, mode);

  const palette = isDark
    ? ['#FB7A4B', '#2DD4BF', '#FBBF24', '#60A5FA', '#A78BFA', '#94A3B8', '#F472B6']
    : ['#C2410C', '#0F766E', '#B7791F', '#3B669C', '#7C5E48', '#64748B', '#A47148'];

  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';

  const centerTextPlugin = {
    id: 'doughnutCenterText',
    beforeDraw(chart: any) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = textCol;
      ctx.font = "600 28px 'JetBrains Mono', monospace";
      ctx.fillText(String(total), cx, cy - 8);
      ctx.fillStyle = mutedCol;
      ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(mode === 'All' ? 'Total Exits' : `${mode} Exits`, cx, cy + 16);
      ctx.restore();
    },
  };

  const chartConfig = {
    type: 'doughnut',
    data: {
      labels: reasons.map((r) => r.reason),
      datasets: [
        {
          data: reasons.map((r) => r.count),
          backgroundColor: reasons.map((_, i) => palette[i % palette.length]),
          borderColor: isDark ? '#1E2331' : '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    },
    plugins: [centerTextPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      animation: reducedMotion ? false : { duration: 360 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const r = reasons[ctx.dataIndex];
              return r ? ` ${r.reason}: ${r.count} (${r.share.toFixed(1)}%)` : '';
            },
          },
        },
      },
    },
  };

  const topReason = reasons[0];

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 rounded-xl bg-[#EFEAE0] dark:bg-[#262C3D] p-1">
        {(
          [
            { key: 'All', label: 'All' },
            { key: 'Voluntary', label: 'Voluntary only' },
            { key: 'Involuntary', label: 'Involuntary only' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMode(tab.key)}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all active:scale-[0.98] focus-ring whitespace-nowrap ${
              mode === tab.key
                ? 'bg-[#FFFFFF] dark:bg-[#1E2331] text-[#1E2330] dark:text-[#F4F0E8] shadow-xs'
                : 'text-[#4E5666] dark:text-[#B6BDCB] hover:text-[#1E2330] dark:hover:text-[#F4F0E8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
          {total === 0 ? (
            <p className="text-sm text-[#4E5666] dark:text-[#B6BDCB] py-20 text-center">
              No {mode === 'All' ? '' : mode.toLowerCase() + ' '}exits in current selection.
            </p>
          ) : (
            <ChartCanvas
              config={chartConfig}
              deps={[mode, filterKey, reducedMotion, isDark]}
              ariaLabel={`Exit reasons doughnut chart for ${mode}`}
              summaryText={
                topReason
                  ? `${topReason.reason} is the #1 reason (${topReason.count} of ${total}, ${topReason.share.toFixed(1)}%).`
                  : 'No exit reasons recorded.'
              }
              tableData={{
                columns: [
                  { header: 'Exit Reason' },
                  { header: 'Count', align: 'right' },
                  { header: 'Share', align: 'right' },
                ],
                rows: reasons.map((r) => [r.reason, r.count, `${r.share.toFixed(1)}%`]),
              }}
              heightClass="h-[245px] sm:h-[270px]"
            />
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E2330] dark:text-[#F4F0E8] mb-3">
            Exit Reason Breakdown
          </h3>
          <div className="space-y-2.5 font-num text-sm">
            {reasons.map((r, i) => (
              <div key={r.reason} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 font-sans">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: palette[i % palette.length] }}
                  />
                  <span className="text-[#1E2330] dark:text-[#F4F0E8] font-medium">{r.reason}</span>
                </div>
                <span className="text-[#4E5666] dark:text-[#B6BDCB]">
                  {r.count}{' '}
                  <span className="text-[#1E2330] dark:text-[#F4F0E8] font-semibold">
                    ({r.share.toFixed(1)}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 flex">
          <SideNoteCard title="Why People Leave">
            {topReason
              ? `"${topReason.reason}" leads ${mode.toLowerCase()} exits at ${topReason.share.toFixed(1)}%. Toggle between Voluntary and Involuntary to isolate preventable turnover.`
              : 'No exits in this toggle view.'}
          </SideNoteCard>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 6: DRIVERS ---------------- */
export function SlideDrivers({ filtered, reducedMotion, filterKey, isDark }: SlideCommonProps) {
  const [selectedDriver, setSelectedDriver] = useState<DriverKey>('Overtime');
  const rankedDrivers = computeAllDriverGaps(filtered);
  const explored = computeDriverStats(filtered, selectedDriver);

  const textCol = isDark ? '#F4F0E8' : '#1E2330';
  const mutedCol = isDark ? '#B6BDCB' : '#4E5666';
  const gridCol = isDark ? '#262C3D' : '#EFEAE0';
  const tealCol = isDark ? '#2DD4BF' : '#0F766E';
  const terraCol = isDark ? '#FB7A4B' : '#C2410C';
  const goldCol = isDark ? '#FBBF24' : '#B7791F';

  const chartConfig = {
    type: 'bar',
    data: {
      labels: explored.levels.map((l) => l.level),
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: explored.levels.map((l) => Number(l.attritionRate.toFixed(2))),
          backgroundColor: explored.levels.map((l) =>
            l.level === explored.worstBand ? terraCol : l.level === explored.bestBand ? tealCol : goldCol,
          ),
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? false : { duration: 350, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const lvl = explored.levels[ctx.dataIndex];
              return lvl ? ` ${lvl.attritionRate.toFixed(2)}% · ${lvl.exits} exits of ${lvl.headcount}` : '';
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
        x: {
          grid: { display: false },
          ticks: { color: textCol },
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-5 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5">
        <h3 className="font-display text-base font-semibold text-[#1E2330] dark:text-[#F4F0E8] mb-1">
          Ranked Risk Factors (Worst vs Best Band)
        </h3>
        <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mb-3">
          Spread shows percentage-point gap associated with each factor.
        </p>

        <div className="space-y-2">
          {rankedDrivers.map((d, idx) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelectedDriver(d.key)}
              className={`w-full min-h-[44px] text-left rounded-xl border p-3 transition-all active:scale-[0.99] focus-ring ${
                selectedDriver === d.key
                  ? 'border-[#0F766E] dark:border-[#2DD4BF] bg-[#F3FAF8] dark:bg-[#15302E]'
                  : 'border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] hover:bg-[#F7F4EC] dark:hover:bg-[#262C3D]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8]">
                  {idx + 1}. {d.label}
                </span>
                <span className="font-num text-sm font-semibold text-[#C2410C] dark:text-[#FB7A4B]">
                  {d.gapPercentagePoints.toFixed(1)} pt gap
                </span>
              </div>
              <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] mt-0.5 font-num">
                {d.worstBand} ({d.worstRate.toFixed(1)}%) vs {d.bestBand} ({d.bestRate.toFixed(1)}%)
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <label htmlFor="driver-explorer-select" className="text-sm font-medium text-[#1E2330] dark:text-[#F4F0E8]">
              Explore driver
            </label>
            <select
              id="driver-explorer-select"
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value as DriverKey)}
              className="min-h-[44px] rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3 py-2 text-sm text-[#1E2330] dark:text-[#F4F0E8] focus-ring"
            >
              <option value="Overtime">Overtime</option>
              <option value="Job_Satisfaction">Job Satisfaction</option>
              <option value="Work_Life_Balance">Work-Life Balance</option>
              <option value="Manager_Rating">Manager Rating</option>
              <option value="Training_Hours">Training Hours</option>
              <option value="Years_Since_Promotion">Years Since Promotion</option>
            </select>
          </div>
        </div>

        <ChartCanvas
          config={chartConfig}
          deps={[selectedDriver, filterKey, reducedMotion, isDark]}
          ariaLabel={`Attrition rate across levels of ${explored.label}`}
          summaryText={`${explored.worstBand} is associated with ${explored.worstRate.toFixed(1)}% attrition vs ${explored.bestRate.toFixed(1)}% for ${explored.bestBand}.`}
          tableData={{
            columns: [
              { header: explored.label },
              { header: 'Exits', align: 'right' },
              { header: 'Headcount', align: 'right' },
              { header: 'Attrition Rate', align: 'right' },
            ],
            rows: explored.levels.map((l) => [
              l.level,
              l.exits,
              l.headcount,
              `${l.attritionRate.toFixed(2)}%`,
            ]),
          }}
          heightClass="h-[250px] sm:h-[280px]"
        />
      </div>
    </div>
  );
}
