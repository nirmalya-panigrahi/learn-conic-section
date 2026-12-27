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

  it('fixes the parabola (4a, 0) latus rectum note from twice to once', () => {
    const concept = CONCEPT_BY_ID.get('parabola_fregier_focal_chord')?.concept;
    expect(concept).toBeDefined();
    const joined = [
      ...(concept?.key_invariants ?? []),
      ...(concept?.proof_techniques ?? []),
      ...(concept?.common_pitfalls ?? []),
      ...(concept?.degenerate_limits ?? []),
      ...(concept?.olympiad_use ?? []),
      ...(concept?.problem_archetypes ?? []),
    ].join(' ');
    expect(joined).toContain('once the latus rectum');
    expect(joined).not.toMatch(/twice the latus rectum/i);
  });

  it('validates all full proofs, practice problems, and complete 69-concept learning path coverage', async () => {
    const { FULL_PROOFS } = await import('../data/fullProofs');
    const { PRACTICE_PROBLEMS } = await import('../data/problems');
    const { LEARNING_PATH_STAGES } = await import('../data/learningPath');

    const proofEntries = Object.entries(FULL_PROOFS);
    expect(proofEntries.length).toBeGreaterThanOrEqual(16);
    for (const [conceptId, proof] of proofEntries) {
      expect(CONCEPT_BY_ID.has(conceptId), `Unknown proof conceptId: ${conceptId}`).toBe(true);
      expect(proof.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of proof.steps) {
        expect(step.body).not.toMatch(/Wait:|TODO|more cleanly|more directly|\\\w+/i);
      }
      expect(proof.qed.length).toBeGreaterThan(10);
    }

    expect(PRACTICE_PROBLEMS.length).toBeGreaterThanOrEqual(20);
    const problemIds = new Set<string>();
    for (const problem of PRACTICE_PROBLEMS) {
      expect(problemIds.has(problem.id), `Duplicate problem id: ${problem.id}`).toBe(false);
      problemIds.add(problem.id);
      expect(CONCEPT_BY_ID.has(problem.conceptId), `Unknown problem conceptId: ${problem.conceptId}`).toBe(true);
      expect(problem.hints).toHaveLength(3);
      expect(problem.solution.length).toBeGreaterThan(80);
      expect(problem.solution).not.toMatch(/Wait:|TODO|\\\w+/);
    }

    // Every single one of the 69 concepts appears in the learning path exactly once
    const seen = new Map<string, number>();
    for (const stage of LEARNING_PATH_STAGES) {
      expect(stage.readyCriteria.length).toBeGreaterThanOrEqual(3);
      for (const id of stage.conceptIds) {
        expect(CONCEPT_BY_ID.has(id), `Learning path references unknown concept ${id}`).toBe(true);
        seen.set(id, (seen.get(id) ?? 0) + 1);
      }
    }
    expect(seen.size).toBe(ALL_CONCEPTS.length);
    for (const [id, count] of seen.entries()) {
      expect(count, `Concept ${id} appears ${count} times in learning path`).toBe(1);
    }
  });

  it('enforces the mathematical corrections and calm prose across problems, proofs, and notes', async () => {
    const { FULL_PROOFS } = await import('../data/fullProofs');
    const { PRACTICE_PROBLEMS } = await import('../data/problems');

    const byId = new Map(PRACTICE_PROBLEMS.map((p) => [p.id, p]));

    // 1. Mixtilinear concurrency point is X_56, never X_55
    const mixti = byId.get('prob_mixtilinear_concur');
    expect(mixti).toBeDefined();
    expect(mixti?.title).toContain('X_56');
    expect(mixti?.solution).toContain('X_56');
    expect(mixti?.solution).not.toMatch(/X_?55/);

    const mixtiNote = CONCEPT_BY_ID.get('circle_mixtilinear_incircle')?.concept;
    expect(JSON.stringify(mixtiNote)).toContain('X_56');
    expect(JSON.stringify(mixtiNote)).not.toMatch(/X_?55/);

    // 2. Pappus chain inversion radius is tangent length, not sqrt(AT1 * AT2)
    const pappus = byId.get('prob_inversion_pappus_height');
    expect(pappus).toBeDefined();
    expect(pappus?.solution).not.toContain('AT1 * AT2');
    expect(pappus?.solution).toMatch(/tangent length/i);

    // 3. Feuerbach touchpoint distances: s - b from B and s - c from C
    const feuerbach = byId.get('prob_casey_feuerbach');
    expect(feuerbach).toBeDefined();
    const feuerbachText = [...feuerbach!.hints, feuerbach!.solution].join(' ');
    expect(feuerbachText).toMatch(/s\s*-\s*b\s+from\s+B/i);
    expect(feuerbachText).toMatch(/s\s*-\s*c\s+from\s+C/i);

    // 4. Parabola tangent-pair problem proves similarity directly via complex numbers without circularity
    const paraPair = byId.get('prob_parabola_tangent_pair_sim');
    expect(paraPair).toBeDefined();
    expect(paraPair?.statement).toContain('FA = 4');
    expect(paraPair?.statement).toContain('FB = 9');
    expect(paraPair?.solution).toMatch(/t1\s*\+\s*i/);
    expect(paraPair?.solution).toMatch(/FP\s*=\s*√\(4\s*·\s*9\)\s*=\s*6/);

    // 5. Perpendicular focal chords use signed polar radii and mention hyperbola two-branch caveat
    const perpFocal = byId.get('prob_proj_perp_focal_chords');
    expect(perpFocal).toBeDefined();
    expect(`${perpFocal?.statement} ${perpFocal?.solution}`).toMatch(/signed polar radii/i);
    expect(perpFocal?.solution).toMatch(/e\s*=\s*2/);

    const focalProof = FULL_PROOFS['conic_unified_focus_directrix'];
    expect(focalProof).toBeDefined();
    const focalProofText = focalProof.steps.map((s) => s.body).join(' ');
    expect(focalProofText).toMatch(/signed/i);
    expect(focalProofText).toMatch(/\|1\/FP\s*-\s*1\/FQ\|/);

    // 6. Calm prose: no exclamation marks outside the != operator in problems or full proofs
    for (const p of PRACTICE_PROBLEMS) {
      const text = [p.title, p.statement, ...p.hints, p.solution].join(' ').replace(/!=/g, '');
      expect(text, `Stray exclamation mark in problem ${p.id}`).not.toContain('!');
    }
    for (const [id, proof] of Object.entries(FULL_PROOFS)) {
      const text = [proof.title, ...proof.steps.map((s) => s.body), proof.qed]
        .join(' ')
        .replace(/!=/g, '');
      expect(text, `Stray exclamation mark in proof ${id}`).not.toContain('!');
    }
  });
});
