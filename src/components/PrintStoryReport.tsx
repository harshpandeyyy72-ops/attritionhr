import type { EmployeeRecord, FilterState, OverviewMetrics, StoryOutput } from '../types/hr';
import { computeGroupAttrition, computeTopWatchlistSegments } from '../utils/analytics';
import { formatFilterSummary } from '../utils/storyEngine';

interface PrintStoryReportProps {
  filtered: EmployeeRecord[];
  totalCount: number;
  filters: FilterState;
  metrics: OverviewMetrics;
  story: StoryOutput;
}

export function PrintStoryReport({
  filtered,
  totalCount,
  filters,
  metrics,
  story,
}: PrintStoryReportProps) {
  const depts = computeGroupAttrition(filtered, 'Department');
  const watchlist = computeTopWatchlistSegments(filtered, 10);

  return (
    <section className="hidden print:block bg-white text-[#1E2330] p-4 space-y-6">
      <header className="border-b border-[#E2DBD0] pb-4">
        <h1 className="font-display text-3xl font-semibold">Stayline: Attrition Story Atlas</h1>
        <p className="text-sm text-[#5A6272] mt-1">
          Scope: {formatFilterSummary(filters)} · Showing {filtered.length.toLocaleString()} of{' '}
          {totalCount.toLocaleString()} employees
        </p>
      </header>

      <div className="grid grid-cols-4 gap-3 tabular-nums">
        <div className="border border-[#E2DBD0] p-3 rounded">
          <div className="text-xs text-[#5A6272]">Headcount</div>
          <div className="text-xl font-semibold">{metrics.headcount.toLocaleString()}</div>
        </div>
        <div className="border border-[#E2DBD0] p-3 rounded">
          <div className="text-xs text-[#5A6272]">Exits</div>
          <div className="text-xl font-semibold">{metrics.exits.toLocaleString()}</div>
        </div>
        <div className="border border-[#E2DBD0] p-3 rounded">
          <div className="text-xs text-[#5A6272]">Attrition Rate</div>
          <div className="text-xl font-semibold">{metrics.attritionRate.toFixed(2)}%</div>
        </div>
        <div className="border border-[#E2DBD0] p-3 rounded">
          <div className="text-xs text-[#5A6272]">Avg Leaver Tenure</div>
          <div className="text-xl font-semibold">{metrics.avgTenureLeavers.toFixed(2)} yrs</div>
        </div>
      </div>

      <div className="space-y-2 border border-[#E2DBD0] p-4 rounded">
        <h2 className="font-display text-lg font-semibold">Headline Finding</h2>
        <p className="text-sm font-medium">{story.headline}</p>
        <p className="text-xs text-[#5A6272]">
          <strong>Context:</strong> {story.context}
        </p>
        <p className="text-xs text-[#5A6272]">
          <strong>Insight:</strong> {story.insight}
        </p>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold mb-2">Recommended Actions</h2>
        <div className="space-y-2">
          {story.actions.map((a) => (
            <div key={a.reason} className="border border-[#E2DBD0] p-3 rounded text-xs">
              <strong>{a.reason}</strong> ({a.shareLabel}): {a.recommendation} <em>{a.target}</em>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold mb-2">Department Summary</h2>
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[#E2DBD0]">
              <th className="py-1.5">Department</th>
              <th className="py-1.5 text-right">Headcount</th>
              <th className="py-1.5 text-right">Exits</th>
              <th className="py-1.5 text-right">Rate</th>
            </tr>
          </thead>
          <tbody>
            {depts.map((d) => (
              <tr key={d.group} className="border-b border-[#F0EAE0]">
                <td className="py-1.5">{d.group}</td>
                <td className="py-1.5 text-right">{d.headcount}</td>
                <td className="py-1.5 text-right">{d.exits}</td>
                <td className="py-1.5 text-right">{d.attritionRate.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold mb-2">Top 10 Watchlist Segments</h2>
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[#E2DBD0]">
              <th className="py-1.5">Department</th>
              <th className="py-1.5">Level</th>
              <th className="py-1.5">Location</th>
              <th className="py-1.5 text-right">Exits/Total</th>
              <th className="py-1.5 text-right">Rate</th>
              <th className="py-1.5 pl-3">Top Reason</th>
            </tr>
          </thead>
          <tbody>
            {watchlist.map((w) => (
              <tr key={`${w.department}-${w.jobLevel}-${w.location}`} className="border-b border-[#F0EAE0]">
                <td className="py-1.5">{w.department}</td>
                <td className="py-1.5">{w.jobLevel}</td>
                <td className="py-1.5">{w.location}</td>
                <td className="py-1.5 text-right">
                  {w.exits}/{w.headcount}
                </td>
                <td className="py-1.5 text-right">{w.attritionRate.toFixed(1)}%</td>
                <td className="py-1.5 pl-3">{w.topReason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="border-t border-[#E2DBD0] pt-3 text-xs text-[#5A6272]">
        Synthetic classroom data. Patterns show associations, not proven causes.
      </footer>
    </section>
  );
}
