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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#F8FAFC]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="whitespace-nowrap shrink-0 cursor-pointer font-[var(--font-display)] text-lg font-semibold tracking-tight text-slate-900 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          Conic Studio
        </button>

        <nav
          aria-label="Conic sections"
          className="hidden items-center gap-6 lg:flex"
        >
          {sections.map((section) => {
            const isActive = activeView === 'concept' && section.id === activeSectionId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`relative whitespace-nowrap shrink-0 cursor-pointer py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'font-medium text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {section.title}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-4 md:flex">
            <button
              type="button"
              onClick={onOpenPath}
              className={`relative whitespace-nowrap shrink-0 cursor-pointer py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                activeView === 'path'
                  ? 'font-medium text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Path
              {activeView === 'path' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-blue-700"
                />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenProblems}
              className={`relative whitespace-nowrap shrink-0 cursor-pointer py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                activeView === 'problems'
                  ? 'font-medium text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Problems
              {activeView === 'problems' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-blue-700"
                />
              )}
            </button>
            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={onOpenContents}
            className="inline-flex min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Contents</span>
          </button>
        </div>
      </div>
    </header>
  );
}
