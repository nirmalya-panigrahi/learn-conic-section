import { describe, expect, it } from 'vitest';
import {
  circleFromThreePoints,
  clamp,
  crossRatio1D,
  cyclicCrossRatio,
  dist,
  ellipseBilliardStep,
  formatNum,
  hyperbolaFregierPoint,
  intersectLineCircle,
  intersectLines,
  invertCircle,
  invertPoint,
  lineFromPoints,
  mardenFoci,
  orthocenter,
  parabolaFregierPoint,
  parabolaPoint,
  parabolaTangentLine,
  polygonArea,
  powerOfPoint,
  radicalAxis,
  reflectAcrossLine,
} from '../lib/geometry';
import { clipLineToWorld, screenToWorld, worldToScreen } from '../lib/viewport';

describe('geometry utilities — Blue Pill (happy path)', () => {
  it('computes line intersection and perpendicular reflection accurately', () => {
    const l1 = lineFromPoints({ x: 0, y: 0 }, { x: 2, y: 2 });
    const l2 = lineFromPoints({ x: 0, y: 2 }, { x: 2, y: 0 });
    const p = intersectLines(l1, l2);
    expect(p?.x).toBeCloseTo(1, 6);
    expect(p?.y).toBeCloseTo(1, 6);

    const reflected = reflectAcrossLine({ x: 3, y: 0 }, l1!);
    expect(reflected.x).toBeCloseTo(0, 6);
    expect(reflected.y).toBeCloseTo(3, 6);
  });

  it('computes power of a point and radical axis equality', () => {
    const c1 = { cx: -2, cy: 0, r: 2 };
    const c2 = { cx: 2, cy: 0, r: 1 };
    const axis = radicalAxis(c1, c2)!;
    expect(axis).not.toBeNull();
    // Pick a point on the radical axis (x = -axis.c / axis.a, y = 3)
    const testPt = { x: -axis.c / axis.a, y: 3 };
    expect(powerOfPoint(testPt, c1)).toBeCloseTo(powerOfPoint(testPt, c2), 6);
  });

  it('preserves circle inversion involution OP * OP′ = R^2', () => {
    const invP = invertPoint({ x: 4, y: 0 }, { x: 0, y: 0 }, 2)!;
    expect(invP.x).toBeCloseTo(1, 6);
    const roundTrip = invertPoint(invP, { x: 0, y: 0 }, 2)!;
    expect(roundTrip.x).toBeCloseTo(4, 6);
    expect(roundTrip.y).toBeCloseTo(0, 6);
  });

  it('computes invariant cross-ratio on a circle from different fifth points', () => {
    const pt = (ang: number) => ({ x: 3 * Math.cos(ang), y: 3 * Math.sin(ang) });
    const A = pt(0.2);
    const B = pt(1.1);
    const C = pt(2.4);
    const D = pt(4.0);
    const cr1 = cyclicCrossRatio(A, B, C, D, pt(5.0))!;
    const cr2 = cyclicCrossRatio(A, B, C, D, pt(5.7))!;
    expect(cr1).toBeCloseTo(cr2, 5);
  });

  it('computes circumcenter, orthocenter, parabola reflection, and Frégier point', () => {
    const A = { x: 0, y: 0 };
    const B = { x: 4, y: 0 };
    const C = { x: 0, y: 3 };
    const cc = circleFromThreePoints(A, B, C)!;
    expect(cc.cx).toBeCloseTo(2, 6);
    expect(cc.cy).toBeCloseTo(1.5, 6);
    expect(cc.r).toBeCloseTo(2.5, 6);

    const H = orthocenter(A, B, C)!;
    expect(H.x).toBeCloseTo(0, 6);
    expect(H.y).toBeCloseTo(0, 6);

    const a = 1;
    const t = 1.5;
    const tang = parabolaTangentLine(a, t);
    const refF = reflectAcrossLine({ x: a, y: 0 }, tang);
    expect(refF.x).toBeCloseTo(-a, 5); // lies on directrix x = -a

    const Q = parabolaFregierPoint(a, 0);
    expect(Q.x).toBeCloseTo(4 * a, 6);
    expect(Q.y).toBeCloseTo(0, 6);
  });

  it('computes Marden foci of an equilateral triangle at its centroid', () => {
    const A = { x: 2, y: 0 };
    const B = { x: -1, y: Math.sqrt(3) };
    const C = { x: -1, y: -Math.sqrt(3) };
    const [f1, f2] = mardenFoci(A, B, C);
    expect(dist(f1, f2)).toBeCloseTo(0, 5);
    expect(f1.x).toBeCloseTo(0, 5);
    expect(f1.y).toBeCloseTo(0, 5);
  });

  it('reflects elliptic billiards onto the ellipse boundary and preserves area', () => {
    const p = { x: 3, y: 0 };
    const step = ellipseBilliardStep(p, { x: -1, y: 1 }, 3, 2)!;
    expect(step).not.toBeNull();
    const val = (step.next.x ** 2) / 9 + (step.next.y ** 2) / 4;
    expect(val).toBeCloseTo(1, 5);
    expect(polygonArea([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }])).toBeCloseTo(6, 6);
    expect(worldToScreen(screenToWorld({ x: 200, y: 150 })).x).toBeCloseTo(200, 4);
    expect(clipLineToWorld({ a: 0, b: 1, c: 0 })).not.toBeNull();
  });
});

describe('geometry utilities — Red Pill (edge & degenerate cases)', () => {
  it('returns null for parallel lines, coincident points, and collinear circles', () => {
    expect(lineFromPoints({ x: 1, y: 1 }, { x: 1, y: 1 })).toBeNull();
    const l1 = lineFromPoints({ x: 0, y: 0 }, { x: 2, y: 0 });
    const l2 = lineFromPoints({ x: 0, y: 3 }, { x: 2, y: 3 });
    expect(intersectLines(l1, l2)).toBeNull();
    expect(circleFromThreePoints({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 })).toBeNull();
    expect(orthocenter({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 })).toBeNull();
  });

  it('returns null for concentric radical axis, origin inversion, and degenerate cross-ratio', () => {
    expect(radicalAxis({ cx: 0, cy: 0, r: 1 }, { cx: 0, cy: 0, r: 3 })).toBeNull();
    expect(invertPoint({ x: 0, y: 0 }, { x: 0, y: 0 }, 2)).toBeNull();
    expect(invertPoint({ x: 2, y: 0 }, { x: 0, y: 0 }, 0)).toBeNull();
    expect(crossRatio1D(1, 2, 2, 3)).toBeNull();
  });

  it('maps a circle through the inversion center to a line', () => {
    const res = invertCircle({ cx: 2, cy: 0, r: 2 }, { cx: 0, cy: 0, r: 2 });
    expect(res?.kind).toBe('line');
  });

  it('handles hyperbola rectangular Frégier point at infinity and empty line-circle intersection', () => {
    const inf = hyperbolaFregierPoint(2, 2, 0.5, 1);
    expect(Number.isFinite(inf.x)).toBe(false);
    expect(intersectLineCircle({ a: 0, b: 1, c: -10 }, { cx: 0, cy: 0, r: 2 })).toEqual([]);
    expect(polygonArea([{ x: 0, y: 0 }, { x: 1, y: 0 }])).toBe(0);
    expect(clamp(Number.NaN, 1, 5)).toBe(1);
    expect(formatNum(Number.POSITIVE_INFINITY)).toBe('∞');
    expect(formatNum(-0.0000001)).toBe('0.00');
  });

  it('handles parabolaPoint and zero-direction billiard step safely', () => {
    expect(parabolaPoint(1, 0)).toEqual({ x: 0, y: 0 });
    expect(ellipseBilliardStep({ x: 3, y: 0 }, { x: 0, y: 0 }, 3, 2)).toBeNull();
  });
});
