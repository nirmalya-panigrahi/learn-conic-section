/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { ALL_CONCEPTS, CONIC_SPEC } from './data/content';
import { FULL_PROOFS } from './data/fullProofs';
import { getProblemsForConcept } from './data/problems';
import { useConceptNavigation } from './hooks/useConceptNavigation';
import { useStudyProgress } from './hooks/useStudyProgress';
import { ConceptPanel } from './components/ConceptPanel';
import { ConceptStage } from './components/ConceptStage';
import { ContentsDrawer } from './components/ContentsDrawer';
import { Header } from './components/Header';
import { HeroExplodedView } from './components/HeroExplodedView';
import { LearningPathView } from './components/LearningPathView';
import { MathText } from './components/MathText';
import { ProblemsView } from './components/ProblemsView';
import { getVisualizerComponent } from './components/visualizers/VisualizerRegistry';
import type { ReadoutMetric, VisualizerControlDef } from './types/conics';

interface StageMeta {
  controls: VisualizerControlDef[];
  readouts: ReadoutMetric[];
  hint: string;
  equation?: string;
}

const EMPTY_META: StageMeta = {
  controls: [],
  readouts: [],
  hint: 'Explore the figure',
};

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showPolePolar, setShowPolePolar] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [stageMeta, setStageMeta] = useState<StageMeta>(EMPTY_META);

  const {
    current,
    currentIndex,
    totalCount,
    activeView,
    goHome,
    openPath,
    openProblems,
    startExploring,
    goNext,
    goPrev,
    selectById,
    selectSection,
  } = useConceptNavigation(ALL_CONCEPTS);

  const progress = useStudyProgress();

  const handleStateChange = useCallback((payload: StageMeta) => {
    setStageMeta(payload);
  }, []);

  if (!CONIC_SPEC || !current) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-6 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Conic Studio</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          No concept content could be loaded. Check that the specification JSON is valid and try reloading the page.
        </p>
      </main>
    );
  }

  const Visualizer = getVisualizerComponent(current.concept.id);
  const hasPolePolarOption = current.concept.id === 'circle_power_radical';
  const conceptFullProof = FULL_PROOFS[current.concept.id];
  const conceptProblems = getProblemsForConcept(current.concept.id);

  const handleReset = () => {
    setResetToken((prev) => prev + 1);
    setShowPolePolar(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header
        sections={CONIC_SPEC.sections}
        activeView={activeView}
        activeSectionId={activeView === 'concept' ? current.section.id : null}
        onGoHome={goHome}
        onSelectSection={(id) => {
          selectSection(id);
          setStageMeta(EMPTY_META);
        }}
        onOpenPath={openPath}
        onOpenProblems={openProblems}
        onOpenContents={() => setDrawerOpen(true)}
      />

      {activeView === 'hero' && (
        <main>
          <HeroExplodedView
            sections={CONIC_SPEC.sections}
            onSelectSection={(id) => {
              selectSection(id);
              setStageMeta(EMPTY_META);
            }}
            onStartExploring={() => {
              startExploring();
              setStageMeta(EMPTY_META);
            }}
          />
        </main>
      )}

      {activeView === 'path' && (
        <LearningPathView
          studiedConcepts={progress.studiedConcepts}
          checkedCriteria={progress.checkedCriteria}
          isConceptStudied={progress.isConceptStudied}
          isCriterionChecked={progress.isCriterionChecked}
          onToggleConceptStudied={progress.toggleConceptStudied}
          onToggleCriterionChecked={progress.toggleCriterionChecked}
          onSelectConcept={(id) => {
            selectById(id);
            setStageMeta(EMPTY_META);
          }}
        />
      )}

      {activeView === 'problems' && (
        <ProblemsView
          solvedProblems={progress.solvedProblems}
          isProblemSolved={progress.isProblemSolved}
          onToggleProblemSolved={progress.toggleProblemSolved}
          onSelectConcept={(id) => {
            selectById(id);
            setStageMeta(EMPTY_META);
          }}
        />
      )}

      {activeView === 'concept' && (
        <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          {/* Name and description lead first on every concept screen */}
          <header className="mb-7 max-w-3xl">
            <p className="text-xs text-slate-500">
              <span>{current.section.title}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {current.itemIndexInSection + 1} of {current.section.items.length}
              </span>
              {typeof current.concept.difficulty === 'number' && (
                <>
                  <span className="mx-2 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">
                    Level {current.concept.difficulty}/5
                  </span>
                </>
              )}
            </p>

            <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              <MathText>{current.concept.name}</MathText>
            </h1>

            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
              <MathText>{current.concept.statement}</MathText>
            </p>
          </header>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <ConceptStage
                conceptId={current.concept.id}
                equation={stageMeta.equation}
                hint={stageMeta.hint}
                readouts={stageMeta.readouts}
                showGrid={showGrid}
                onToggleGrid={() => setShowGrid((prev) => !prev)}
                showPolePolarOption={hasPolePolarOption}
                showPolePolar={showPolePolar}
                onTogglePolePolar={() => setShowPolePolar((prev) => !prev)}
                onReset={handleReset}
              >
                {Visualizer ? (
                  <Visualizer
                    key={current.concept.id}
                    showGrid={showGrid}
                    showPolePolar={showPolePolar}
                    resetToken={resetToken}
                    onStateChange={handleStateChange}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-sm text-slate-500">
                    No diagram available for this concept.
                  </div>
                )}
              </ConceptStage>
            </div>

            <div className="lg:col-span-4">
              <ConceptPanel
                concept={current.concept}
                controls={stageMeta.controls}
                fullProof={conceptFullProof}
                problems={conceptProblems}
                studied={progress.isConceptStudied(current.concept.id)}
                onToggleStudied={progress.toggleConceptStudied}
                isProblemSolved={progress.isProblemSolved}
                onToggleProblemSolved={progress.toggleProblemSolved}
                onPrev={goPrev}
                onNext={goNext}
                onSelectConcept={(id) => {
                  selectById(id);
                  setStageMeta(EMPTY_META);
                }}
                globalIndex={currentIndex}
                totalCount={totalCount}
              />
            </div>
          </div>
        </main>
      )}

      <ContentsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sections={CONIC_SPEC.sections}
        allConcepts={ALL_CONCEPTS}
        activeConceptId={activeView === 'concept' ? current.concept.id : ''}
        onSelectConcept={(id) => {
          selectById(id);
          setStageMeta(EMPTY_META);
        }}
        onSelectSection={selectSection}
      />
    </div>
  );
}
