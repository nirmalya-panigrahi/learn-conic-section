import { useMemo, useState } from 'react';
import { CONCEPT_BY_ID, CONIC_SPEC } from '../data/content';
import { PRACTICE_PROBLEMS, type ProblemStyle } from '../data/problems';
import type { ConicSectionId } from '../types/conics';
import { ProblemCard } from './ProblemCard';

interface ProblemsViewProps {
  solvedProblems: string[];
  isProblemSolved: (problemId: string) => boolean;
  onToggleProblemSolved: (problemId: string) => void;
  onSelectConcept: (conceptId: string) => void;
}

const STYLES: ReadonlyArray<'all' | ProblemStyle> = ['all', 'Warm-up', 'Classic', 'Olympiad'];

export function ProblemsView({
  solvedProblems,
  isProblemSolved,
  onToggleProblemSolved,
  onSelectConcept,
}: ProblemsViewProps) {
  const [sectionFilter, setSectionFilter] = useState<'all' | ConicSectionId>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | ProblemStyle>('all');
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);

  const filtered = useMemo(() => {
    return PRACTICE_PROBLEMS.filter((problem) => {
      if (sectionFilter !== 'all' && problem.sectionId !== sectionFilter) return false;
      if (styleFilter !== 'all' && problem.style !== styleFilter) return false;
      if (unsolvedOnly && solvedProblems.includes(problem.id)) return false;
      return true;
    });
  }, [sectionFilter, styleFilter, unsolvedOnly, solvedProblems]);

  const totalCount = PRACTICE_PROBLEMS.length;
  const solvedCount = PRACTICE_PROBLEMS.filter((p) => solvedProblems.includes(p.id)).length;

  const clearFilters = () => {
    setSectionFilter('all');
    setStyleFilter('all');
    setUnsolvedOnly(false);
  };

  return (
    <main className="mx-auto max-w-[920px] px-4 py-8 sm:px-6">
      <header className="space-y-2 border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Practice problems
          </h1>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {solvedCount}/{totalCount} solved
          </span>
        </div>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">
          Each problem includes three graded hints and a complete solution.
        </p>
      </header>

      <div className="flex flex-col gap-3 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by section">
          <button
            type="button"
            onClick={() => setSectionFilter('all')}
            aria-pressed={sectionFilter === 'all'}
            className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              sectionFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            All sections
          </button>
          {CONIC_SPEC?.sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setSectionFilter(section.id)}
              aria-pressed={sectionFilter === section.id}
              className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                sectionFilter === section.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {section.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="problem-style-filter">
            Problem style
          </label>
          <select
            id="problem-style-filter"
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value as 'all' | ProblemStyle)}
            className="min-h-[34px] rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {STYLES.map((style) => (
              <option key={style} value={style}>
                {style === 'all' ? 'All styles' : style}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setUnsolvedOnly((prev) => !prev)}
            aria-pressed={unsolvedOnly}
            className={`min-h-[34px] cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
              unsolvedOnly
                ? 'border-blue-200 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            Unsolved only
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border-t border-slate-200 px-4 py-12 text-center">
          <p className="text-sm text-slate-600">No problems match your filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 cursor-pointer text-xs font-medium text-blue-700 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {filtered.map((problem) => {
            const conceptEntry = CONCEPT_BY_ID.get(problem.conceptId);
            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                solved={isProblemSolved(problem.id)}
                onToggleSolved={onToggleProblemSolved}
                conceptName={conceptEntry?.concept.name}
                onJumpToConcept={onSelectConcept}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}
