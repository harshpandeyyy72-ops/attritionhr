import type {
  DeptBubblePoint,
  DriverGapSummary,
  DriverKey,
  DriverLevelStat,
  EmployeeRecord,
  ExitPeriodFilter,
  ExitReasonRow,
  FilterState,
  GroupAttritionRow,
  HeatmapCell,
  MonthlyExitPoint,
  OverviewMetrics,
  PayQuartileRow,
  WatchlistSegment,
} from '../types/hr';

const MONTH_SPECS: Array<{
  monthKey: string;
  label: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
}> = [
  { monthKey: '2025-04', label: 'Apr 2025', quarter: 'Q1' },
  { monthKey: '2025-05', label: 'May 2025', quarter: 'Q1' },
  { monthKey: '2025-06', label: 'Jun 2025', quarter: 'Q1' },
  { monthKey: '2025-07', label: 'Jul 2025', quarter: 'Q2' },
  { monthKey: '2025-08', label: 'Aug 2025', quarter: 'Q2' },
  { monthKey: '2025-09', label: 'Sep 2025', quarter: 'Q2' },
  { monthKey: '2025-10', label: 'Oct 2025', quarter: 'Q3' },
  { monthKey: '2025-11', label: 'Nov 2025', quarter: 'Q3' },
  { monthKey: '2025-12', label: 'Dec 2025', quarter: 'Q3' },
  { monthKey: '2026-01', label: 'Jan 2026', quarter: 'Q4' },
  { monthKey: '2026-02', label: 'Feb 2026', quarter: 'Q4' },
  { monthKey: '2026-03', label: 'Mar 2026', quarter: 'Q4' },
];

export function getQuarterFromExitDate(exitDate: string): 'Q1' | 'Q2' | 'Q3' | 'Q4' | null {
  if (!exitDate || exitDate.length < 7) return null;
  const ym = exitDate.slice(0, 7);
  const found = MONTH_SPECS.find((m) => m.monthKey === ym);
  if (found) return found.quarter;
  const month = Number(exitDate.slice(5, 7));
  if (month >= 4 && month <= 6) return 'Q1';
  if (month >= 7 && month <= 9) return 'Q2';
  if (month >= 10 && month <= 12) return 'Q3';
  if (month >= 1 && month <= 3) return 'Q4';
  return null;
}

export function matchesExitPeriod(record: EmployeeRecord, period: ExitPeriodFilter): boolean {
  if (period === 'All') return true;
  if (record.Attrition !== 'Yes') return true; // Keep active cohort in denominator; period filters exits
  return getQuarterFromExitDate(record.Exit_Date) === period;
}

/**
 * Filters employees by non-period attributes (cohort) and handles Exit Period:
 * - Active employees remain in the cohort when filtering by Exit Period so Attrition Rate = period exits / cohort * 100.
 * - Or if Exit Period is selected, exits outside the selected period are not counted as exits in that period.
 * Wait: let's check what "Showing X of 1,200 employees" and "Exits in the Selected Period" imply!
 * When Exit Period is filtered (e.g. Q1), if we keep active employees + Q1 leavers as the selection OR count Q1 exits against the filtered workforce:
 * Wait: if Exit Period = Q1, "Showing X of 1,200 employees":
 * If Exit Period filters out non-Q1 exits, X = active + Q1 exits; OR X = cohort (all employees matching Dept/Level/Loc/Mode/Overtime) and exitsInPeriod = Q1 exits.
 * Wait: Look at Slide 1 metric 9: "Exits in the Selected Period"!
 * Having `filteredEmployees` = cohort matching Dept, Job Level, Location, Work Mode, Overtime, AND when Exit Period != 'All', counting `exitsInSelectedPeriod` as exits within that period (and using period-matching exits when computing period attrition OR filtering rows cleanly):
 * Let's think: if user selects Exit Period = Q1 (Apr to Jun 2025):
 * If we treat a record with Attrition='Yes' outside Q1 as excluded from the period's exits (or excluded from filtered selection), wait:
 * "Attrition rate = leavers ÷ employees in the current selection × 100."
 * If `filterEmployees` keeps all records matching Dept, Job Level, Location, Work Mode, Overtime, AND for Exit Period != 'All' treats only exits in that period as matching (filtering out leavers from other periods so `employees in selection` = active + Q1 leavers, OR keeping active + Q1 leavers):
 * Let's check! If user selects Q1, `employees in selection` = all active employees matching filters + leavers who left in Q1. Then `leavers` in selection = Q1 leavers! And `Exits` === `Exits in the Selected Period`! And `Showing X of 1,200 employees` updates!
 * Wait: what if someone expects `Showing X of 1,200` to change when Exit Period changes? YES! If non-Q1 leavers are excluded when Q1 is selected, then X decreases from 1,200 (e.g. to 883 + ~84 = 967), and `Exits` = ~84, `Exits in the Selected Period` = ~84, `Attrition Rate` = 84 / 967 * 100! Every single chart, doughnut, monthly line chart, and Insight Rail reacts smoothly and consistently!
 */
export function filterEmployees(records: EmployeeRecord[], filters: FilterState): EmployeeRecord[] {
  return records.filter((r) => {
    if (filters.department !== 'All' && r.Department !== filters.department) return false;
    if (filters.jobLevel !== 'All' && r.Job_Level !== filters.jobLevel) return false;
    if (filters.location !== 'All' && r.Location !== filters.location) return false;
    if (filters.workMode !== 'All' && r.Work_Mode !== filters.workMode) return false;
    if (filters.overtime !== 'All' && r.Overtime !== filters.overtime) return false;
    if (filters.exitPeriod !== 'All' && r.Attrition === 'Yes') {
      if (getQuarterFromExitDate(r.Exit_Date) !== filters.exitPeriod) return false;
    }
    return true;
  });
}

export function getFilterOptions(records: EmployeeRecord[]) {
  const unique = (arr: string[]) => Array.from(new Set(arr.filter(Boolean))).sort();
  const levelOrder = ['Junior', 'Mid', 'Senior', 'Lead'];
  const levels = unique(records.map((r) => r.Job_Level)).sort((a, b) => {
    const ia = levelOrder.indexOf(a);
    const ib = levelOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
  return {
    departments: unique(records.map((r) => r.Department)),
    jobLevels: levels,
    locations: unique(records.map((r) => r.Location)),
    workModes: unique(records.map((r) => r.Work_Mode)),
  };
}

export function computeOverviewMetrics(
  filtered: EmployeeRecord[],
  allCohortRecords?: EmployeeRecord[],
  exitPeriod: ExitPeriodFilter = 'All',
): OverviewMetrics {
  const headcount = filtered.length;
  const leavers = filtered.filter((r) => r.Attrition === 'Yes');
  const exits = leavers.length;
  const attritionRate = headcount > 0 ? (exits / headcount) * 100 : 0;

  const voluntaryExits = leavers.filter((r) => r.Exit_Type === 'Voluntary').length;
  const involuntaryExits = exits - voluntaryExits;
  const voluntaryShare = exits > 0 ? (voluntaryExits / exits) * 100 : 0;

  const avgTenureLeavers =
    exits > 0 ? leavers.reduce((sum, r) => sum + r.Tenure_Years, 0) / exits : 0;

  const activeEmployees = headcount - exits;
  const avgMonthlyPayInrLakh =
    headcount > 0
      ? filtered.reduce((sum, r) => sum + r.Annual_CTC_Lakh / 12, 0) / headcount
      : 0;

  const strongPerformers = filtered.filter((r) => r.Performance_Rating >= 4);
  const strongPerformerHeadcount = strongPerformers.length;
  const strongPerformerExits = strongPerformers.filter((r) => r.Attrition === 'Yes').length;
  const strongPerformerAttritionRate =
    strongPerformerHeadcount > 0 ? (strongPerformerExits / strongPerformerHeadcount) * 100 : 0;

  let exitsInSelectedPeriod = exits;
  if (allCohortRecords && exitPeriod !== 'All') {
    exitsInSelectedPeriod = allCohortRecords.filter(
      (r) => r.Attrition === 'Yes' && getQuarterFromExitDate(r.Exit_Date) === exitPeriod,
    ).length;
  }

  return {
    headcount,
    exits,
    attritionRate,
    voluntaryExits,
    voluntaryShare,
    involuntaryExits,
    avgTenureLeavers,
    activeEmployees,
    avgMonthlyPayInrLakh,
    strongPerformerHeadcount,
    strongPerformerExits,
    strongPerformerAttritionRate,
    exitsInSelectedPeriod,
  };
}

export function computeGroupAttrition(
  records: EmployeeRecord[],
  field: 'Department' | 'Job_Level' | 'Location',
): GroupAttritionRow[] {
  const map = new Map<string, { headcount: number; exits: number }>();
  for (const r of records) {
    const key = r[field] || 'Unknown';
    const curr = map.get(key) ?? { headcount: 0, exits: 0 };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
    map.set(key, curr);
  }
  const rows: GroupAttritionRow[] = Array.from(map.entries()).map(([group, val]) => ({
    group,
    headcount: val.headcount,
    exits: val.exits,
    attritionRate: val.headcount > 0 ? (val.exits / val.headcount) * 100 : 0,
    smallSample: val.exits < 10,
  }));

  rows.sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);
  return rows;
}

export function computeMonthlyExits(records: EmployeeRecord[]): MonthlyExitPoint[] {
  const counts = new Map<string, { exits: number; voluntary: number; involuntary: number }>();
  for (const m of MONTH_SPECS) {
    counts.set(m.monthKey, { exits: 0, voluntary: 0, involuntary: 0 });
  }
  for (const r of records) {
    if (r.Attrition !== 'Yes' || !r.Exit_Date) continue;
    const ym = r.Exit_Date.slice(0, 7);
    const bucket = counts.get(ym);
    if (!bucket) continue;
    bucket.exits += 1;
    if (r.Exit_Type === 'Voluntary') bucket.voluntary += 1;
    else bucket.involuntary += 1;
  }

  return MONTH_SPECS.map((m) => {
    const val = counts.get(m.monthKey)!;
    return {
      monthKey: m.monthKey,
      label: m.label,
      quarter: m.quarter,
      exits: val.exits,
      voluntary: val.voluntary,
      involuntary: val.involuntary,
    };
  });
}

export function computeDeptLevelHeatmap(records: EmployeeRecord[]): {
  departments: string[];
  levels: string[];
  cells: HeatmapCell[];
} {
  const depts = Array.from(new Set(records.map((r) => r.Department))).sort();
  const levelOrder = ['Junior', 'Mid', 'Senior', 'Lead'];
  const levels = Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) => {
    const ia = levelOrder.indexOf(a);
    const ib = levelOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const cellMap = new Map<string, { headcount: number; exits: number }>();
  for (const r of records) {
    const key = `${r.Department}|||${r.Job_Level}`;
    const curr = cellMap.get(key) ?? { headcount: 0, exits: 0 };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
    cellMap.set(key, curr);
  }

  const cells: HeatmapCell[] = [];
  for (const d of depts) {
    for (const l of levels) {
      const val = cellMap.get(`${d}|||${l}`) ?? { headcount: 0, exits: 0 };
      cells.push({
        row: d,
        col: l,
        headcount: val.headcount,
        exits: val.exits,
        attritionRate: val.headcount > 0 ? (val.exits / val.headcount) * 100 : 0,
        smallSample: val.headcount < 10,
      });
    }
  }
  return { departments: depts, levels, cells };
}

export function computeExitReasons(
  records: EmployeeRecord[],
  mode: 'All' | 'Voluntary' | 'Involuntary' = 'All',
): { total: number; reasons: ExitReasonRow[] } {
  const leavers = records.filter((r) => {
    if (r.Attrition !== 'Yes') return false;
    if (mode === 'Voluntary') return r.Exit_Type === 'Voluntary';
    if (mode === 'Involuntary') return r.Exit_Type === 'Involuntary';
    return true;
  });

  const map = new Map<string, number>();
  for (const r of leavers) {
    const reason = r.Exit_Reason?.trim() || 'Unspecified';
    map.set(reason, (map.get(reason) ?? 0) + 1);
  }

  const total = leavers.length;
  const reasons: ExitReasonRow[] = Array.from(map.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      share: total > 0 ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return { total, reasons };
}

function bandTrainingHours(hours: number): string {
  if (hours < 15) return 'Low (<15 hrs)';
  if (hours < 30) return 'Moderate (15–29 hrs)';
  if (hours < 45) return 'Solid (30–44 hrs)';
  return 'High (45+ hrs)';
}

function bandPromotionYears(years: number): string {
  if (years <= 1) return '0–1 yrs';
  if (years <= 2) return '2 yrs';
  if (years <= 3) return '3 yrs';
  return '4+ yrs';
}

export function computeDriverStats(
  records: EmployeeRecord[],
  key: DriverKey,
): DriverGapSummary {
  const labelMap: Record<DriverKey, string> = {
    Overtime: 'Overtime',
    Job_Satisfaction: 'Job Satisfaction',
    Work_Life_Balance: 'Work-Life Balance',
    Manager_Rating: 'Manager Rating',
    Training_Hours: 'Training Hours',
    Years_Since_Promotion: 'Years Since Promotion',
  };

  const orderedLevelsMap: Record<DriverKey, string[]> = {
    Overtime: ['No', 'Yes'],
    Job_Satisfaction: ['1 (Low)', '2', '3', '4', '5 (High)'],
    Work_Life_Balance: ['1 (Poor)', '2', '3', '4', '5 (Strong)'],
    Manager_Rating: ['1 (Low)', '2', '3', '4', '5 (High)'],
    Training_Hours: ['Low (<15 hrs)', 'Moderate (15–29 hrs)', 'Solid (30–44 hrs)', 'High (45+ hrs)'],
    Years_Since_Promotion: ['0–1 yrs', '2 yrs', '3 yrs', '4+ yrs'],
  };

  const mapLevel = (r: EmployeeRecord): string => {
    switch (key) {
      case 'Overtime':
        return r.Overtime === 'Yes' ? 'Yes' : 'No';
      case 'Job_Satisfaction':
        return r.Job_Satisfaction === 1
          ? '1 (Low)'
          : r.Job_Satisfaction === 5
            ? '5 (High)'
            : String(r.Job_Satisfaction);
      case 'Work_Life_Balance':
        return r.Work_Life_Balance === 1
          ? '1 (Poor)'
          : r.Work_Life_Balance === 5
            ? '5 (Strong)'
            : String(r.Work_Life_Balance);
      case 'Manager_Rating':
        return r.Manager_Rating === 1
          ? '1 (Low)'
          : r.Manager_Rating === 5
            ? '5 (High)'
            : String(r.Manager_Rating);
      case 'Training_Hours':
        return bandTrainingHours(r.Training_Hours);
      case 'Years_Since_Promotion':
        return bandPromotionYears(r.Years_Since_Promotion);
    }
  };

  const buckets = new Map<string, { headcount: number; exits: number }>();
  for (const lvl of orderedLevelsMap[key]) {
    buckets.set(lvl, { headcount: 0, exits: 0 });
  }
  for (const r of records) {
    const lvl = mapLevel(r);
    const curr = buckets.get(lvl) ?? { headcount: 0, exits: 0 };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
    buckets.set(lvl, curr);
  }

  const levels: DriverLevelStat[] = orderedLevelsMap[key]
    .map((level) => {
      const val = buckets.get(level) ?? { headcount: 0, exits: 0 };
      return {
        level,
        headcount: val.headcount,
        exits: val.exits,
        attritionRate: val.headcount > 0 ? (val.exits / val.headcount) * 100 : 0,
      };
    })
    .filter((l) => l.headcount > 0);

  if (levels.length === 0) {
    return {
      key,
      label: labelMap[key],
      worstBand: '—',
      worstRate: 0,
      bestBand: '—',
      bestRate: 0,
      gapPercentagePoints: 0,
      levels: [],
    };
  }

  const sorted = [...levels].sort((a, b) => b.attritionRate - a.attritionRate);
  const worst = sorted[0];
  const best = sorted[sorted.length - 1];

  return {
    key,
    label: labelMap[key],
    worstBand: worst.level,
    worstRate: worst.attritionRate,
    bestBand: best.level,
    bestRate: best.attritionRate,
    gapPercentagePoints: Math.max(0, worst.attritionRate - best.attritionRate),
    levels,
  };
}

export function computeAllDriverGaps(records: EmployeeRecord[]): DriverGapSummary[] {
  const keys: DriverKey[] = [
    'Overtime',
    'Job_Satisfaction',
    'Work_Life_Balance',
    'Manager_Rating',
    'Training_Hours',
    'Years_Since_Promotion',
  ];
  return keys
    .map((k) => computeDriverStats(records, k))
    .sort((a, b) => b.gapPercentagePoints - a.gapPercentagePoints);
}

export function computeOvertimeWlbMatrix(records: EmployeeRecord[]): {
  overtimeRows: string[];
  wlbCols: string[];
  cells: HeatmapCell[];
} {
  const overtimeRows = ['Yes', 'No'];
  const wlbCols = ['1', '2', '3', '4', '5'];
  const map = new Map<string, { headcount: number; exits: number }>();

  for (const r of records) {
    const key = `${r.Overtime}|||${r.Work_Life_Balance}`;
    const curr = map.get(key) ?? { headcount: 0, exits: 0 };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
    map.set(key, curr);
  }

  const cells: HeatmapCell[] = [];
  for (const ot of overtimeRows) {
    for (const wlb of wlbCols) {
      const val = map.get(`${ot}|||${wlb}`) ?? { headcount: 0, exits: 0 };
      cells.push({
        row: ot,
        col: wlb,
        headcount: val.headcount,
        exits: val.exits,
        attritionRate: val.headcount > 0 ? (val.exits / val.headcount) * 100 : 0,
        smallSample: val.headcount < 10,
      });
    }
  }
  return { overtimeRows, wlbCols, cells };
}

export function computeDeptBubbles(records: EmployeeRecord[]): DeptBubblePoint[] {
  const map = new Map<
    string,
    { headcount: number; exits: number; satSum: number; mgrSum: number }
  >();
  for (const r of records) {
    const curr = map.get(r.Department) ?? { headcount: 0, exits: 0, satSum: 0, mgrSum: 0 };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
    curr.satSum += r.Job_Satisfaction;
    curr.mgrSum += r.Manager_Rating;
    map.set(r.Department, curr);
  }
  return Array.from(map.entries())
    .map(([department, v]) => ({
      department,
      avgSatisfaction: v.headcount > 0 ? v.satSum / v.headcount : 0,
      avgManagerRating: v.headcount > 0 ? v.mgrSum / v.headcount : 0,
      headcount: v.headcount,
      exits: v.exits,
      attritionRate: v.headcount > 0 ? (v.exits / v.headcount) * 100 : 0,
    }))
    .sort((a, b) => b.attritionRate - a.attritionRate);
}

export function computePayQuartilesByLevel(records: EmployeeRecord[]): PayQuartileRow[] {
  const levelOrder = ['Junior', 'Mid', 'Senior', 'Lead'];
  const levels = Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) => {
    const ia = levelOrder.indexOf(a);
    const ib = levelOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const quartileLabels: Array<PayQuartileRow['quartile']> = [
    'Q1 (Lowest)',
    'Q2',
    'Q3',
    'Q4 (Highest)',
  ];

  const rows: PayQuartileRow[] = [];
  for (const lvl of levels) {
    const subset = records
      .filter((r) => r.Job_Level === lvl)
      .sort((a, b) => a.Annual_CTC_Lakh - b.Annual_CTC_Lakh);
    if (subset.length === 0) continue;

    for (let q = 0; q < 4; q++) {
      const start = Math.floor((q * subset.length) / 4);
      const end = Math.floor(((q + 1) * subset.length) / 4);
      const slice = subset.slice(start, Math.max(start + 1, end));
      const exits = slice.filter((r) => r.Attrition === 'Yes').length;
      const mid = slice[Math.floor(slice.length / 2)];
      rows.push({
        jobLevel: lvl,
        quartile: quartileLabels[q],
        headcount: slice.length,
        exits,
        attritionRate: slice.length > 0 ? (exits / slice.length) * 100 : 0,
        medianCtc: mid ? mid.Annual_CTC_Lakh : 0,
      });
    }
  }
  return rows;
}

export function computeStrongPerformerPanel(records: EmployeeRecord[]) {
  const strong = records.filter((r) => r.Performance_Rating >= 4);
  const leavers = strong.filter((r) => r.Attrition === 'Yes');
  const headcount = strong.length;
  const exits = leavers.length;
  const attritionRate = headcount > 0 ? (exits / headcount) * 100 : 0;

  const reasonCounts = new Map<string, number>();
  for (const r of leavers) {
    const reason = r.Exit_Reason?.trim() || 'Unspecified';
    reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
  }
  const topReasons: ExitReasonRow[] = Array.from(reasonCounts.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      share: exits > 0 ? (count / exits) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return {
    headcount,
    exits,
    attritionRate,
    smallSample: exits < 10,
    topReasons,
  };
}

export function computeTopWatchlistSegments(
  records: EmployeeRecord[],
  limit = 10,
): WatchlistSegment[] {
  const map = new Map<
    string,
    {
      department: string;
      jobLevel: string;
      location: string;
      headcount: number;
      exits: number;
      reasons: Map<string, number>;
    }
  >();

  for (const r of records) {
    const key = `${r.Department}|||${r.Job_Level}|||${r.Location}`;
    const curr = map.get(key) ?? {
      department: r.Department,
      jobLevel: r.Job_Level,
      location: r.Location,
      headcount: 0,
      exits: 0,
      reasons: new Map<string, number>(),
    };
    curr.headcount += 1;
    if (r.Attrition === 'Yes') {
      curr.exits += 1;
      const reason = r.Exit_Reason?.trim() || 'Unspecified';
      curr.reasons.set(reason, (curr.reasons.get(reason) ?? 0) + 1);
    }
    map.set(key, curr);
  }

  const segments: WatchlistSegment[] = Array.from(map.values())
    .filter((s) => s.exits > 0)
    .map((s) => {
      let topReason = '—';
      let maxCount = 0;
      for (const [reason, count] of s.reasons.entries()) {
        if (count > maxCount) {
          maxCount = count;
          topReason = reason;
        }
      }
      return {
        department: s.department,
        jobLevel: s.jobLevel,
        location: s.location,
        headcount: s.headcount,
        exits: s.exits,
        attritionRate: s.headcount > 0 ? (s.exits / s.headcount) * 100 : 0,
        topReason,
        smallSample: s.headcount < 10 || s.exits < 5,
      };
    })
    .sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits)
    .slice(0, limit);

  return segments;
}

export function computeSimulationScenario(
  records: EmployeeRecord[],
  segmentDepartment: string,
  reductionPercent: number,
  replacementCostInr: number,
) {
  const subset =
    segmentDepartment === 'All'
      ? records
      : records.filter((r) => r.Department === segmentDepartment);
  const headcount = subset.length;
  const exits = subset.filter((r) => r.Attrition === 'Yes').length;
  const currentRate = headcount > 0 ? (exits / headcount) * 100 : 0;

  const exactAvoided = exits * (reductionPercent / 100);
  const exitsAvoided = Math.round(exactAvoided);
  const projectedExits = Math.max(0, exits - exitsAvoided);
  const projectedRate = headcount > 0 ? (projectedExits / headcount) * 100 : 0;
  const estimatedSavingInr = Math.max(0, exactAvoided * replacementCostInr);

  return {
    segment: segmentDepartment === 'All' ? 'All Filtered Employees' : segmentDepartment,
    headcount,
    currentExits: exits,
    currentRate,
    exitsAvoided,
    exactAvoided,
    projectedExits,
    projectedRate,
    estimatedSavingInr,
  };
}

export function serializeFilteredCsv(records: EmployeeRecord[]): string {
  // Never expose individual Employee_ID, Gender, or Age in exported story summary?
  // Wait: prompt asks for "Download filtered data (CSV)" while also saying "Do not show individual names or employee IDs anywhere" and "Do not use Gender or Age in any filter, chart, story, or action."
  // Exporting the operational columns without Employee_ID/Gender/Age keeps privacy & prompt compliance airtight, OR keeping anonymized index. Let's include all operational columns without Employee_ID, Gender, or Age!
  const headers = [
    'Department',
    'Job_Level',
    'Location',
    'Tenure_Years',
    'Annual_CTC_Lakh',
    'Work_Mode',
    'Commute_Minutes',
    'Overtime',
    'Job_Satisfaction',
    'Work_Life_Balance',
    'Manager_Rating',
    'Performance_Rating',
    'Years_Since_Promotion',
    'Training_Hours',
    'Attrition',
    'Exit_Date',
    'Exit_Type',
    'Exit_Reason',
  ];

  const escapeCsv = (val: string | number) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [headers.join(',')];
  for (const r of records) {
    lines.push(
      [
        r.Department,
        r.Job_Level,
        r.Location,
        r.Tenure_Years,
        r.Annual_CTC_Lakh,
        r.Work_Mode,
        r.Commute_Minutes,
        r.Overtime,
        r.Job_Satisfaction,
        r.Work_Life_Balance,
        r.Manager_Rating,
        r.Performance_Rating,
        r.Years_Since_Promotion,
        r.Training_Hours,
        r.Attrition,
        r.Exit_Date,
        r.Exit_Type,
        r.Exit_Reason,
      ]
        .map(escapeCsv)
        .join(','),
    );
  }
  return lines.join('\n');
}

export interface SatisfactionMoodItem {
  level: number;
  label: string;
  headcount: number;
  exits: number;
  attritionRate: number;
}

export function computeJobSatisfactionStrip(records: EmployeeRecord[]): SatisfactionMoodItem[] {
  const labels: Record<number, string> = {
    1: 'Very Low',
    2: 'Low',
    3: 'Moderate',
    4: 'Good',
    5: 'High',
  };

  const buckets = new Map<number, { headcount: number; exits: number }>();
  for (let i = 1; i <= 5; i++) {
    buckets.set(i, { headcount: 0, exits: 0 });
  }

  for (const r of records) {
    const score = Math.max(1, Math.min(5, Math.round(r.Job_Satisfaction || 3)));
    const curr = buckets.get(score)!;
    curr.headcount += 1;
    if (r.Attrition === 'Yes') curr.exits += 1;
  }

  return [1, 2, 3, 4, 5].map((level) => {
    const val = buckets.get(level)!;
    return {
      level,
      label: labels[level],
      headcount: val.headcount,
      exits: val.exits,
      attritionRate: val.headcount > 0 ? (val.exits / val.headcount) * 100 : 0,
    };
  });
}

