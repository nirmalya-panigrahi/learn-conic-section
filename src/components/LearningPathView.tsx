import { Check, ChevronRight } from 'lucide-react';
import { CONCEPT_BY_ID } from '../data/content';
import { LEARNING_PATH_STAGES } from '../data/learningPath';
import { MathText } from './MathText';

interface LearningPathViewProps {
  studiedConcepts: string[];
  checkedCriteria: string[];
  isConceptStudied: (conceptId: string) => boolean;
  isCriterionChecked: (key: string) => boolean;
  onToggleConceptStudied: (conceptId: string) => void;
  onToggleCriterionChecked: (key: string) => void;
  onSelectConcept: (conceptId: string) => void;
}

export function LearningPathView({
  studiedConcepts,
  checkedCriteria,
  isConceptStudied,
  isCriterionChecked,
  onToggleConceptStudied,
  onToggleCriterionChecked,
  onSelectConcept,
}: LearningPathViewProps) {
  const allStageConceptIds = LEARNING_PATH_STAGES.flatMap((s) => s.conceptIds);
  const totalConcepts = allStageConceptIds.length;
  const studiedCount = allStageConceptIds.filter((id) => studiedConcepts.includes(id)).length;

  const totalCriteria = LEARNING_PATH_STAGES.reduce((acc, s) => acc + s.readyCriteria.length, 0);
  const checkedCount = LEARNING_PATH_STAGES.reduce(
    (acc, stage) =>
      acc +
      stage.readyCriteria.filter((_, idx) => checkedCriteria.includes(`${stage.id}:${idx}`)).length,
    0
  );

  const progressPct = totalConcepts === 0 ? 0 : Math.round((studiedCount / totalConcepts) * 100);

  return (
    <main className="mx-auto max-w-[960px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Learning path
          </h1>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {studiedCount} / {totalConcepts} concepts · {checkedCount} / {totalCriteria} checkpoints
          </span>
        </div>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">
          Follow the five stages in prerequisite order rather than reading the catalogue straight through. Use each stage’s readiness checklist to confirm you can prove the core results before moving on.
        </p>
        <div
          className="h-1 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuenow={studiedCount}
          aria-valuemin={0}
          aria-valuemax={totalConcepts}
          aria-label="Learning path progress"
        >
          <div
            className="h-full bg-blue-700 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {LEARNING_PATH_STAGES.map((stage) => {
          const stageStudied = stage.conceptIds.filter((id) => studiedConcepts.includes(id)).length;
          const stageReady = stage.readyCriteria.filter((_, idx) =>
            checkedCriteria.includes(`${stage.id}:${idx}`)
          ).length;

          return (
            <section
              key={stage.id}
              aria-labelledby={`${stage.id}-title`}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-500">
                    Stage {stage.stageNumber}
                  </p>
                  <h2
                    id={`${stage.id}-title`}
                    className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
                  >
                    {stage.title}
                  </h2>
                  <p className="text-sm text-slate-500">{stage.subtitle}</p>
                </div>
                <p className="font-mono text-xs tabular-nums text-slate-500">
                  {stageStudied}/{stage.conceptIds.length} studied · {stageReady}/{stage.readyCriteria.length} ready
                </p>
              </header>

              <p className="mt-4 text-[14.5px] leading-relaxed text-slate-600">{stage.goal}</p>

              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Study order
                </h3>
                <ol className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {stage.conceptIds.map((conceptId, idx) => {
                    const entry = CONCEPT_BY_ID.get(conceptId);
                    if (!entry) return null;
                    const studied = isConceptStudied(conceptId);

                    return (
                      <li
                        key={conceptId}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC]/70 px-3 py-2 transition-colors hover:border-slate-300"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleConceptStudied(conceptId)}
                          aria-label={
                            studied
                              ? `Unmark ${entry.concept.name} as studied`
                              : `Mark ${entry.concept.name} as studied`
                          }
                          aria-pressed={studied}
                          className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                            studied
                              ? 'border-blue-700 bg-blue-700 text-white'
                              : 'border-slate-300 bg-white text-transparent hover:border-slate-400'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectConcept(conceptId)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left text-[13.5px] text-slate-800 hover:text-blue-700"
                        >
                          <span className="truncate">
                            <span className="mr-1.5 font-mono text-xs tabular-nums text-slate-400">
                              {idx + 1}.
                            </span>
                            <MathText>{entry.concept.name}</MathText>
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ready to move on when…
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {stage.readyCriteria.map((criterion, idx) => {
                    const key = `${stage.id}:${idx}`;
                    const checked = isCriterionChecked(key);
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => onToggleCriterionChecked(key)}
                          aria-pressed={checked}
                          className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-left text-[13.5px] leading-[1.55] text-slate-700 transition-colors hover:text-slate-900"
                        >
                          <span
                            className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                              checked
                                ? 'border-blue-700 bg-blue-700 text-white'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                          <span className={checked ? 'text-slate-500 line-through decoration-slate-300' : ''}>
                            <MathText>{criterion}</MathText>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
