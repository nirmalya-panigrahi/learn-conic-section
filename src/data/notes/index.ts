import { CIRCLES_NOTES } from './circles';
import { ELLIPSE_NOTES } from './ellipse';
import { HYPERBOLA_NOTES } from './hyperbola';
import { PARABOLA_NOTES } from './parabola';
import { PROJECTIVE_A_NOTES } from './projectiveA';
import { PROJECTIVE_B_NOTES } from './projectiveB';
import type { ExpandedConceptNotes } from './types';

export type { ExpandedConceptNotes } from './types';

export const EXPANDED_NOTES: Record<string, ExpandedConceptNotes> = {
  ...CIRCLES_NOTES,
  ...PARABOLA_NOTES,
  ...ELLIPSE_NOTES,
  ...HYPERBOLA_NOTES,
  ...PROJECTIVE_A_NOTES,
  ...PROJECTIVE_B_NOTES,
};
