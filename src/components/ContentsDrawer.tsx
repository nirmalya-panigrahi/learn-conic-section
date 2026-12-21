import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { filterConcepts } from '../data/content';
import type { ConicSection, ConicSectionId, FlattenedConcept } from '../types/conics';
import { MathText } from './MathText';

interface ContentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sections: ConicSection[];
  allConcepts: FlattenedConcept[];
  activeConceptId: string;
  onSelectConcept: (conceptId: string) => void;
  onSelectSection: (sectionId: ConicSectionId) => void;
}

export function ContentsDrawer({
  isOpen,
  onClose,
  sections,
  allConcepts,
  activeConceptId,
  onSelectConcept,
}: ContentsDrawerProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => filterConcepts(allConcepts, query), [allConcepts, query]);

  const grouped = useMemo(() => {
    return sections
      .map((section) => ({
        section,
        items: filtered.filter((entry) => entry.section.id === section.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [filtered, sections]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Concept index"
    >
      <div
        className="absolute inset-0 bg-slate-900/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Contents</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contents"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-6 py-4">
          <label htmlFor="concept-search" className="sr-only">
            Filter concepts
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="concept-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search concepts or theorems…"
              className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {grouped.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700">No matching concepts</p>
              <p className="mt-1 text-xs text-slate-500">
                Try searching for a curve name, invariant, or theorem.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-4 cursor-pointer text-xs font-medium text-blue-700 hover:underline"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {grouped.map(({ section, items }) => (
                <div key={section.id}>
                  <h3 className="text-sm font-semibold text-slate-900">{section.title}</h3>
                  {section.olympiad_role && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      <MathText>{section.olympiad_role}</MathText>
                    </p>
                  )}
                  <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                    {items.map(({ concept, itemIndexInSection }) => {
                      const isActive = concept.id === activeConceptId;
                      return (
                        <li key={concept.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectConcept(concept.id);
                              onClose();
                            }}
                            className={`flex min-h-[44px] w-full cursor-pointer items-baseline gap-3 py-3 text-left text-sm transition-colors ${
                              isActive
                                ? 'font-medium text-blue-700'
                                : 'text-slate-700 hover:text-slate-900'
                            }`}
                          >
                            <span className="font-mono text-xs tabular-nums text-slate-400">
                              {String(itemIndexInSection + 1).padStart(2, '0')}
                            </span>
                            <span className="leading-snug">
                              <MathText>{concept.name}</MathText>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
