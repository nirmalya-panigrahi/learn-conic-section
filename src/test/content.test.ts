import { describe, expect, it } from 'vitest';
import {
  ALL_CONCEPTS,
  CONCEPT_BY_ID,
  CONIC_SPEC,
  FULL_CONIC_SPEC,
  filterConcepts,
  flattenConcepts,
  parseContentSpec,
} from '../data/content';

describe('content spec v2.2 + modern Olympiad extensions (69 concepts) — Blue Pill & Red Pill', () => {
  it('loads all 69 concepts across the 5 sections with valid unique IDs', () => {
    expect(FULL_CONIC_SPEC).not.toBeNull();
    expect(FULL_CONIC_SPEC?.version).toBe('2.2-imo-complete');
    expect(CONIC_SPEC).not.toBeNull();
    expect(CONIC_SPEC?.sections.map((s) => s.id)).toEqual([
      'circles',
      'parabola',
      'ellipse',
      'hyperbola',
      'projective',
    ]);
    expect(ALL_CONCEPTS).toHaveLength(69);
    expect(CONCEPT_BY_ID.size).toBe(69);
  });

  it('includes all previously omitted v2.2 concepts and new modern Olympiad pillars', () => {
    const requiredIds = [
      'circle_simson_steiner',
      'circle_butterfly_miquel',
      'circle_casey_ptolemy',
      'circle_limiting_points',
      'circle_mixtilinear_incircle',
      'circle_spiral_similarity_miquel',
      'parabola_simson_envelope',
      'ellipse_isogonal_focal',
      'ellipse_poncelet_tangent_pair',
      'conic_parametrization_toolkit',
      'conic_general_equation_classification',
      'cc_focal_reflection_circle_unified',
      'proj_dandelin_spheres',
      'proj_laguerre_circular_points',
      'proj_double_contact_pencil',
      'proj_barycentric_conics',
      'proj_moving_points',
      'proj_newton_power_conic',
      'proj_projective_normalization',
      'proj_polar_reciprocation_focus',
      'tri_named_circumconics',
      'tri_named_inconics',
      'tri_isotomic_conjugation',
      'ext_support_function_extrema',
      'ext_pell_vieta_rational_points',
    ];
    for (const id of requiredIds) {
      expect(CONCEPT_BY_ID.has(id), `Missing concept ${id}`).toBe(true);
    }
  });

  it('resolves every prerequisite ID to a real concept in the compendium', () => {
    for (const entry of ALL_CONCEPTS) {
      for (const preId of entry.concept.prerequisites ?? []) {
        expect(
          CONCEPT_BY_ID.has(preId),
          `Concept ${entry.concept.id} references unknown prerequisite ${preId}`
        ).toBe(true);
      }
    }
  });

  it('filters concepts case-insensitively across titles, statements, invariants, and techniques', () => {
    const casey = filterConcepts(ALL_CONCEPTS, 'casey');
    expect(casey.length).toBeGreaterThanOrEqual(1);
    expect(filterConcepts(ALL_CONCEPTS, '   ')).toHaveLength(ALL_CONCEPTS.length);
    expect(filterConcepts(ALL_CONCEPTS, 'zzzz-nonexistent')).toHaveLength(0);
  });

  it('rejects malformed or empty specs cleanly without throwing', () => {
    expect(parseContentSpec(null)).toBeNull();
    expect(parseContentSpec({})).toBeNull();
    expect(parseContentSpec({ app_content_spec: { sections: [] } })).toBeNull();
  });

  it('flattens sections sequentially from 0 to 68', () => {
    const flat = flattenConcepts(CONIC_SPEC!);
    expect(flat[0].globalIndex).toBe(0);
    expect(flat[flat.length - 1].globalIndex).toBe(68);
    expect(flat[0].section.id).toBe('circles');
  });

  it('provides thorough, clean expanded explanations for all 6 sections of every concept', () => {
    const fields = [
      'key_invariants',
      'proof_techniques',
      'common_pitfalls',
      'degenerate_limits',
      'olympiad_use',
      'problem_archetypes',
    ] as const;

    let totalBullets = 0;
    let totalChars = 0;

    for (const { concept } of ALL_CONCEPTS) {
      for (const field of fields) {
        const items = concept[field];
        expect(
          Array.isArray(items) && items.length >= 1,
          `${concept.id}.${field} must have at least one expanded note`
        ).toBe(true);
        for (const text of items ?? []) {
          expect(
            text.length,
            `${concept.id}.${field} contains an overly terse bullet: "${text}"`
          ).toBeGreaterThanOrEqual(60);
          expect(text).not.toMatch(/Wait:|TODO|\.\.\.|\\frac|\\angle|\\cdot/);
          totalBullets += 1;
          totalChars += text.length;
        }
      }
    }

    // Sanity check: average bullet should read like a full multi-sentence explanation
    expect(totalChars / totalBullets).toBeGreaterThan(150);
  });
});
