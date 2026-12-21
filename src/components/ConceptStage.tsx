import { Grid2X2, RotateCcw } from 'lucide-react';
import type { ReadoutMetric } from '../types/conics';
import { ErrorBoundary } from './ErrorBoundary';
import { MathText } from './MathText';

interface ConceptStageProps {
  conceptId: string;
  equation?: string;
  hint: string;
  readouts: ReadoutMetric[];
  showGrid: boolean;
  onToggleGrid: () => void;
  showPolePolarOption: boolean;
  showPolePolar: boolean;
  onTogglePolePolar: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

export function ConceptStage({
  conceptId,
  equation,
  hint,
  readouts,
  showGrid,
  onToggleGrid,
  showPolePolarOption,
  showPolePolar,
  onTogglePolePolar,
  onReset,
  children,
}: ConceptStageProps) {
  return (
    <section aria-label="Interactive visualization" className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="aspect-[720/520] w-full">
          <ErrorBoundary resetKey={conceptId}>{children}</ErrorBoundary>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            {equation && (
              <span className="text-[13px] font-medium text-slate-800">
                <MathText mode="equation">{equation}</MathText>
              </span>
            )}
            {equation && (
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                ·
              </span>
            )}
            <span className="truncate text-xs text-slate-500">
              <MathText>{hint}</MathText>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {showPolePolarOption && (
              <button
                type="button"
                onClick={onTogglePolePolar}
                className={`min-h-[36px] cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors ${
                  showPolePolar
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                Pole & Polar
              </button>
            )}

            <button
              type="button"
              onClick={onToggleGrid}
              aria-pressed={showGrid}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
                showGrid
                  ? 'bg-slate-200/70 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
              }`}
            >
              <Grid2X2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {readouts.length > 0 && (
        <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-2 px-1">
          {readouts.map((metric) => (
            <div key={metric.label} className="flex items-baseline gap-2">
              <dt className="text-xs text-slate-500">
                <MathText mode="equation">{metric.label}</MathText>
              </dt>
              <dd className="font-mono text-sm font-medium tabular-nums text-slate-900">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
