import { List } from 'lucide-react';
import type { AppView } from '../hooks/useConceptNavigation';
import type { ConicSection, ConicSectionId } from '../types/conics';

interface HeaderProps {
  sections: ConicSection[];
  activeView: AppView;
  activeSectionId: ConicSectionId | null;
  onGoHome: () => void;
  onSelectSection: (sectionId: ConicSectionId) => void;
  onOpenPath: () => void;
  onOpenProblems: () => void;
  onOpenContents: () => void;
}

export function Header({
  sections,
  activeView,
  activeSectionId,
  onGoHome,
  onSelectSection,
  onOpenPath,
  onOpenProblems,
  onOpenContents,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#F8FAFC]">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="shrink-0 cursor-pointer whitespace-nowrap font-[var(--font-display)] text-lg font-semibold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          Conic Studio
        </button>

        <nav
          aria-label="Conic sections"
          className="hidden h-full items-center gap-6 lg:flex"
        >
          {sections.map((section) => {
            const isActive = activeView === 'concept' && section.id === activeSectionId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`relative flex h-full shrink-0 cursor-pointer items-center whitespace-nowrap border-b-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'border-blue-700 font-medium text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {section.title}
              </button>
            );
          })}
        </nav>

        <div className="flex h-full items-center gap-4">
          <div className="hidden h-full items-center gap-5 md:flex">
            <button
              type="button"
              onClick={onOpenPath}
              className={`relative flex h-full shrink-0 cursor-pointer items-center whitespace-nowrap border-b-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                activeView === 'path'
                  ? 'border-blue-700 font-medium text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Path
            </button>
            <button
              type="button"
              onClick={onOpenProblems}
              className={`relative flex h-full shrink-0 cursor-pointer items-center whitespace-nowrap border-b-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                activeView === 'problems'
                  ? 'border-blue-700 font-medium text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Problems
            </button>
            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={onOpenContents}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Contents</span>
          </button>
        </div>
      </div>
    </header>
  );
}
