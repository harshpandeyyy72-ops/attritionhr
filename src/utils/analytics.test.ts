import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_EMPLOYEE_DATA } from '../data/employeeData';
import { DEFAULT_FILTERS } from '../types/hr';
import {
  computeAllDriverGaps,
  computeDeptLevelHeatmap,
  computeExitReasons,
  computeGroupAttrition,
  computeJobSatisfactionStrip,
  computeMonthlyExits,
  computeOverviewMetrics,
  computePayQuartilesByLevel,
  computeSimulationScenario,
  computeStrongPerformerPanel,
  computeTopWatchlistSegments,
  filterEmployees,
  serializeFilteredCsv,
} from './analytics';
import { buildStoryOutput } from './storyEngine';

test('default dataset matches exact prompt KPIs and department counts', () => {
  assert.equal(DEFAULT_EMPLOYEE_DATA.length, 1200);

  const overview = computeOverviewMetrics(DEFAULT_EMPLOYEE_DATA);
  assert.equal(overview.headcount, 1200);
  assert.equal(overview.exits, 317);
  assert.equal(overview.attritionRate.toFixed(2), '26.42');
  assert.equal(overview.voluntaryExits, 278);
  assert.equal(overview.voluntaryShare.toFixed(1), '87.7');
  assert.equal(overview.avgTenureLeavers.toFixed(2), '3.22');
  assert.equal(overview.activeEmployees, 883);

  const depts = computeGroupAttrition(DEFAULT_EMPLOYEE_DATA, 'Department');
  const byName = new Map(depts.map((d) => [d.group, d]));

  assert.equal(byName.get('Customer Support')?.headcount, 170);
  assert.equal(byName.get('Customer Support')?.exits, 62);
  assert.equal(byName.get('Customer Support')?.attritionRate.toFixed(2), '36.47');

  assert.equal(byName.get('Sales')?.headcount, 275);
  assert.equal(byName.get('Sales')?.exits, 90);
  assert.equal(byName.get('Sales')?.attritionRate.toFixed(2), '32.73');

  assert.equal(byName.get('HR')?.headcount, 56);
  assert.equal(byName.get('HR')?.exits, 15);
  assert.equal(byName.get('HR')?.attritionRate.toFixed(2), '26.79');

  assert.equal(byName.get('Operations')?.headcount, 237);
  assert.equal(byName.get('Operations')?.exits, 61);
  assert.equal(byName.get('Operations')?.attritionRate.toFixed(2), '25.74');

  assert.equal(byName.get('Marketing')?.headcount, 104);
  assert.equal(byName.get('Marketing')?.exits, 24);
  assert.equal(byName.get('Marketing')?.attritionRate.toFixed(2), '23.08');

  assert.equal(byName.get('Finance')?.headcount, 97);
  assert.equal(byName.get('Finance')?.exits, 19);
  assert.equal(byName.get('Finance')?.attritionRate.toFixed(2), '19.59');

  assert.equal(byName.get('Technology')?.headcount, 261);
  assert.equal(byName.get('Technology')?.exits, 46);
  assert.equal(byName.get('Technology')?.attritionRate.toFixed(2), '17.62');
});

test('active employees have blank exit fields and leavers have YYYY-MM-DD dates', () => {
  for (const r of DEFAULT_EMPLOYEE_DATA) {
    if (r.Attrition === 'No') {
      assert.equal(r.Exit_Date, '');
      assert.equal(r.Exit_Type, '');
      assert.equal(r.Exit_Reason, '');
    } else {
      assert.match(r.Exit_Date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(r.Exit_Type === 'Voluntary' || r.Exit_Type === 'Involuntary');
      assert.ok(r.Exit_Reason.length > 0);
    }
  }
});

test('monthly exits cover Apr 2025 to Mar 2026 and sum to 317', () => {
  const monthly = computeMonthlyExits(DEFAULT_EMPLOYEE_DATA);
  assert.equal(monthly.length, 12);
  assert.equal(monthly[0].monthKey, '2025-04');
  assert.equal(monthly[11].monthKey, '2026-03');
  const sum = monthly.reduce((a, b) => a + b.exits, 0);
  assert.equal(sum, 317);
});

test('filtering updates counts, story headline, insight, and CSV export safely', () => {
  const csFiltered = filterEmployees(DEFAULT_EMPLOYEE_DATA, {
    ...DEFAULT_FILTERS,
    department: 'Customer Support',
  });
  assert.equal(csFiltered.length, 170);

  const defaultStory = buildStoryOutput(DEFAULT_EMPLOYEE_DATA, DEFAULT_FILTERS);
  const csStory = buildStoryOutput(csFiltered, { ...DEFAULT_FILTERS, department: 'Customer Support' });

  assert.ok(defaultStory.headline.includes('Customer Support'));
  assert.ok(defaultStory.headline.includes('36.47%'));
  assert.notEqual(defaultStory.insight, csStory.insight);
  assert.ok(csStory.insight.includes('associated with'));
  assert.equal(/caused by/i.test(csStory.insight), false);
  assert.equal(/\b(gender|age|employee_id|emp-\d+)\b/i.test(csStory.headline + ' ' + csStory.context + ' ' + csStory.insight), false);

  const csv = serializeFilteredCsv(csFiltered);
  const firstLine = csv.split('\n')[0];
  assert.equal(firstLine.includes('Employee_ID'), false);
  assert.equal(firstLine.includes('Gender'), false);
  assert.equal(firstLine.includes('Age'), false);
  assert.equal(csv.split('\n').length, 171);
});

test('heatmap, exit reasons, drivers, quartiles, strong performers, simulator, mood strip, and watchlist work cleanly', () => {
  const heatmap = computeDeptLevelHeatmap(DEFAULT_EMPLOYEE_DATA);
  assert.equal(heatmap.departments.length, 7);
  assert.equal(heatmap.levels.length, 4);
  assert.equal(heatmap.cells.length, 28);

  const reasonsAll = computeExitReasons(DEFAULT_EMPLOYEE_DATA, 'All');
  const reasonsVol = computeExitReasons(DEFAULT_EMPLOYEE_DATA, 'Voluntary');
  const reasonsInv = computeExitReasons(DEFAULT_EMPLOYEE_DATA, 'Involuntary');
  assert.equal(reasonsAll.total, 317);
  assert.equal(reasonsVol.total, 278);
  assert.equal(reasonsInv.total, 39);

  const drivers = computeAllDriverGaps(DEFAULT_EMPLOYEE_DATA);
  assert.equal(drivers.length, 6);
  assert.ok(drivers[0].gapPercentagePoints > 0);

  const quartiles = computePayQuartilesByLevel(DEFAULT_EMPLOYEE_DATA);
  assert.equal(quartiles.length, 16);

  const strong = computeStrongPerformerPanel(DEFAULT_EMPLOYEE_DATA);
  assert.ok(strong.headcount > 0);
  assert.ok(strong.exits >= 10);
  assert.equal(strong.topReasons.length, 3);

  const sim = computeSimulationScenario(DEFAULT_EMPLOYEE_DATA, 'All', 25, 250000);
  assert.equal(sim.currentExits, 317);
  assert.equal(sim.exitsAvoided, 79);

  const moodStrip = computeJobSatisfactionStrip(DEFAULT_EMPLOYEE_DATA);
  assert.equal(moodStrip.length, 5);
  assert.equal(
    moodStrip.reduce((sum, m) => sum + m.headcount, 0),
    1200,
  );
  assert.equal(
    moodStrip.reduce((sum, m) => sum + m.exits, 0),
    317,
  );

  const watchlist = computeTopWatchlistSegments(DEFAULT_EMPLOYEE_DATA, 10);
  assert.equal(watchlist.length, 10);
});
