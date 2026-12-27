import { describe, expect, it } from 'vitest';
import {
  classifyConeSlice,
  computeConeIntersection,
  getPlaneFrame,
  PARABOLA_TILT_DEG,
  sliceEccentricity,
} from '../lib/coneSlice';
import { normalizeMathSymbols, tokenizeEquation, tokenizeMathText } from '../lib/mathFormat';

describe('mathFormat (Blue Pill happy paths)', () => {
  it('converts ASCII multiplication, exponents, subscripts, and operators', () => {
    expect(normalizeMathSymbols('PA * PB = PC * PD')).toBe('PA · PB = PC · PD');
    expect(normalizeMathSymbols('a <= b <=> b >= a')).toBe('a ≤ b ⇔ b ≥ a');
    expect(normalizeMathSymbols('e = sqrt(2), x -> infinity')).toBe('e = √(2), x → ∞');
    expect(normalizeMathSymbols('a +- b != 0')).toBe('a ± b ≠ 0');
    expect(normalizeMathSymbols('angle APB, triangle ABC')).toBe('∠APB, △ABC');
  });

  it('tokenizes exponents, subscripts, compound focal segments, and Greek symbols', () => {
    const tokens = tokenizeMathText('PF1 + PF2 = 2a and F1F2^2 = 4(a^2 - b^2)');
    const sups = tokens.filter((t) => t.kind === 'sup').map((t) => t.value);
    const subs = tokens.filter((t) => t.kind === 'sub').map((t) => t.value);
    const vars = tokens.filter((t) => t.kind === 'var').map((t) => t.value);

    expect(sups).toEqual(['2', '2', '2']);
    expect(subs).toEqual(['1', '2', '1', '2']);
    expect(vars).toContain('PF');
    expect(vars).toContain('F');
    expect(vars).toContain('a');
    expect(vars).toContain('b');
  });

  it('handles parenthesized fractional and negative exponents', () => {
    const tokens = tokenizeEquation('(a*x)^(2/3) + y^(-1) = 1');
    const sups = tokens.filter((t) => t.kind === 'sup').map((t) => t.value);
    expect(sups).toEqual(['2/3', '−1']);
    expect(tokens.some((t) => t.kind === 'op' && t.value === '·')).toBe(true);
  });

  it('formats primed chords and variables cleanly', () => {
    const tokens = tokenizeMathText("a'^2 + b'^2 = a^2 + b^2 and A'B'");
    expect(tokens.some((t) => t.kind === 'var' && t.value === 'a′')).toBe(true);
    expect(tokens.some((t) => t.kind === 'var' && t.value === 'A′B′')).toBe(true);
  });

  it('formats compact subtraction in standalone equations without touching prose hyphens', () => {
    const eqTokens = tokenizeEquation('d^2-r^2 = PA*PB');
    expect(eqTokens.some((t) => t.kind === 'op' && t.value === '−')).toBe(true);
    expect(eqTokens.some((t) => t.kind === 'op' && t.value === '·')).toBe(true);

    expect(normalizeMathSymbols('Focus-Directrix-Eccentricity non-degenerate')).toBe(
      'Focus-Directrix-Eccentricity non-degenerate'
    );
  });
});

describe('mathFormat (Red Pill edge cases)', () => {
  it('handles empty strings gracefully', () => {
    expect(normalizeMathSymbols('')).toBe('');
    expect(tokenizeMathText('')).toEqual([]);
    expect(tokenizeEquation('')).toEqual([]);
  });

  it('keeps competition acronyms upright instead of italicizing them as chords', () => {
    const tokens = tokenizeMathText('Classic IMO and INMO lemma with chord PA and PQ');
    const vars = tokens.filter((t) => t.kind === 'var').map((t) => t.value);
    expect(vars).not.toContain('IMO');
    expect(vars).not.toContain('INMO');
    expect(vars).toContain('PA');
    expect(vars).toContain('PQ');
  });

  it('keeps known function names upright inside equations', () => {
    const tokens = tokenizeEquation('r = l / (1 + e*cos(theta))');
    expect(tokens.some((t) => t.kind === 'text' && t.value === 'cos')).toBe(true);
    expect(tokens.some((t) => t.kind === 'var' && t.value === 'θ')).toBe(true);
  });

  it('formats Greek letter subscripts, brace subscripts, set/perp operators, and primes without corrupting English words', () => {
    const samples = [
      'omega_a',
      'M_aM_b',
      'T_A',
      'theta_ij',
      'C_{k-1}',
      'X_56',
      'AB cap CD',
      'OP perp QR',
      "omega0'",
      "Pascal's pivot spin",
    ];
    for (const s of samples) {
      const tokens = tokenizeMathText(s);
      const rendered = tokens.map((t) => t.value).join('');
      expect(rendered, `Unexpected raw underscore in "${s}" -> "${rendered}"`).not.toContain('_');
    }

    const omegaTokens = tokenizeMathText('omega_a');
    expect(omegaTokens.some((t) => t.kind === 'var' && t.value === 'ω')).toBe(true);
    expect(omegaTokens.some((t) => t.kind === 'sub' && t.value === 'a')).toBe(true);

    const midTokens = tokenizeMathText('M_aM_b');
    expect(midTokens.filter((t) => t.kind === 'sub').map((t) => t.value)).toEqual(['a', 'b']);

    const braceTokens = tokenizeMathText('C_{k-1}');
    expect(braceTokens.some((t) => t.kind === 'sub' && t.value === 'k−1')).toBe(true);

    expect(normalizeMathSymbols('AB cap CD, OP perp QR, a ~= b, x || y')).toBe(
      'AB ∩ CD, OP ⊥ QR, a ≅ b, x ∥ y'
    );
    expect(normalizeMathSymbols("Pascal's pivot spin")).toBe("Pascal's pivot spin");
  });
});

describe('coneSlice 3D geometry', () => {
  it('classifies circle, ellipse, parabola, and hyperbola cleanly across 0..90 degrees', () => {
    expect(classifyConeSlice(0)).toBe('circle');
    expect(classifyConeSlice(30)).toBe('ellipse');
    expect(classifyConeSlice(PARABOLA_TILT_DEG)).toBe('parabola');
    expect(classifyConeSlice(90)).toBe('hyperbola');
  });

  it('computes exact eccentricity monotonicity', () => {
    expect(sliceEccentricity(0)).toBeCloseTo(0, 5);
    expect(sliceEccentricity(30)).toBeGreaterThan(0);
    expect(sliceEccentricity(30)).toBeLessThan(1);
    expect(sliceEccentricity(PARABOLA_TILT_DEG)).toBeCloseTo(1, 5);
    expect(sliceEccentricity(90)).toBeGreaterThan(1);
  });

  it('returns one closed branch for circle/ellipse, one open for parabola, and two open for hyperbola', () => {
    const circleBranches = computeConeIntersection(getPlaneFrame(0));
    expect(circleBranches).toHaveLength(1);
    expect(circleBranches[0].closed).toBe(true);

    const ellipseBranches = computeConeIntersection(getPlaneFrame(30));
    expect(ellipseBranches).toHaveLength(1);
    expect(ellipseBranches[0].closed).toBe(true);

    const parabolaBranches = computeConeIntersection(getPlaneFrame(PARABOLA_TILT_DEG));
    expect(parabolaBranches).toHaveLength(1);
    expect(parabolaBranches[0].closed).toBe(false);

    const hyperbolaBranches = computeConeIntersection(getPlaneFrame(90));
    expect(hyperbolaBranches).toHaveLength(2);
    expect(hyperbolaBranches.every((b) => !b.closed)).toBe(true);
  });

  it('clamps out-of-range tilt angles safely', () => {
    expect(getPlaneFrame(-20).tiltDeg).toBe(0);
    expect(getPlaneFrame(140).tiltDeg).toBe(90);
  });
});
