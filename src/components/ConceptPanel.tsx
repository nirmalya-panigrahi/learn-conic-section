import { ArrowLeft, ArrowRight, Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { CONCEPT_BY_ID } from '../data/content';
import type { FullProof } from '../data/fullProofs';
import type { PracticeProblem } from '../data/problems';
import type { ConceptItem, VisualizerControlDef } from '../types/conics';
import { ConceptControls } from './ConceptControls';
import { MathText } from './MathText';
import { ProblemCard } from './ProblemCard';

interface ConceptPanelProps {
  concept: ConceptItem;
  controls: VisualizerControlDef[];
  fullProof?: FullProof;
  problems?: PracticeProblem[];
  studied?: boolean;
  onToggleStudied?: (conceptId: string) => void;
  isProblemSolved?: (problemId: string) => boolean;
  onToggleProblemSolved?: (problemId: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectConcept?: (conceptId: string) => void;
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
        <ul className="list-disc space-y-3 pb-4 pl-5 text-[13.5px] leading-[1.65] text-slate-600 marker:text-slate-300">
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              <MathText>{item}</MathText>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FullProofAccordion({ proof }: { proof?: FullProof }) {
  const [open, setOpen] = useState(false);
  if (!proof) return null;

  return (
    <div className="border-t border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between py-3 text-left text-sm font-medium text-slate-700 transition-colors hover:text-slate-900"
      >
        <span>Full proof</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="space-y-3.5 pb-4 text-[13.5px] leading-[1.68] text-slate-600">
          <p className="font-medium text-slate-900">
            <MathText>{proof.title}</MathText>
          </p>
          <ol className="space-y-3">
            {proof.steps.map((step, idx) => (
              <li key={idx} className="space-y-1">
                <p className="font-medium text-slate-800">
                  <MathText>{step.title}</MathText>
                </p>
                <p>
                  <MathText>{step.body}</MathText>
                </p>
              </li>
            ))}
          </ol>
          <p className="border-t border-slate-100 pt-2.5 text-[13px] italic text-slate-700">
            <MathText>{proof.qed}</MathText>
            <span className="ml-1.5 not-italic text-slate-500" aria-hidden="true">
              ∎
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

function PracticeProblemsAccordion({
  problems,
  isProblemSolved,
  onToggleProblemSolved,
}: {
  problems?: PracticeProblem[];
  isProblemSolved?: (id: string) => boolean;
  onToggleProblemSolved?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!problems || problems.length === 0 || !onToggleProblemSolved || !isProblemSolved) {
    return null;
  }

  return (
    <div className="border-t border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between py-3 text-left text-sm font-medium text-slate-700 transition-colors hover:text-slate-900"
      >
        <span>
          Practice problems{' '}
          <span className="font-mono text-xs font-normal text-slate-400">
            ({problems.length})
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="space-y-4 pb-4">
          {problems.map((problem) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              solved={isProblemSolved(problem.id)}
              onToggleSolved={onToggleProblemSolved}
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ConceptPanel({
  concept,
  controls,
  fullProof,
  problems,
  studied = false,
  onToggleStudied,
  isProblemSolved,
  onToggleProblemSolved,
  onPrev,
  onNext,
  onSelectConcept,
  globalIndex,
  totalCount,
}: ConceptPanelProps) {
  const prerequisites = (concept.prerequisites ?? [])
    .map((id) => CONCEPT_BY_ID.get(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div className="flex flex-col space-y-5">
      <ConceptControls controls={controls} />

      <div className="border-b border-slate-200">
        <AccordionSection title="Key invariants" items={concept.key_invariants} />
        <AccordionSection title="Proof techniques" items={concept.proof_techniques} />
        <FullProofAccordion proof={fullProof} />
        <PracticeProblemsAccordion
          problems={problems}
          isProblemSolved={isProblemSolved}
          onToggleProblemSolved={onToggleProblemSolved}
        />
        <AccordionSection title="Common pitfalls" items={concept.common_pitfalls} />
        <AccordionSection title="Degenerate limits" items={concept.degenerate_limits} />
        <AccordionSection title="Olympiad use" items={concept.olympiad_use} />
        <AccordionSection title="Problem archetypes" items={concept.problem_archetypes} />
      </div>

      {prerequisites.length > 0 && onSelectConcept && (
        <div className="space-y-1.5 px-0.5 text-xs text-slate-500">
          <p className="font-medium text-slate-600">Prerequisites</p>
          <ul className="space-y-1">
            {prerequisites.map((entry) => (
              <li key={entry.concept.id}>
                <button
                  type="button"
                  onClick={() => onSelectConcept(entry.concept.id)}
                  className="cursor-pointer text-left text-blue-700 transition-colors hover:text-blue-800 hover:underline underline-offset-2"
                >
                  <MathText>{entry.concept.name}</MathText>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {onToggleStudied && (
        <button
          type="button"
          onClick={() => onToggleStudied(concept.id)}
          aria-pressed={studied}
          className={`inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            studied
              ? 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          {studied && <Check className="h-4 w-4" aria-hidden="true" />}
          <span>{studied ? 'Studied' : 'Mark studied'}</span>
        </button>
      )}

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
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
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <span>Next</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
