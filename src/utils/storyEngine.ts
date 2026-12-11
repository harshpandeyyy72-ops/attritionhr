import type { EmployeeRecord, FilterState, StoryOutput } from '../types/hr';
import {
  computeAllDriverGaps,
  computeExitReasons,
  computeGroupAttrition,
  computeOverviewMetrics,
  computeStrongPerformerPanel,
} from './analytics';

interface ReasonActionRule {
  recommendation: string;
  target: string;
}

const ACTION_PLAYBOOK: Record<string, ReasonActionRule> = {
  'Better pay': {
    recommendation:
      'Audit lower-quartile pay bands within affected job levels and prioritize targeted retention adjustments before annual cycles.',
    target: 'Target: lift lower-quartile pay competitiveness to market median and cut pay-related exits by 25% over 2 quarters.',
  },
  'Work-life balance': {
    recommendation:
      'Cap consecutive overtime weeks in high-strain teams and introduce predictable shift handoffs and recovery windows.',
    target: 'Target: reduce chronic overtime prevalence by 30% and lift Work-Life Balance scores >= 3 within 90 days.',
  },
  'Manager relationship': {
    recommendation:
      'Pair teams reporting low manager ratings with structured 1-on-1 coaching, skip-level check-ins, and manager feedback training.',
    target: 'Target: raise average Manager Rating above 3.5 in flagged teams and reduce manager-linked exits by 25% within 2 quarters.',
  },
  'Career growth': {
    recommendation:
      'Establish transparent 18-month progression milestones, lateral mobility tracks, and structured training hours for mid-tenure staff.',
    target: 'Target: provide documented growth plans to 100% of employees at 2+ years without promotion within 60 days.',
  },
  'Role mismatch': {
    recommendation:
      'Refine role scoping during onboarding and launch 90-day role-fit check-ins with internal transfer pathways.',
    target: 'Target: reduce early-tenure role-mismatch exits by 20% across the next two hiring cohorts.',
  },
  Relocation: {
    recommendation:
      'Expand hybrid or remote flexibility for eligible roles when employees face location changes.',
    target: 'Target: retain at least 30% of relocation-risk employees through flexible hub arrangements.',
  },
  Performance: {
    recommendation:
      'Introduce earlier coaching checkpoints and calibrated skill training before formal performance interventions.',
    target: 'Target: increase pre-review coaching completion to 95% and trim involuntary performance exits by 15%.',
  },
  Restructuring: {
    recommendation:
      'Prioritize internal redeployment boards and proactive reskilling before role consolidations take effect.',
    target: 'Target: redeploy at least 25% of impacted employees into adjacent open roles.',
  },
};

const DEFAULT_ACTION: ReasonActionRule = {
  recommendation:
    'Run structured exit-pattern reviews and targeted stay interviews across high-turnover departments.',
  target: 'Target: reduce overall attrition by 20% in priority segments over the next 2 quarters.',
};

export function formatFilterSummary(filters: FilterState): string {
  const active: string[] = [];
  if (filters.department !== 'All') active.push(`Dept: ${filters.department}`);
  if (filters.jobLevel !== 'All') active.push(`Level: ${filters.jobLevel}`);
  if (filters.location !== 'All') active.push(`Location: ${filters.location}`);
  if (filters.workMode !== 'All') active.push(`Mode: ${filters.workMode}`);
  if (filters.overtime !== 'All') active.push(`Overtime: ${filters.overtime}`);
  if (filters.exitPeriod !== 'All') {
    const periodNames: Record<string, string> = {
      Q1: 'Q1 (Apr–Jun 2025)',
      Q2: 'Q2 (Jul–Sep 2025)',
      Q3: 'Q3 (Oct–Dec 2025)',
      Q4: 'Q4 (Jan–Mar 2026)',
    };
    active.push(`Period: ${periodNames[filters.exitPeriod] ?? filters.exitPeriod}`);
  }
  return active.length > 0 ? active.join(' · ') : 'All departments, levels, locations, and quarters';
}

export function buildStoryOutput(
  filtered: EmployeeRecord[],
  filters: FilterState,
): StoryOutput {
  const overview = computeOverviewMetrics(filtered);
  const overallRate = overview.attritionRate;

  if (filtered.length === 0) {
    return {
      headline: 'No employees match the current filter combination.',
      headlineGroup: null,
      headlineRate: null,
      overallRate: 0,
      context: 'Adjust or reset the active filters to inspect workforce segments.',
      insight: 'No attrition patterns can be observed until at least one cohort is included.',
      actions: [],
    };
  }

  // Determine grouping dimension for headline:
  // Prefer Department unless filtered to a single Department (then Job Level, then Location).
  const groupDim: 'Department' | 'Job_Level' | 'Location' =
    filters.department === 'All'
      ? 'Department'
      : filters.jobLevel === 'All'
        ? 'Job_Level'
        : 'Location';

  const groups = computeGroupAttrition(filtered, groupDim);
  const eligibleGroups = groups.filter((g) => g.exits >= 10);
  const topGroup = eligibleGroups.length > 0 ? eligibleGroups[0] : null;

  let headline: string;
  if (topGroup) {
    const diff = topGroup.attritionRate - overallRate;
    const diffStr =
      Math.abs(diff) < 0.05
        ? 'in line with the overall rate'
        : diff > 0
          ? `${diff.toFixed(2)} pts above the overall ${overallRate.toFixed(2)}% rate`
          : `${Math.abs(diff).toFixed(2)} pts below the overall ${overallRate.toFixed(2)}% rate`;
    headline = `${topGroup.group} leads attrition at ${topGroup.attritionRate.toFixed(2)}% (${topGroup.exits} of ${topGroup.headcount}), ${diffStr}.`;
  } else if (overview.exits > 0) {
    const fallbackTop = groups[0];
    headline = `Overall attrition stands at ${overallRate.toFixed(2)}% (${overview.exits} of ${overview.headcount}); no single group reaches 10 exits (highest: ${fallbackTop.group} at ${fallbackTop.exits} exits).`;
  } else {
    headline = `No exits recorded among the ${overview.headcount.toLocaleString()} employees in this selection.`;
  }

  // Context sentence (always reflects filtered scope & numbers)
  const filterLabel = formatFilterSummary(filters);
  const context = `Across ${overview.headcount.toLocaleString()} employees (${filterLabel}), ${overview.exits.toLocaleString()} exited (${overallRate.toFixed(2)}%), with ${overview.voluntaryExits.toLocaleString()} voluntary departures (${overview.voluntaryShare.toFixed(1)}% of exits) and an average leaver tenure of ${overview.avgTenureLeavers.toFixed(2)} years.`;

  // Insight sentence (always reacts to filtered drivers, strong performers, and exit reasons)
  const driverGaps = computeAllDriverGaps(filtered);
  const topDriver = driverGaps[0];
  const reasonsData = computeExitReasons(filtered, 'All');
  const topReason = reasonsData.reasons[0];
  const secondReason = reasonsData.reasons[1];
  const strongPanel = computeStrongPerformerPanel(filtered);

  let insight: string;
  if (overview.exits === 0) {
    insight = `Within this selection, zero exits were recorded, leaving driver comparisons neutral for the active filter slice.`;
  } else {
    const driverPart =
      topDriver && topDriver.gapPercentagePoints > 0
        ? `${topDriver.label} shows the widest spread: "${topDriver.worstBand}" is associated with ${topDriver.worstRate.toFixed(1)}% attrition versus ${topDriver.bestRate.toFixed(1)}% for "${topDriver.bestBand}" (${topDriver.gapPercentagePoints.toFixed(1)} pt gap).`
        : 'Attrition spreads evenly across measured workplace factors in this subset.';

    const reasonPart = topReason
      ? secondReason
        ? ` Top exit reasons are ${topReason.reason} (${topReason.share.toFixed(1)}%) and ${secondReason.reason} (${secondReason.share.toFixed(1)}%).`
        : ` The leading exit reason is ${topReason.reason} (${topReason.share.toFixed(1)}%).`
      : '';

    const strongPart =
      strongPanel.headcount > 0
        ? ` Among strong performers (ratings 4–5), ${strongPanel.exits} of ${strongPanel.headcount} exited (${strongPanel.attritionRate.toFixed(2)}%).`
        : '';

    insight = `${driverPart}${reasonPart}${strongPart}`;
  }

  // Recommended actions grounded in actual exit reasons present in filtered set
  const topThreeReasons = reasonsData.reasons.slice(0, 3);
  const actions = topThreeReasons.map((r) => {
    const rule = ACTION_PLAYBOOK[r.reason] ?? DEFAULT_ACTION;
    return {
      reason: r.reason,
      shareLabel: `${r.count} exits · ${r.share.toFixed(1)}% of selection`,
      recommendation: rule.recommendation,
      target: rule.target,
    };
  });

  if (actions.length === 0 && overview.headcount > 0) {
    actions.push({
      reason: 'Proactive retention',
      shareLabel: '0 exits in current selection',
      recommendation:
        'Maintain quarterly stay conversations and workload monitoring to preserve current retention.',
      target: 'Target: sustain attrition below 15% over the next 2 quarters.',
    });
  }

  return {
    headline,
    headlineGroup: topGroup ? topGroup.group : null,
    headlineRate: topGroup ? topGroup.attritionRate : null,
    overallRate,
    context,
    insight,
    actions,
  };
}
