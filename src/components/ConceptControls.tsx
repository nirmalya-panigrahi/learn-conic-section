import { formatNum } from '../lib/geometry';
import type { VisualizerControlDef } from '../types/conics';
import { MathText } from './MathText';

interface ConceptControlsProps {
  controls: VisualizerControlDef[];
}

export function ConceptControls({ controls }: ConceptControlsProps) {
  if (controls.length === 0) return null;

  return (
    <div className="space-y-5 border-t border-slate-200 pt-5">
      {controls.map((control) => {
        if (control.type === 'slider') {
          const displayValue = control.format
            ? control.format(control.value)
            : Number.isInteger(control.step)
              ? String(control.value)
              : formatNum(control.value, control.step < 0.1 ? 2 : 1);
          return (
            <div key={control.id} className="space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor={`ctrl-${control.id}`}
                  className="text-sm text-slate-700"
                >
                  <MathText>{control.label}</MathText>
                </label>
                <span className="font-mono text-xs font-medium tabular-nums text-slate-900">
                  {displayValue}
                  {control.unit ?? ''}
                </span>
              </div>
              <input
                id={`ctrl-${control.id}`}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={control.value}
                onChange={(e) => control.onChange(Number(e.target.value))}
                className="conic-slider"
              />
            </div>
          );
        }

        if (control.type === 'toggle') {
          return (
            <label
              key={control.id}
              htmlFor={`ctrl-${control.id}`}
              className="flex min-h-[40px] cursor-pointer items-center justify-between gap-4 text-sm text-slate-700"
            >
              <span>
                <MathText>{control.label}</MathText>
              </span>
              <input
                id={`ctrl-${control.id}`}
                type="checkbox"
                checked={control.checked}
                onChange={(e) => control.onChange(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-700 accent-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              />
            </label>
          );
        }

        return (
          <div key={control.id} className="space-y-2">
            <span className="block text-sm text-slate-700">
              <MathText>{control.label}</MathText>
            </span>
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {control.options.map((opt) => {
                const isSelected = opt.value === control.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => control.onChange(opt.value)}
                    className={`min-h-[34px] flex-1 cursor-pointer whitespace-nowrap rounded px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border border-slate-200 bg-white text-slate-900'
                        : 'border border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <MathText>{opt.label}</MathText>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
