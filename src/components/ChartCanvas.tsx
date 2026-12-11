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
  summaryText: string;
  tableData?: AccessibleChartTable;
  heightClass?: string;
}

export function ChartCanvas({
  config,
  deps,
  ariaLabel,
  summaryText,
  tableData,
  heightClass = 'h-[280px] sm:h-[320px]',
}: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<any>(null);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ChartLib = window.Chart;
    if (!canvas || !ChartLib || showTable) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ensure touch & hover tooltips work smoothly across devices
    const mergedConfig = {
      ...config,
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
  }, [...deps, showTable]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#4E5666] dark:text-[#B6BDCB] leading-relaxed">
          {summaryText}
        </p>
        {tableData && (
          <button
            type="button"
            aria-expanded={showTable}
            onClick={() => setShowTable((v) => !v)}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] px-3.5 py-2 text-xs font-medium text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] active:scale-[0.98] transition-all focus-ring whitespace-nowrap shrink-0"
          >
            <Table2 className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            {showTable ? 'View chart' : 'View data table'}
          </button>
        )}
      </div>

      {showTable && tableData ? (
        <div className="overflow-x-auto rounded-xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FFFFFF] dark:bg-[#1E2331] p-3">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E2DBD0] dark:border-[#31384C] text-[#4E5666] dark:text-[#B6BDCB]">
                {tableData.columns.map((col) => (
                  <th
                    key={col.header}
                    className={`py-2 px-2 font-medium ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#262C3D]">
              {tableData.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => {
                    const align = tableData.columns[cIdx]?.align;
                    return (
                      <td
                        key={cIdx}
                        className={`py-2 px-2 text-[#1E2330] dark:text-[#F4F0E8] ${
                          align === 'right' ? 'text-right font-num' : 'text-left'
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
