import { ArrowRight, Download, FileText, Filter, Moon, RotateCcw, Search, Sun, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ExitPeriodFilter, FilterState } from '../types/hr';

export interface CommandChapterItem {
  index: number;
  number: string;
  shortTitle: string;
  title: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  chapters: CommandChapterItem[];
  onSelectChapter: (index: number) => void;
  filters: FilterState;
  options: {
    departments: string[];
    jobLevels: string[];
    locations: string[];
    workModes: string[];
  };
  onChangeFilter: (next: FilterState) => void;
  onResetFilters: () => void;
  onDownloadCsv: () => void;
  onDownloadPdf: () => void;
  isDark: boolean;
  onToggleDark: () => void;
}

interface PaletteAction {
  id: string;
  group: 'Chapters' | 'Filters' | 'Actions';
  label: string;
  hint: string;
  icon: 'chapter' | 'filter' | 'reset' | 'csv' | 'pdf' | 'theme';
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  chapters,
  onSelectChapter,
  filters,
  options,
  onChangeFilter,
  onResetFilters,
  onDownloadCsv,
  onDownloadPdf,
  isDark,
  onToggleDark,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const list: PaletteAction[] = [];

    for (const ch of chapters) {
      list.push({
        id: `ch-${ch.index}`,
        group: 'Chapters',
        label: `Go to ${ch.number}. ${ch.title}`,
        hint: ch.shortTitle,
        icon: 'chapter',
        run: () => {
          onSelectChapter(ch.index);
          onClose();
        },
      });
    }

    list.push({
      id: 'act-csv',
      group: 'Actions',
      label: 'Download filtered data (CSV)',
      hint: 'Export CSV',
      icon: 'csv',
      run: () => {
        onDownloadCsv();
        onClose();
      },
    });

    list.push({
      id: 'act-pdf',
      group: 'Actions',
      label: 'Download story as PDF',
      hint: 'Print / PDF',
      icon: 'pdf',
      run: () => {
        onClose();
        setTimeout(() => onDownloadPdf(), 80);
      },
    });

    list.push({
      id: 'act-theme',
      group: 'Actions',
      label: isDark ? 'Switch to light theme' : 'Switch to dark theme',
      hint: 'Theme',
      icon: 'theme',
      run: () => {
        onToggleDark();
        onClose();
      },
    });

    list.push({
      id: 'flt-reset',
      group: 'Filters',
      label: 'Reset all filters',
      hint: 'All = default',
      icon: 'reset',
      run: () => {
        onResetFilters();
        onClose();
      },
    });

    for (const d of options.departments) {
      list.push({
        id: `flt-dept-${d}`,
        group: 'Filters',
        label: `Filter Department: ${d}`,
        hint: 'Department',
        icon: 'filter',
        run: () => {
          onChangeFilter({ ...filters, department: d });
          onClose();
        },
      });
    }

    for (const l of options.jobLevels) {
      list.push({
        id: `flt-lvl-${l}`,
        group: 'Filters',
        label: `Filter Job Level: ${l}`,
        hint: 'Job Level',
        icon: 'filter',
        run: () => {
          onChangeFilter({ ...filters, jobLevel: l });
          onClose();
        },
      });
    }

    for (const loc of options.locations) {
      list.push({
        id: `flt-loc-${loc}`,
        group: 'Filters',
        label: `Filter Location: ${loc}`,
        hint: 'Location',
        icon: 'filter',
        run: () => {
          onChangeFilter({ ...filters, location: loc });
          onClose();
        },
      });
    }

    for (const ot of ['Yes', 'No'] as const) {
      list.push({
        id: `flt-ot-${ot}`,
        group: 'Filters',
        label: `Filter Overtime: ${ot}`,
        hint: 'Overtime',
        icon: 'filter',
        run: () => {
          onChangeFilter({ ...filters, overtime: ot });
          onClose();
        },
      });
    }

    const periods: Array<{ key: ExitPeriodFilter; name: string }> = [
      { key: 'Q1', name: 'Q1 Apr to Jun 2025' },
      { key: 'Q2', name: 'Q2 Jul to Sep 2025' },
      { key: 'Q3', name: 'Q3 Oct to Dec 2025' },
      { key: 'Q4', name: 'Q4 Jan to Mar 2026' },
    ];
    for (const p of periods) {
      list.push({
        id: `flt-p-${p.key}`,
        group: 'Filters',
        label: `Filter Exit Period: ${p.name}`,
        hint: 'Period',
        icon: 'filter',
        run: () => {
          onChangeFilter({ ...filters, exitPeriod: p.key });
          onClose();
        },
      });
    }

    return list;
  }, [chapters, filters, isDark, onChangeFilter, onClose, onDownloadCsv, onDownloadPdf, onResetFilters, onSelectChapter, onToggleDark, options]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 18);
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const renderIcon = (icon: PaletteAction['icon']) => {
    switch (icon) {
      case 'csv':
        return <Download className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />;
      case 'pdf':
        return <FileText className="h-4 w-4 text-[#C2410C] dark:text-[#FB7A4B]" aria-hidden="true" />;
      case 'filter':
        return <Filter className="h-4 w-4 text-[#9A6314] dark:text-[#FBBF24]" aria-hidden="true" />;
      case 'reset':
        return <RotateCcw className="h-4 w-4 text-[#4E5666] dark:text-[#B6BDCB]" aria-hidden="true" />;
      case 'theme':
        return isDark ? (
          <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-[#1E2330]" aria-hidden="true" />
        );
      default:
        return <ArrowRight className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1E2330]/50 dark:bg-black/65 px-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-[#E2DBD0] dark:border-[#31384C] bg-[#FCFBF7] dark:bg-[#181C27] shadow-xl overflow-hidden"
      >
        <div className="flex items-center gap-3 border-b border-[#E2DBD0] dark:border-[#31384C] px-4 py-3">
          <Search className="h-4 w-4 text-[#4E5666] dark:text-[#B6BDCB] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(filteredActions.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filteredActions[selectedIdx]) {
                e.preventDefault();
                filteredActions[selectedIdx].run();
              }
            }}
            placeholder="Jump to chapter, set a filter, or start a download..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-[#1E2330] dark:text-[#F4F0E8] placeholder:text-[#4E5666] dark:placeholder:text-[#B6BDCB] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#4E5666] dark:text-[#B6BDCB] hover:bg-[#EFEAE0] dark:hover:bg-[#262C3D] focus-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filteredActions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#4E5666] dark:text-[#B6BDCB]">
              No matching chapters, filters, or actions.
            </p>
          ) : (
            filteredActions.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors focus-ring ${
                  idx === selectedIdx
                    ? 'bg-[#EFEAE0] dark:bg-[#262C3D] text-[#1E2330] dark:text-[#F4F0E8]'
                    : 'text-[#1E2330] dark:text-[#F4F0E8] hover:bg-[#EFEAE0]/70 dark:hover:bg-[#262C3D]/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {renderIcon(item.icon)}
                  <span className="truncate font-medium">{item.label}</span>
                </span>
                <span className="text-xs text-[#4E5666] dark:text-[#B6BDCB] shrink-0">
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
