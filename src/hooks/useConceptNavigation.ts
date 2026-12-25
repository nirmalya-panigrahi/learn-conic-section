import { useCallback, useEffect, useState } from 'react';
import type { ConicSectionId, FlattenedConcept } from '../types/conics';

export type AppView = 'hero' | 'concept' | 'path' | 'problems';

interface NavState {
  view: AppView;
  index: number;
}

function parseHash(hash: string, concepts: FlattenedConcept[]): NavState {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === 'hero' || cleaned === 'top') {
    return { view: 'hero', index: 0 };
  }
  if (cleaned === 'path') {
    return { view: 'path', index: 0 };
  }
  if (cleaned === 'problems') {
    return { view: 'problems', index: 0 };
  }
  const parts = cleaned.split('/');
  const id = parts.length > 1 ? parts[1] : parts[0];
  const found = concepts.findIndex((item) => item.concept.id === id);
  if (found >= 0) {
    return { view: 'concept', index: found };
  }
  const sectionFound = concepts.findIndex((item) => item.section.id === parts[0]);
  if (sectionFound >= 0) {
    return { view: 'concept', index: sectionFound };
  }
  return { view: 'hero', index: 0 };
}

export function useConceptNavigation(concepts: FlattenedConcept[]) {
  const [navState, setNavState] = useState<NavState>(() => {
    if (typeof window === 'undefined') return { view: 'hero', index: 0 };
    return parseHash(window.location.hash, concepts);
  });

  const safeIndex =
    concepts.length === 0 ? 0 : Math.min(Math.max(navState.index, 0), concepts.length - 1);
  const current = concepts[safeIndex] ?? null;
  const activeView = navState.view;
  const showHero = activeView === 'hero';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let nextHash = '#hero';
    if (activeView === 'path') {
      nextHash = '#path';
    } else if (activeView === 'problems') {
      nextHash = '#problems';
    } else if (activeView === 'concept' && current) {
      nextHash = `#${current.section.id}/${current.concept.id}`;
    }
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeView, current]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      setNavState(parseHash(window.location.hash, concepts));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [concepts]);

  const goHome = useCallback(() => {
    setNavState((prev) => ({ ...prev, view: 'hero' }));
  }, []);

  const openPath = useCallback(() => {
    setNavState((prev) => ({ ...prev, view: 'path' }));
  }, []);

  const openProblems = useCallback(() => {
    setNavState((prev) => ({ ...prev, view: 'problems' }));
  }, []);

  const startExploring = useCallback(() => {
    setNavState({ view: 'concept', index: 0 });
  }, []);

  const goNext = useCallback(() => {
    setNavState((prev) => ({
      view: 'concept',
      index: concepts.length === 0 ? 0 : (prev.index + 1) % concepts.length,
    }));
  }, [concepts.length]);

  const goPrev = useCallback(() => {
    setNavState((prev) => ({
      view: 'concept',
      index: concepts.length === 0 ? 0 : (prev.index - 1 + concepts.length) % concepts.length,
    }));
  }, [concepts.length]);

  const selectById = useCallback(
    (conceptId: string) => {
      const idx = concepts.findIndex((item) => item.concept.id === conceptId);
      if (idx >= 0) {
        setNavState({ view: 'concept', index: idx });
      }
    },
    [concepts]
  );

  const selectSection = useCallback(
    (sectionId: ConicSectionId) => {
      const idx = concepts.findIndex((item) => item.section.id === sectionId);
      if (idx >= 0) {
        setNavState({ view: 'concept', index: idx });
      }
    },
    [concepts]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || activeView !== 'concept') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, goNext, goPrev]);

  return {
    current,
    currentIndex: safeIndex,
    totalCount: concepts.length,
    activeView,
    showHero,
    goHome,
    openPath,
    openProblems,
    startExploring,
    goNext,
    goPrev,
    selectById,
    selectSection,
  };
}
