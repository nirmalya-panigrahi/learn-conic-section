import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { ConceptItem, VisualizerControlDef } from '../types/conics';
import { ConceptControls } from './ConceptControls';
import { MathText } from './MathText';

interface ConceptPanelProps {
  concept: ConceptItem;
  controls: VisualizerControlDef[];
  onPrev: () => void;
  onNext: () => void;
  globalIndex: number;
  totalCount: number;
}

function AccordionSection({
  title,
  items,
}: {
  title: string;
  items?: string[];
}) {
  const [open, setOpen] = useState(false);
  if (!items || items.length === 0) return null;

  return (
    <div className="border-t border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between py-3 text-left text-sm font-medium text-slate-700 transition-colors hover:text-slate-900"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <ul className="space-y-2 pb-4 text-sm leading-relaxed text-slate-600">
          {items.map((item, idx) => (
            <li key={idx} className="pl-3">
              <MathText>{item}</MathText>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ConceptPanel({
  concept,
  controls,
  onPrev,
  onNext,
  globalIndex,
  totalCount,
}: ConceptPanelProps) {
  return (
    <div className="flex flex-col space-y-5">
      <ConceptControls controls={controls} />

      <div className="border-b border-slate-200">
        <AccordionSection title="Key invariants" items={concept.key_invariants} />
        <AccordionSection title="Proof techniques" items={concept.proof_techniques} />
        <AccordionSection title="Common pitfalls" items={concept.common_pitfalls} />
        <AccordionSection title="Degenerate limits" items={concept.degenerate_limits} />
        <AccordionSection title="Olympiad use" items={concept.olympiad_use} />
        <AccordionSection title="Problem archetypes" items={concept.problem_archetypes} />
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="font-mono text-xs tabular-nums text-slate-400">
          {globalIndex + 1} / {totalCount}
        </span>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <span>Next</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
