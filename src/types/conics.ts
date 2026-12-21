export type ConicSectionId =
  | 'circles'
  | 'parabola'
  | 'ellipse'
  | 'hyperbola'
  | 'projective';

export interface ConceptItem {
  id: string;
  name: string;
  statement: string;
  key_invariants: string[];
  degenerate_limits: string[];
  visual_controls: string[];
  olympiad_use: string[];
  difficulty?: number;
  prerequisites?: string[];
  cross_links?: string[];
  proof_techniques?: string[];
  common_pitfalls?: string[];
  problem_archetypes?: string[];
}

export interface ConicSection {
  id: ConicSectionId;
  title: string;
  olympiad_role: string;
  items: ConceptItem[];
}

export interface AppContentSpec {
  target_level: string;
  version: string;
  structure: string;
  global_controls: string[];
  sections: ConicSection[];
  difficulty_scale?: Record<string, string>;
}

export interface FlattenedConcept {
  concept: ConceptItem;
  section: ConicSection;
  sectionIndex: number;
  itemIndexInSection: number;
  globalIndex: number;
}

export interface ReadoutMetric {
  label: string;
  value: string;
}

export interface SliderControlDef {
  type: 'slider';
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

export interface ToggleControlDef {
  type: 'toggle';
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export interface ChoiceControlDef {
  type: 'choice';
  id: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}

export type VisualizerControlDef = SliderControlDef | ToggleControlDef | ChoiceControlDef;

export interface VisualizerProps {
  showGrid: boolean;
  showPolePolar: boolean;
  resetToken: number;
  onStateChange?: (payload: {
    controls: VisualizerControlDef[];
    readouts: ReadoutMetric[];
    hint: string;
    equation?: string;
  }) => void;
}
