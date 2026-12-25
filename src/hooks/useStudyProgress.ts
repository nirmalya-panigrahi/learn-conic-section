import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'conic-studio-progress-v1';

interface PersistedProgress {
  studiedConcepts: string[];
  solvedProblems: string[];
  checkedCriteria: string[];
}

const EMPTY_PROGRESS: PersistedProgress = {
  studiedConcepts: [],
  solvedProblems: [],
  checkedCriteria: [],
};

function loadProgress(): PersistedProgress {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      studiedConcepts: Array.isArray(parsed.studiedConcepts) ? parsed.studiedConcepts : [],
      solvedProblems: Array.isArray(parsed.solvedProblems) ? parsed.solvedProblems : [],
      checkedCriteria: Array.isArray(parsed.checkedCriteria) ? parsed.checkedCriteria : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

/**
 * Local-only study progress tracker (studied concepts, solved problems, and
 * learning-path readiness checkpoints) persisted cleanly in localStorage.
 */
export function useStudyProgress() {
  const [progress, setProgress] = useState<PersistedProgress>(loadProgress);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota or privacy-mode failures cleanly
    }
  }, [progress]);

  const toggleConceptStudied = useCallback((conceptId: string) => {
    setProgress((prev) => ({
      ...prev,
      studiedConcepts: toggleInList(prev.studiedConcepts, conceptId),
    }));
  }, []);

  const toggleProblemSolved = useCallback((problemId: string) => {
    setProgress((prev) => ({
      ...prev,
      solvedProblems: toggleInList(prev.solvedProblems, problemId),
    }));
  }, []);

  const toggleCriterionChecked = useCallback((criterionKey: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedCriteria: toggleInList(prev.checkedCriteria, criterionKey),
    }));
  }, []);

  return {
    studiedConcepts: progress.studiedConcepts,
    solvedProblems: progress.solvedProblems,
    checkedCriteria: progress.checkedCriteria,
    isConceptStudied: (id: string) => progress.studiedConcepts.includes(id),
    isProblemSolved: (id: string) => progress.solvedProblems.includes(id),
    isCriterionChecked: (key: string) => progress.checkedCriteria.includes(key),
    toggleConceptStudied,
    toggleProblemSolved,
    toggleCriterionChecked,
  };
}
