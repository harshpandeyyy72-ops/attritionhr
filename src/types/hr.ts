export const REQUIRED_COLUMNS = [
  'Employee_ID',
  'Department',
  'Job_Level',
  'Location',
  'Gender',
  'Age',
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
] as const;

export type RequiredColumn = (typeof REQUIRED_COLUMNS)[number];

export interface EmployeeRecord {
  Employee_ID: string;
  Department: string;
  Job_Level: string;
  Location: string;
  Gender: string;
  Age: number;
  Tenure_Years: number;
  Annual_CTC_Lakh: number;
  Work_Mode: string;
  Commute_Minutes: number;
  Overtime: 'Yes' | 'No' | string;
  Job_Satisfaction: number;
  Work_Life_Balance: number;
  Manager_Rating: number;
  Performance_Rating: number;
  Years_Since_Promotion: number;
  Training_Hours: number;
  Attrition: 'Yes' | 'No';
  Exit_Date: string; // YYYY-MM-DD or ''
  Exit_Type: 'Voluntary' | 'Involuntary' | '' | string;
  Exit_Reason: string;
}

export type ExitPeriodFilter =
  | 'All'
  | 'Q1' // Apr to Jun 2025
  | 'Q2' // Jul to Sep 2025
  | 'Q3' // Oct to Dec 2025
  | 'Q4'; // Jan to Mar 2026

export interface FilterState {
  department: string;
  jobLevel: string;
  location: string;
  workMode: string;
  overtime: 'All' | 'Yes' | 'No';
  exitPeriod: ExitPeriodFilter;
}

export const DEFAULT_FILTERS: FilterState = {
  department: 'All',
  jobLevel: 'All',
  location: 'All',
  workMode: 'All',
  overtime: 'All',
  exitPeriod: 'All',
};

export interface OverviewMetrics {
  headcount: number;
  exits: number;
  attritionRate: number;
  voluntaryExits: number;
  voluntaryShare: number;
  involuntaryExits: number;
  avgTenureLeavers: number;
  activeEmployees: number;
  avgMonthlyPayInrLakh: number;
  strongPerformerHeadcount: number;
  strongPerformerExits: number;
  strongPerformerAttritionRate: number;
  exitsInSelectedPeriod: number;
}

export interface GroupAttritionRow {
  group: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  smallSample: boolean; // exits < 10
}

export interface MonthlyExitPoint {
  monthKey: string; // YYYY-MM
  label: string; // Apr 2025
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  exits: number;
  voluntary: number;
  involuntary: number;
}

export interface HeatmapCell {
  row: string;
  col: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  smallSample: boolean; // headcount < 10
}

export interface ExitReasonRow {
  reason: string;
  count: number;
  share: number;
}

export interface DriverLevelStat {
  level: string;
  headcount: number;
  exits: number;
  attritionRate: number;
}

export type DriverKey =
  | 'Overtime'
  | 'Job_Satisfaction'
  | 'Work_Life_Balance'
  | 'Manager_Rating'
  | 'Training_Hours'
  | 'Years_Since_Promotion';

export interface DriverGapSummary {
  key: DriverKey;
  label: string;
  worstBand: string;
  worstRate: number;
  bestBand: string;
  bestRate: number;
  gapPercentagePoints: number;
  levels: DriverLevelStat[];
}

export interface DeptBubblePoint {
  department: string;
  avgSatisfaction: number;
  avgManagerRating: number;
  headcount: number;
  exits: number;
  attritionRate: number;
}

export interface PayQuartileRow {
  jobLevel: string;
  quartile: 'Q1 (Lowest)' | 'Q2' | 'Q3' | 'Q4 (Highest)';
  headcount: number;
  exits: number;
  attritionRate: number;
  medianCtc: number;
}

export interface WatchlistSegment {
  department: string;
  jobLevel: string;
  location: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  topReason: string;
  smallSample: boolean;
}

export interface StoryOutput {
  headline: string;
  headlineGroup: string | null;
  headlineRate: number | null;
  overallRate: number;
  context: string;
  insight: string;
  actions: Array<{
    reason: string;
    shareLabel: string;
    recommendation: string;
    target: string;
  }>;
}
