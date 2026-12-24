import rawV22Spec from './conics_course_spec_v2.2.json';
import { EXTRA_OLYMPIAD_CONCEPTS } from './extraOlympiadConcepts';
import { EXPANDED_NOTES } from './notes';
import type {
  AppContentSpec,
  ConceptItem,
  ConicSection,
  ConicSectionId,
  FlattenedConcept,
} from '../types/conics';

const CURATED_COMPENDIUM_CONFIG: ReadonlyArray<{
  id: ConicSectionId;
  title: string;
  olympiad_role: string;
  itemIds: string[];
}> = [
  {
    id: 'circles',
    title: 'Circles',
    olympiad_role: 'Baseline projective conic through the circular points at infinity I, J',
    itemIds: [
      'circle_power_radical',
      'circle_limiting_points',
      'circle_inversion_apollonius',
      'circle_steiner_porism',
      'circle_pole_polar_brocard',
      'circle_pascal_brianchon',
      'circle_simson_steiner',
      'circle_butterfly_miquel',
      'circle_spiral_similarity_miquel',
      'circle_monge_dalembert',
      'circle_casey_ptolemy',
      'circle_feuerbach_inversion',
      'circle_mixtilinear_incircle',
    ],
  },
  {
    id: 'parabola',
    title: 'Parabola',
    olympiad_role: 'Single-focus conic tangent to the line at infinity',
    itemIds: [
      'parabola_focus_directrix_reflection',
      'parabola_fregier_focal_chord',
      'parabola_faure_lambert',
      'parabola_monge_directrix',
      'parabola_archimedes_midpoints',
      'parabola_simson_envelope',
      'parabola_three_tangents_ratio',
      'parabola_tangent_pair_focal',
    ],
  },
  {
    id: 'ellipse',
    title: 'Ellipse',
    olympiad_role: 'Bounded central conic (affine image of a circle)',
    itemIds: [
      'ellipse_isogonal_focal',
      'ellipse_poncelet_tangent_pair',
      'ellipse_billiards_caustics',
      'ellipse_joachimsthal_normals',
      'ellipse_poncelet_graves',
      'ellipse_director_circle',
      'ellipse_conjugate_diameters',
      'ellipse_steiner_marden',
      'ellipse_fregier_point',
      'ellipse_affine_transfer',
      'ext_support_function_extrema',
    ],
  },
  {
    id: 'hyperbola',
    title: 'Hyperbola',
    olympiad_role: 'Unbounded central conic meeting the line at infinity at two real points',
    itemIds: [
      'hyperbola_rectangular_orthocenter',
      'hyperbola_apollonius_normals',
      'hyperbola_asymptote_intercepts',
      'hyperbola_fregier_chord',
      'hyperbola_confocal_ivory',
      'hyperbola_director_circle',
      'hyperbola_focal_isogonal',
      'hyperbola_rectangular_characterizations',
      'ext_pell_vieta_rational_points',
    ],
  },
  {
    id: 'projective',
    title: 'Projective',
    olympiad_role: 'Unified focus–directrix theory, projective invariants, pencils, and triangle conics',
    itemIds: [
      'conic_unified_focus_directrix',
      'proj_dandelin_spheres',
      'conic_parametrization_toolkit',
      'conic_general_equation_classification',
      'conic_T_S1_polar_toolkit',
      'conic_joukowski_complex',
      'cc_focal_reflection_circle_unified',
      'cc_concyclic_criteria_osculating',
      'cc_circle_tangency_loci',
      'proj_pole_polar_general',
      'proj_polar_reciprocation_focus',
      'proj_harmonic_complete_quadrilateral',
      'proj_cross_ratio_chasles_steiner',
      'proj_projective_normalization',
      'proj_newton_power_conic',
      'proj_pascal_brianchon_general',
      'proj_carnot_ceva_menelaus',
      'proj_desargues_involution',
      'proj_conic_pencils_nine_point_newton',
      'proj_double_contact_pencil',
      'proj_laguerre_circular_points',
      'proj_moving_points',
      'tri_inconic_foci_isogonal',
      'tri_circumconic_isogonal_conjugation',
      'tri_isotomic_conjugation',
      'proj_barycentric_conics',
      'tri_named_circumconics',
      'tri_named_inconics',
    ],
  },
];

/**
 * Validates raw JSON content against the expected conic spec structure.
 * Returns null if the input is malformed or empty.
 */
export function parseContentSpec(input: unknown): AppContentSpec | null {
  if (!input || typeof input !== 'object') {
    return null;
  }
  const root = (input as { app_content_spec?: unknown }).app_content_spec;
  if (!root || typeof root !== 'object') {
    return null;
  }
  const candidate = root as Partial<AppContentSpec>;
  if (!Array.isArray(candidate.sections) || candidate.sections.length === 0) {
    return null;
  }

  const validSections: ConicSection[] = [];
  for (const section of candidate.sections) {
    if (
      !section ||
      typeof section !== 'object' ||
      typeof section.id !== 'string' ||
      typeof section.title !== 'string' ||
      !Array.isArray(section.items) ||
      section.items.length === 0
    ) {
      continue;
    }
    const items = section.items.filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.statement === 'string'
    );
    if (items.length > 0) {
      validSections.push({
        id: section.id as ConicSectionId,
        title: section.title,
        olympiad_role: typeof section.olympiad_role === 'string' ? section.olympiad_role : '',
        items,
      });
    }
  }

  if (validSections.length === 0) {
    return null;
  }

  return {
    target_level: typeof candidate.target_level === 'string' ? candidate.target_level : '',
    version: typeof candidate.version === 'string' ? candidate.version : '',
    structure: typeof candidate.structure === 'string' ? candidate.structure : '',
    global_controls: Array.isArray(candidate.global_controls) ? candidate.global_controls : [],
    sections: validSections,
    difficulty_scale: candidate.difficulty_scale,
  };
}

/**
 * Merges the full v2.2 spec with the extra modern Olympiad theorems into the
 * complete 69-concept compendium spanning Circles (13), Parabola (8),
 * Ellipse (11), Hyperbola (9), and Projective (28).
 */
export function buildCuratedSpec(fullSpec: AppContentSpec | null): AppContentSpec | null {
  if (!fullSpec) return null;
  const byId = new Map<string, ConceptItem>();
  for (const section of fullSpec.sections) {
    for (const item of section.items) {
      byId.set(item.id, item);
    }
  }
  for (const extra of EXTRA_OLYMPIAD_CONCEPTS) {
    byId.set(extra.item.id, extra.item);
  }

  const sections: ConicSection[] = CURATED_COMPENDIUM_CONFIG.map((cfg) => ({
    id: cfg.id,
    title: cfg.title,
    olympiad_role: cfg.olympiad_role,
    items: cfg.itemIds
      .map((id) => byId.get(id))
      .filter((item): item is ConceptItem => Boolean(item))
      .map((item) => {
        const expanded = EXPANDED_NOTES[item.id];
        return expanded ? { ...item, ...expanded } : item;
      }),
  })).filter((section) => section.items.length > 0);

  if (sections.length === 0) return null;

  return {
    ...fullSpec,
    sections,
  };
}

export function flattenConcepts(spec: AppContentSpec): FlattenedConcept[] {
  const flat: FlattenedConcept[] = [];
  let globalIndex = 0;
  spec.sections.forEach((section, sectionIndex) => {
    section.items.forEach((concept, itemIndexInSection) => {
      flat.push({
        concept,
        section,
        sectionIndex,
        itemIndexInSection,
        globalIndex,
      });
      globalIndex += 1;
    });
  });
  return flat;
}

export function filterConcepts(concepts: FlattenedConcept[], query: string): FlattenedConcept[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return concepts;
  }
  return concepts.filter(
    ({ concept, section }) =>
      concept.name.toLowerCase().includes(trimmed) ||
      concept.statement.toLowerCase().includes(trimmed) ||
      section.title.toLowerCase().includes(trimmed) ||
      concept.key_invariants.some((inv) => inv.toLowerCase().includes(trimmed)) ||
      (concept.proof_techniques ?? []).some((t) => t.toLowerCase().includes(trimmed))
  );
}

export const FULL_CONIC_SPEC = parseContentSpec(rawV22Spec);
export const CONIC_SPEC = buildCuratedSpec(FULL_CONIC_SPEC);
export const ALL_CONCEPTS: FlattenedConcept[] = CONIC_SPEC ? flattenConcepts(CONIC_SPEC) : [];
export const CONCEPT_BY_ID: Map<string, FlattenedConcept> = new Map(
  ALL_CONCEPTS.map((entry) => [entry.concept.id, entry])
);
