import { describe, expect, it } from 'vitest';
import { circleFromThreePoints, intersectLines, lineFromPoints, midpoint, type Vec2 } from '../lib/geometry';
import {
  classifyImplicitConic,
  conicCenter,
  conicFromLinePair,
  conicPencil,
  evalConic,
  fermatPoints,
  intersectLineConic,
  involutionDeterminant,
  isogonalConjugateLineToConic,
  ninePointCircle,
  safeOrthocenter,
  sampleConicBranches,
  symmedianPoint,
  triangleIncenter,
  ninePointConic,
} from '../lib/implicitConic';

function distToCircle(p: Vec2, c: { cx: number; cy: number; r: number }): number {
  return Math.abs(Math.hypot(p.x - c.cx, p.y - c.cy) - c.r);
}

describe('implicitConic exact math engine', () => {
  const A: Vec2 = { x: -2.4, y: -1.3 };
  const B: Vec2 = { x: 2.3, y: -1.1 };
  const C: Vec2 = { x: 1.6, y: 1.9 };
  const D: Vec2 = { x: -1.5, y: 1.7 };

  const s1 = conicFromLinePair(lineFromPoints(A, B)!, lineFromPoints(C, D)!);
  const s2 = conicFromLinePair(lineFromPoints(A, D)!, lineFromPoints(B, C)!);

  it('keeps every conic in the pencil through all four base points A, B, C, D', () => {
    for (const deg of [10, 35, 68, 95, 132, 165]) {
      const conic = conicPencil(s1, s2, (deg * Math.PI) / 180);
      for (const P of [A, B, C, D]) {
        expect(Math.abs(evalConic(conic, P))).toBeLessThan(1e-9);
      }
    }
  });

  it('computes the exact nine-point conic through all 6 midpoints, 3 diagonal points, and pencil centers', () => {
    const npConic = ninePointConic(s1, s2);
    const midpoints = [
      midpoint(A, B),
      midpoint(A, C),
      midpoint(A, D),
      midpoint(B, C),
      midpoint(B, D),
      midpoint(C, D),
    ];
    for (const M of midpoints) {
      expect(Math.abs(evalConic(npConic, M))).toBeLessThan(1e-8);
    }

    const P = intersectLines(lineFromPoints(A, B)!, lineFromPoints(C, D)!)!;
    const Q = intersectLines(lineFromPoints(A, D)!, lineFromPoints(B, C)!)!;
    const R = intersectLines(lineFromPoints(A, C)!, lineFromPoints(B, D)!)!;
    for (const diag of [P, Q, R]) {
      expect(Math.abs(evalConic(npConic, diag))).toBeLessThan(1e-6);
    }

    for (const deg of [22, 57, 118, 148]) {
      const center = conicCenter(conicPencil(s1, s2, (deg * Math.PI) / 180));
      expect(center).not.toBeNull();
      expect(Math.abs(evalConic(npConic, center!))).toBeLessThan(1e-7);
    }
  });

  it('collapses the nine-point conic to an exact circle for an orthocentric quadruple (A, B, C, H)', () => {
    const tA: Vec2 = { x: -2.2, y: -1.4 };
    const tB: Vec2 = { x: 2.5, y: -1.2 };
    const tC: Vec2 = { x: 0.7, y: 2.3 };
    const tH = safeOrthocenter(tA, tB, tC)!;

    const hs1 = conicFromLinePair(lineFromPoints(tA, tB)!, lineFromPoints(tC, tH)!);
    const hs2 = conicFromLinePair(lineFromPoints(tA, tH)!, lineFromPoints(tB, tC)!);
    const npConic = ninePointConic(hs1, hs2);

    expect(classifyImplicitConic(npConic)).toBe('circle');
    expect(Math.abs(npConic.A - npConic.C)).toBeLessThan(1e-9);
    expect(Math.abs(npConic.B)).toBeLessThan(1e-9);

    const npc = ninePointCircle(tA, tB, tC)!;
    const center = conicCenter(npConic)!;
    expect(Math.hypot(center.x - npc.cx, center.y - npc.cy)).toBeLessThan(1e-8);
  });

  it('satisfies Desargues Involution Theorem for an actual pencil conic intersecting a transversal', () => {
    const transversal = { a: 0, b: 1, c: -0.25 }; // y = 0.25
    const hit1 = intersectLines(lineFromPoints(A, B)!, transversal)!;
    const hit2 = intersectLines(lineFromPoints(C, D)!, transversal)!;
    const hit3 = intersectLines(lineFromPoints(A, D)!, transversal)!;
    const hit4 = intersectLines(lineFromPoints(B, C)!, transversal)!;

    const conic = conicPencil(s1, s2, (48 * Math.PI) / 180);
    const cHits = intersectLineConic(transversal, conic);
    expect(cHits).toHaveLength(2);

    const det = involutionDeterminant([
      [hit1.x, hit2.x],
      [hit3.x, hit4.x],
      [cHits[0].x, cHits[1].x],
    ]);
    expect(Math.abs(det)).toBeLessThan(1e-8);
  });

  it('computes exact Kiepert, Jerabek, and Feuerbach rectangular hyperbolas with centers on the 9-point circle', () => {
    const tA: Vec2 = { x: -2.6, y: -1.5 };
    const tB: Vec2 = { x: 2.8, y: -1.2 };
    const tC: Vec2 = { x: 0.9, y: 2.4 };

    const O = circleFromThreePoints(tA, tB, tC)!;
    const G: Vec2 = { x: (tA.x + tB.x + tC.x) / 3, y: (tA.y + tB.y + tC.y) / 3 };
    const H = safeOrthocenter(tA, tB, tC)!;
    const I = triangleIncenter(tA, tB, tC);
    const K = symmedianPoint(tA, tB, tC);
    const { outer: Fp, inner: Fm } = fermatPoints(tA, tB, tC);
    const npc = ninePointCircle(tA, tB, tC)!;

    // Kiepert = g(OK) -> A, B, C, G, H, F+, F-
    const kiepert = isogonalConjugateLineToConic({ x: O.cx, y: O.cy }, K, tA, tB, tC);
    for (const P of [tA, tB, tC, G, H, Fp!, Fm!]) {
      expect(Math.abs(evalConic(kiepert, P))).toBeLessThan(1e-7);
    }
    expect(distToCircle(conicCenter(kiepert)!, npc)).toBeLessThan(1e-7);

    // Jerabek = g(OH) -> A, B, C, H, O, K
    const jerabek = isogonalConjugateLineToConic({ x: O.cx, y: O.cy }, H, tA, tB, tC);
    for (const P of [tA, tB, tC, H, { x: O.cx, y: O.cy }, K]) {
      expect(Math.abs(evalConic(jerabek, P))).toBeLessThan(1e-7);
    }
    expect(distToCircle(conicCenter(jerabek)!, npc)).toBeLessThan(1e-7);

    // Feuerbach = g(OI) -> A, B, C, H, I (center = Fe on 9-point circle)
    const feuerbach = isogonalConjugateLineToConic({ x: O.cx, y: O.cy }, I, tA, tB, tC);
    for (const P of [tA, tB, tC, H, I]) {
      expect(Math.abs(evalConic(feuerbach, P))).toBeLessThan(1e-7);
    }
    expect(distToCircle(conicCenter(feuerbach)!, npc)).toBeLessThan(1e-7);
  });

  it('samples finite curve branches for circles, ellipses, parabolas, hyperbolas, and line pairs', () => {
    const circle = { A: 1, B: 0, C: 1, D: 0, E: 0, F: -4 };
    const ellipse = { A: 1, B: 0, C: 4, D: 0, E: 0, F: -4 };
    const parabola = { A: 0, B: 0, C: 1, D: -2, E: 0, F: 0 };
    const hyperbola = { A: 0, B: 1, C: 0, D: 0, E: 0, F: -1 };
    const lines = { A: 1, B: 0, C: -1, D: 0, E: 0, F: 0 };

    for (const c of [circle, ellipse, parabola, hyperbola, lines]) {
      const branches = sampleConicBranches(c);
      expect(branches.length).toBeGreaterThanOrEqual(1);
      for (const b of branches) {
        expect(b.points.length).toBeGreaterThanOrEqual(2);
        for (const p of b.points) {
          expect(Number.isFinite(p.x)).toBe(true);
          expect(Number.isFinite(p.y)).toBe(true);
        }
      }
    }
  });

  it('intersects the default Desargues transversal at two visible real points on load', () => {
    const dA: Vec2 = { x: -2.6, y: -1.8 };
    const dB: Vec2 = { x: 2.5, y: -1.4 };
    const dC: Vec2 = { x: 1.8, y: 2.1 };
    const dD: Vec2 = { x: -1.8, y: 2.0 };
    const ds1 = conicFromLinePair(lineFromPoints(dA, dB)!, lineFromPoints(dC, dD)!);
    const ds2 = conicFromLinePair(lineFromPoints(dA, dC)!, lineFromPoints(dB, dD)!);

    const conic = conicPencil(ds1, ds2, (160 * Math.PI) / 180);
    expect(classifyImplicitConic(conic)).toBe('ellipse');

    const line = { a: 0, b: 1, c: 0.35 }; // y = -0.35
    const hits = intersectLineConic(line, conic);
    expect(hits).toHaveLength(2);
    for (const h of hits) {
      expect(Math.abs(h.x)).toBeLessThan(4.4);
    }

    const p1 = intersectLines(lineFromPoints(dA, dB)!, line)!;
    const p2 = intersectLines(lineFromPoints(dC, dD)!, line)!;
    const q1 = intersectLines(lineFromPoints(dA, dC)!, line)!;
    const q2 = intersectLines(lineFromPoints(dB, dD)!, line)!;
    const det = involutionDeterminant([
      [p1.x, p2.x],
      [q1.x, q2.x],
      [hits[0].x, hits[1].x],
    ]);
    expect(Math.abs(det)).toBeLessThan(1e-8);
  });
});
