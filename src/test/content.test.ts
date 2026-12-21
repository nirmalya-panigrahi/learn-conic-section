import { describe, expect, it } from 'vitest';
import {
  ALL_CONCEPTS,
  CONIC_SPEC,
  FULL_CONIC_SPEC,
  filterConcepts,
  flattenConcepts,
  parseContentSpec,
} from '../data/content';

describe('content spec v2.2 (50-concept Olympiad edition) — Blue Pill & Red Pill', () => {
  it('loads all 50 concepts across the 5 balanced sections from the corrected v2.2 spec', () => {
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
    expect(ALL_CONCEPTS).toHaveLength(50);
  });

  it('includes all core mathematical corrections and Olympiad pillars', () => {
    const byId = new Map(ALL_CONCEPTS.map((e) => [e.concept.id, e.concept]));
    expect(byId.get('circle_simson_steiner')?.statement).toMatch(/homothety \(P, 2\)/i);
    expect(byId.get('circle_butterfly_miquel')?.statement).toMatch(/MX = MY/i);
    expect(byId.get('parabola_simson_envelope')?.name).toMatch(/Focal Pedal Line/i);
    expect(byId.get('ellipse_isogonal_focal')?.statement).toMatch(/external bisector/i);
    expect(byId.get('proj_desargues_involution')).toBeDefined();
    expect(byId.get('proj_carnot_ceva_menelaus')).toBeDefined();
    expect(byId.get('tri_inconic_foci_isogonal')).toBeDefined();
    expect(byId.get('tri_circumconic_isogonal_conjugation')).toBeDefined();
    expect(byId.get('ext_support_function_extrema')).toBeDefined();
    expect(byId.get('ext_pell_vieta_rational_points')).toBeDefined();
  });

  it('filters concepts case-insensitively across titles, statements, invariants, and techniques', () => {
    const desargues = filterConcepts(ALL_CONCEPTS, 'desargues');
    expect(desargues.length).toBeGreaterThanOrEqual(1);
    expect(filterConcepts(ALL_CONCEPTS, '   ')).toHaveLength(ALL_CONCEPTS.length);
    expect(filterConcepts(ALL_CONCEPTS, 'zzzz-nonexistent')).toHaveLength(0);
  });

  it('rejects malformed or empty specs cleanly without throwing', () => {
    expect(parseContentSpec(null)).toBeNull();
    expect(parseContentSpec({})).toBeNull();
    expect(parseContentSpec({ app_content_spec: { sections: [] } })).toBeNull();
  });

  it('flattens sections sequentially from 0 to 49', () => {
    const flat = flattenConcepts(CONIC_SPEC!);
    expect(flat[0].globalIndex).toBe(0);
    expect(flat[flat.length - 1].globalIndex).toBe(49);
    expect(flat[0].section.id).toBe('circles');
  });
});
