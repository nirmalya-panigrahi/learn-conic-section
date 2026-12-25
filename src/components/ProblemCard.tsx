import { ArrowUpRight, Check, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import type { PracticeProblem } from '../data/problems';
import { MathText } from './MathText';

interface ProblemCardProps {
  problem: PracticeProblem;
  solved: boolean;
  onToggleSolved: (problemId: string) => void;
  conceptName?: string;
  onJumpToConcept?: (conceptId: string) => void;
  compact?: boolean;
}

export function ProblemCard({
  problem,
  solved,
  onToggleSolved,
  conceptName,
  onJumpToConcept,
  compact = false,
}: ProblemCardProps) {
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const totalHints = problem.hints.length;
  const hasMoreHints = hintsShown < totalHints;

  return (
    <article
      className={
        compact
          ? 'space-y-3 border-t border-slate-200 pt-3.5 first:border-t-0 first:pt-0'
          : 'space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6'
      }
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs text-slate-500">
            <span>{problem.style}</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums">Level {problem.difficulty}/5</span>
            {conceptName && onJumpToConcept && (
              <>
                <span className="mx-1.5 text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToConcept(problem.conceptId)}
                  className="inline-flex cursor-pointer items-center gap-0.5 text-blue-700 hover:text-blue-800 hover:underline underline-offset-2"
                >
                  <MathText>{conceptName}</MathText>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </button>
              </>
            )}
          </p>
          <h3 className={compact ? 'text-sm font-semibold text-slate-900' : 'text-base font-semibold text-slate-900 sm:text-lg'}>
            <MathText>{problem.title}</MathText>
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleSolved(problem.id)}
          aria-pressed={solved}
          className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            solved
              ? 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{solved ? 'Solved' : 'Mark solved'}</span>
        </button>
      </header>

      <p className={compact ? 'text-[13.5px] leading-[1.65] text-slate-700' : 'text-[15px] leading-[1.7] text-slate-700'}>
        <MathText>{problem.statement}</MathText>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {hasMoreHints && (
          <button
            type="button"
            onClick={() => setHintsShown((prev) => Math.min(prev + 1, totalHints))}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Lightbulb className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>
              Hint {hintsShown + 1} of {totalHints}
            </span>
          </button>
        )}

        {hintsShown > 0 && (
          <button
            type="button"
            onClick={() => setHintsShown(0)}
            className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs text-slate-500 transition-colors hover:text-slate-800"
          >
            Hide hints
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          aria-expanded={showSolution}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {showSolution ? (
            <EyeOff className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
          <span>{showSolution ? 'Hide solution' : 'Show solution'}</span>
        </button>
      </div>

      {hintsShown > 0 && (
        <ol className="space-y-2 border-t border-slate-100 pt-3">
          {problem.hints.slice(0, hintsShown).map((hint, idx) => (
            <li key={idx} className="text-[13.5px] leading-[1.6] text-slate-600">
              <span className="mr-1.5 font-medium text-slate-800">Hint {idx + 1}.</span>
              <MathText>{hint}</MathText>
            </li>
          ))}
        </ol>
      )}

      {showSolution && (
        <div className="space-y-1.5 border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Solution
          </p>
          <p className={compact ? 'text-[13.5px] leading-[1.7] text-slate-700' : 'text-[14.5px] leading-[1.75] text-slate-700'}>
            <MathText>{problem.solution}</MathText>
          </p>
        </div>
      )}
    </article>
  );
}
