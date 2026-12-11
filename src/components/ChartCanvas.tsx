import { Table2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface AccessibleTableColumn {
  header: string;
  align?: 'left' | 'right';
}

export interface AccessibleChartTable {
  columns: AccessibleTableColumn[];
  rows: Array<Array<string | number>>;
}

interface ChartCanvasProps {
  config: any;
  deps: unknown[];
  ariaLabel: string;
  summaryText?: string;
  tableData?: AccessibleChartTable;
  heightClass?: string;
  plugins?: any[];
}

export function ChartCanvas({
  config,
  deps,
  ariaLabel,
  summaryText,
  tableData,
  heightClass = 'h-[220px] sm:h-[240px]',
  plugins,
}: ChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<any>(null);
  const [showTable, setShowTable] = useState(false);
  const [inView, setInView] = useState<boolean>(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || inView || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '220px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ChartLib = window.Chart;
    if (!canvas || !ChartLib || showTable || !inView) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mergedConfig = {
      ...config,
      plugins: plugins ?? config.plugins,
      options: {
        ...config.options,
        events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
        interaction: config.options?.interaction ?? {
          mode: 'nearest',
          intersect: false,
        },
      },
    };

    chartRef.current = new ChartLib(ctx, mergedConfig);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, showTable, inView]);

  return (
    <div ref={containerRef} className="space-y-2.5">
      {(summaryText || tableData) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {summaryText ? (
            <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed flex-1 min-w-0">
              {summaryText}
            </p>
          ) : (
            <span />
          )}
          {tableData && (
            <button
              type="button"
              aria-expanded={showTable}
              onClick={() => setShowTable((v) => !v)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#F9FAFB] dark:bg-[#202536] px-2.5 py-1 text-[11px] font-medium text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#2B3146] active:scale-[0.98] transition-all focus-ring whitespace-nowrap shrink-0"
            >
              <Table2 className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
              {showTable ? 'View chart' : 'View data table'}
            </button>
          )}
        </div>
      )}

      {showTable && tableData ? (
        <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] dark:border-[#2B3146] bg-[#FFFFFF] dark:bg-[#1A1E2C] p-2.5">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] dark:border-[#2B3146] text-[#4B5563] dark:text-[#9CA3AF]">
                {tableData.columns.map((col) => (
                  <th
                    key={col.header}
                    className={`py-1.5 px-2 font-semibold ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] dark:divide-[#24293B]">
              {tableData.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => {
                    const align = tableData.columns[cIdx]?.align;
                    return (
                      <td
                        key={cIdx}
                        className={`py-1.5 px-2 text-[#111827] dark:text-[#F9FAFB] ${
                          align === 'right' ? 'text-right font-num font-semibold' : 'text-left'
                        }`}
                      >
                        {cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`relative w-full ${heightClass}`}>
          <canvas ref={canvasRef} role="img" aria-label={ariaLabel} />
        </div>
      )}
    </div>
  );
}
