import { useCallback, useEffect, useState } from 'react';
import type { ConicSectionId, FlattenedConcept } from '../types/conics';

function parseHash(hash: string, concepts: FlattenedConcept[]): { showHero: boolean; index: number } {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === 'hero' || cleaned === 'top') {
    return { showHero: true, index: 0 };
  }
  const parts = cleaned.split('/');
  const id = parts.length > 1 ? parts[1] : parts[0];
  const found = concepts.findIndex((item) => item.concept.id === id);
  if (found >= 0) {
    return { showHero: false, index: found };
  }
  const sectionFound = concepts.findIndex((item) => item.section.id === parts[0]);
  if (sectionFound >= 0) {
    return { showHero: false, index: sectionFound };
  }
  return { showHero: true, index: 0 };
}

export function useConceptNavigation(concepts: FlattenedConcept[]) {
  const [navState, setNavState] = useState<{ showHero: boolean; index: number }>(() => {
    if (typeof window === 'undefined') return { showHero: true, index: 0 };
    return parseHash(window.location.hash, concepts);
  });

  const safeIndex =
    concepts.length === 0 ? 0 : Math.min(Math.max(navState.index, 0), concepts.length - 1);
  const current = concepts[safeIndex] ?? null;
  const showHero = navState.showHero;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextHash = showHero
      ? '#hero'
      : current
        ? `#${current.section.id}/${current.concept.id}`
        : '#hero';
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [current, showHero]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      setNavState(parseHash(window.location.hash, concepts));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [concepts]);

  const goHome = useCallback(() => {
    setNavState((prev) => ({ ...prev, showHero: true }));
  }, []);

  const startExploring = useCallback(() => {
    setNavState({ showHero: false, index: 0 });
  }, []);

  const goNext = useCallback(() => {
    setNavState((prev) => ({
      showHero: false,
      index: concepts.length === 0 ? 0 : (prev.index + 1) % concepts.length,
    }));
  }, [concepts.length]);

  const goPrev = useCallback(() => {
    setNavState((prev) => ({
      showHero: false,
      index: concepts.length === 0 ? 0 : (prev.index - 1 + concepts.length) % concepts.length,
    }));
  }, [concepts.length]);

  const selectById = useCallback(
    (conceptId: string) => {
      const idx = concepts.findIndex((item) => item.concept.id === conceptId);
      if (idx >= 0) {
        setNavState({ showHero: false, index: idx });
      }
    },
    [concepts]
  );

  const selectSection = useCallback(
    (sectionId: ConicSectionId) => {
      const idx = concepts.findIndex((item) => item.section.id === sectionId);
      if (idx >= 0) {
        setNavState({ showHero: false, index: idx });
      }
    },
    [concepts]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || showHero) return;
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
  }, [goNext, goPrev, showHero]);

  return {
    current,
    currentIndex: safeIndex,
    totalCount: concepts.length,
    showHero,
    goHome,
    startExploring,
    goNext,
    goPrev,
    selectById,
    selectSection,
  };
}
