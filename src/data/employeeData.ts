import type { EmployeeRecord } from '../types/hr';

interface DeptSpec {
  name: string;
  headcount: number;
  exits: number;
  voluntary: number;
  ctcBase: number;
  overtimeBias: number;
}

const DEPT_SPECS: DeptSpec[] = [
  { name: 'Customer Support', headcount: 170, exits: 62, voluntary: 55, ctcBase: 5.8, overtimeBias: 0.56 },
  { name: 'Sales', headcount: 275, exits: 90, voluntary: 80, ctcBase: 9.2, overtimeBias: 0.48 },
  { name: 'HR', headcount: 56, exits: 15, voluntary: 13, ctcBase: 8.6, overtimeBias: 0.24 },
  { name: 'Operations', headcount: 237, exits: 61, voluntary: 53, ctcBase: 8.1, overtimeBias: 0.42 },
  { name: 'Marketing', headcount: 104, exits: 24, voluntary: 21, ctcBase: 10.4, overtimeBias: 0.28 },
  { name: 'Finance', headcount: 97, exits: 19, voluntary: 16, ctcBase: 11.8, overtimeBias: 0.22 },
  { name: 'Technology', headcount: 261, exits: 46, voluntary: 40, ctcBase: 14.5, overtimeBias: 0.27 },
];

const JOB_LEVELS = ['Junior', 'Mid', 'Senior', 'Lead'] as const;
const LOCATIONS = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune'] as const;
const WORK_MODES = ['Onsite', 'Hybrid', 'Remote'] as const;
const GENDERS = ['Female', 'Male', 'Non-binary'] as const;

const VOLUNTARY_REASONS = [
  'Better pay',
  'Work-life balance',
  'Career growth',
  'Manager relationship',
  'Role mismatch',
  'Relocation',
] as const;

const INVOLUNTARY_REASONS = [
  'Performance',
  'Restructuring',
  'Policy compliance',
] as const;

// Apr 2025 to Mar 2026
const MONTHS: Array<{ year: number; month: number; days: number; weight: number }> = [
  { year: 2025, month: 4, days: 30, weight: 0.082 },
  { year: 2025, month: 5, days: 31, weight: 0.095 },
  { year: 2025, month: 6, days: 30, weight: 0.088 },
  { year: 2025, month: 7, days: 31, weight: 0.078 },
  { year: 2025, month: 8, days: 31, weight: 0.075 },
  { year: 2025, month: 9, days: 30, weight: 0.084 },
  { year: 2025, month: 10, days: 31, weight: 0.092 },
  { year: 2025, month: 11, days: 30, weight: 0.072 },
  { year: 2025, month: 12, days: 31, weight: 0.068 },
  { year: 2026, month: 1, days: 31, weight: 0.086 },
  { year: 2026, month: 2, days: 28, weight: 0.094 },
  { year: 2026, month: 3, days: 31, weight: 0.096 },
];

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(rng: () => number, items: readonly T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

function formatDate(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function generateEmployeeDataset(): EmployeeRecord[] {
  const rng = createRng(20250401);
  const rows: EmployeeRecord[] = [];
  let empCounter = 1;

  for (const dept of DEPT_SPECS) {
    // Build exact attrition & voluntary vector for this department
    const exitFlags: Array<'Yes' | 'No'> = [];
    for (let i = 0; i < dept.exits; i++) exitFlags.push('Yes');
    for (let i = dept.exits; i < dept.headcount; i++) exitFlags.push('No');
    // Shuffle deterministically
    for (let i = exitFlags.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [exitFlags[i], exitFlags[j]] = [exitFlags[j], exitFlags[i]];
    }

    const exitTypes: Array<'Voluntary' | 'Involuntary'> = [];
    for (let i = 0; i < dept.voluntary; i++) exitTypes.push('Voluntary');
    for (let i = dept.voluntary; i < dept.exits; i++) exitTypes.push('Involuntary');
    for (let i = exitTypes.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [exitTypes[i], exitTypes[j]] = [exitTypes[j], exitTypes[i]];
    }

    let exitIdx = 0;

    for (let idx = 0; idx < dept.headcount; idx++) {
      const isLeaver = exitFlags[idx] === 'Yes';
      const exitType = isLeaver ? exitTypes[exitIdx++] : '';

      // Job Level: leavers skew slightly more Junior/Mid
      const levelWeights = isLeaver
        ? dept.name === 'Customer Support'
          ? [0.54, 0.30, 0.12, 0.04]
          : [0.44, 0.34, 0.16, 0.06]
        : dept.name === 'Technology'
          ? [0.22, 0.36, 0.28, 0.14]
          : [0.30, 0.36, 0.23, 0.11];
      const jobLevel = pickWeighted(rng, JOB_LEVELS, levelWeights);

      const locationWeights =
        dept.name === 'Customer Support'
          ? [0.20, 0.16, 0.28, 0.18, 0.18]
          : dept.name === 'Sales'
            ? [0.21, 0.30, 0.24, 0.13, 0.12]
            : [0.28, 0.20, 0.18, 0.19, 0.15];
      const location = pickWeighted(rng, LOCATIONS, locationWeights);

      const workModeWeights =
        dept.name === 'Customer Support' || dept.name === 'Operations'
          ? isLeaver
            ? [0.64, 0.26, 0.10]
            : [0.50, 0.34, 0.16]
          : isLeaver
            ? [0.40, 0.42, 0.18]
            : [0.26, 0.48, 0.26];
      const workMode = pickWeighted(rng, WORK_MODES, workModeWeights);

      const commuteMinutes =
        workMode === 'Remote'
          ? Math.round(5 + rng() * 10)
          : Math.round(15 + rng() * (isLeaver ? 68 : 55));

      const overtimeProb = isLeaver
        ? Math.min(0.85, dept.overtimeBias + 0.28)
        : Math.max(0.10, dept.overtimeBias - 0.14);
      const overtime: 'Yes' | 'No' = rng() < overtimeProb ? 'Yes' : 'No';

      const jobSatisfaction = isLeaver
        ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.32, 0.31, 0.21, 0.11, 0.05])
        : pickWeighted(rng, [1, 2, 3, 4, 5], [0.06, 0.13, 0.27, 0.34, 0.20]);

      const wlb = isLeaver
        ? overtime === 'Yes'
          ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.38, 0.32, 0.18, 0.08, 0.04])
          : pickWeighted(rng, [1, 2, 3, 4, 5], [0.18, 0.28, 0.30, 0.16, 0.08])
        : overtime === 'Yes'
          ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.12, 0.22, 0.34, 0.22, 0.10])
          : pickWeighted(rng, [1, 2, 3, 4, 5], [0.05, 0.12, 0.28, 0.35, 0.20]);

      const managerRating = isLeaver
        ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.24, 0.30, 0.26, 0.13, 0.07])
        : pickWeighted(rng, [1, 2, 3, 4, 5], [0.05, 0.11, 0.28, 0.36, 0.20]);

      const performanceRating =
        exitType === 'Involuntary'
          ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.38, 0.38, 0.18, 0.04, 0.02])
          : isLeaver
            ? pickWeighted(rng, [1, 2, 3, 4, 5], [0.05, 0.13, 0.44, 0.26, 0.12])
            : pickWeighted(rng, [1, 2, 3, 4, 5], [0.04, 0.10, 0.42, 0.29, 0.15]);

      const yearsSincePromotion = isLeaver
        ? pickWeighted(rng, [0, 1, 2, 3, 4, 5, 6], [0.06, 0.12, 0.22, 0.26, 0.18, 0.10, 0.06])
        : pickWeighted(rng, [0, 1, 2, 3, 4, 5, 6], [0.16, 0.28, 0.26, 0.16, 0.08, 0.04, 0.02]);

      const trainingHours = isLeaver
        ? Math.round(4 + rng() * 28)
        : Math.round(12 + rng() * 44);

      const levelMultiplier =
        jobLevel === 'Junior'
          ? 0.72
          : jobLevel === 'Mid'
            ? 1.18
            : jobLevel === 'Senior'
              ? 1.85
              : 2.75;

      // Leavers tend to sit in lower pay band within level
      const payPosition = isLeaver ? 0.80 + rng() * 0.32 : 0.88 + rng() * 0.42;
      const annualCtcLakh = round2(dept.ctcBase * levelMultiplier * payPosition);

      const rawTenure = isLeaver
        ? 0.4 + rng() * 5.6
        : 0.6 + rng() * 10.5;
      const tenureYears = round2(rawTenure);

      const gender = pickWeighted(rng, GENDERS, [0.44, 0.54, 0.02]);
      const baseAge =
        jobLevel === 'Junior' ? 23 : jobLevel === 'Mid' ? 27 : jobLevel === 'Senior' ? 32 : 37;
      const age = Math.min(58, Math.round(baseAge + rng() * 8));

      let exitDate = '';
      let exitReason = '';
      if (isLeaver) {
        const monthSpec = pickWeighted(
          rng,
          MONTHS,
          MONTHS.map((m) => m.weight),
        );
        const day = 1 + Math.floor(rng() * monthSpec.days);
        exitDate = formatDate(monthSpec.year, monthSpec.month, day);

        if (exitType === 'Voluntary') {
          const reasonWeights = [
            annualCtcLakh < dept.ctcBase * levelMultiplier ? 0.34 : 0.20, // Better pay
            overtime === 'Yes' || wlb <= 2 ? 0.32 : 0.14, // Work-life balance
            yearsSincePromotion >= 3 ? 0.28 : 0.15, // Career growth
            managerRating <= 2 ? 0.28 : 0.12, // Manager relationship
            0.09, // Role mismatch
            0.06, // Relocation
          ];
          exitReason = pickWeighted(rng, VOLUNTARY_REASONS, reasonWeights);
        } else {
          exitReason = pickWeighted(rng, INVOLUNTARY_REASONS, [0.58, 0.32, 0.10]);
        }
      }

      const idNum = String(empCounter++).padStart(4, '0');
      rows.push({
        Employee_ID: `EMP-${idNum}`,
        Department: dept.name,
        Job_Level: jobLevel,
        Location: location,
        Gender: gender,
        Age: age,
        Tenure_Years: tenureYears,
        Annual_CTC_Lakh: annualCtcLakh,
        Work_Mode: workMode,
        Commute_Minutes: commuteMinutes,
        Overtime: overtime,
        Job_Satisfaction: jobSatisfaction,
        Work_Life_Balance: wlb,
        Manager_Rating: managerRating,
        Performance_Rating: performanceRating,
        Years_Since_Promotion: yearsSincePromotion,
        Training_Hours: trainingHours,
        Attrition: isLeaver ? 'Yes' : 'No',
        Exit_Date: exitDate,
        Exit_Type: exitType,
        Exit_Reason: exitReason,
      });
    }
  }

  // Calibrate leavers' Tenure_Years sum to EXACTLY 3.22 * 317 = 1020.74
  const leavers = rows.filter((r) => r.Attrition === 'Yes');
  const targetSumCents = Math.round(3.22 * leavers.length * 100);
  const currentSumCents = leavers.reduce((acc, r) => acc + Math.round(r.Tenure_Years * 100), 0);
  let diffCents = targetSumCents - currentSumCents;
  let pointer = 0;
  while (diffCents !== 0 && leavers.length > 0) {
    const rec = leavers[pointer % leavers.length];
    const currentCents = Math.round(rec.Tenure_Years * 100);
    const step = diffCents > 0 ? Math.min(diffCents, 25) : Math.max(diffCents, -25);
    const nextCents = currentCents + step;
    if (nextCents >= 30 && nextCents <= 950) {
      rec.Tenure_Years = nextCents / 100;
      diffCents -= step;
    }
    pointer++;
    if (pointer > 50000) break;
  }

  return rows;
}

export const DEFAULT_EMPLOYEE_DATA: EmployeeRecord[] = generateEmployeeDataset();
