export interface Vec2 {
  x: number;
  y: number;
}

/** Implicit line ax + by + c = 0 */
export interface Line {
  a: number;
  b: number;
  c: number;
}

export interface Circle {
  cx: number;
  cy: number;
  r: number;
}

export const EPS = 1e-9;

export function add(p: Vec2, q: Vec2): Vec2 {
  return { x: p.x + q.x, y: p.y + q.y };
}

export function sub(p: Vec2, q: Vec2): Vec2 {
  return { x: p.x - q.x, y: p.y - q.y };
}

export function scale(p: Vec2, s: number): Vec2 {
  return { x: p.x * s, y: p.y * s };
}

export function dot(p: Vec2, q: Vec2): number {
  return p.x * q.x + p.y * q.y;
}

export function cross(p: Vec2, q: Vec2): number {
  return p.x * q.y - p.y * q.x;
}

export function distSq(p: Vec2, q: Vec2): number {
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  return dx * dx + dy * dy;
}

export function dist(p: Vec2, q: Vec2): number {
  return Math.hypot(p.x - q.x, p.y - q.y);
}

export function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y);
  if (len < EPS) {
    return { x: 0, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function midpoint(p: Vec2, q: Vec2): Vec2 {
  return { x: (p.x + q.x) * 0.5, y: (p.y + q.y) * 0.5 };
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lineFromPoints(p: Vec2, q: Vec2): Line | null {
  const a = p.y - q.y;
  const b = q.x - p.x;
  if (Math.hypot(a, b) < EPS) {
    return null;
  }
  const c = p.x * q.y - q.x * p.y;
  return { a, b, c };
}

export function lineFromPointDirection(p: Vec2, dir: Vec2): Line | null {
  if (Math.hypot(dir.x, dir.y) < EPS) {
    return null;
  }
  const a = -dir.y;
  const b = dir.x;
  const c = -(a * p.x + b * p.y);
  return { a, b, c };
}

export function intersectLines(l1: Line | null, l2: Line | null): Vec2 | null {
  if (!l1 || !l2) return null;
  const det = l1.a * l2.b - l2.a * l1.b;
  if (Math.abs(det) < EPS) {
    return null;
  }
  return {
    x: (l1.b * l2.c - l2.b * l1.c) / det,
    y: (l2.a * l1.c - l1.a * l2.c) / det,
  };
}

export function footOfPerpendicular(p: Vec2, line: Line): Vec2 {
  const denom = line.a * line.a + line.b * line.b;
  if (denom < EPS) return { ...p };
  const t = (line.a * p.x + line.b * p.y + line.c) / denom;
  return {
    x: p.x - line.a * t,
    y: p.y - line.b * t,
  };
}

export function reflectAcrossLine(p: Vec2, line: Line): Vec2 {
  const foot = footOfPerpendicular(p, line);
  return {
    x: 2 * foot.x - p.x,
    y: 2 * foot.y - p.y,
  };
}

export function signedAngle(u: Vec2, v: Vec2): number {
  return Math.atan2(cross(u, v), dot(u, v));
}

export function angleBetweenDeg(a: Vec2, vertex: Vec2, b: Vec2): number {
  const u = normalize(sub(a, vertex));
  const v = normalize(sub(b, vertex));
  if ((u.x === 0 && u.y === 0) || (v.x === 0 && v.y === 0)) return 0;
  const c = clamp(dot(u, v), -1, 1);
  return (Math.acos(c) * 180) / Math.PI;
}

export function circleFromThreePoints(a: Vec2, b: Vec2, c: Vec2): Circle | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < EPS) {
    return null;
  }
  const aSq = a.x * a.x + a.y * a.y;
  const bSq = b.x * b.x + b.y * b.y;
  const cSq = c.x * c.x + c.y * c.y;
  const cx = (aSq * (b.y - c.y) + bSq * (c.y - a.y) + cSq * (a.y - b.y)) / d;
  const cy = (aSq * (c.x - b.x) + bSq * (a.x - c.x) + cSq * (b.x - a.x)) / d;
  return { cx, cy, r: Math.hypot(a.x - cx, a.y - cy) };
}

export function centroid(a: Vec2, b: Vec2, c: Vec2): Vec2 {
  return {
    x: (a.x + b.x + c.x) / 3,
    y: (a.y + b.y + c.y) / 3,
  };
}

export function orthocenter(a: Vec2, b: Vec2, c: Vec2): Vec2 | null {
  const cc = circleFromThreePoints(a, b, c);
  if (!cc) return null;
  // H = A + B + C - 2O
  return {
    x: a.x + b.x + c.x - 2 * cc.cx,
    y: a.y + b.y + c.y - 2 * cc.cy,
  };
}

export function polygonArea(points: Vec2[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    sum += p.x * q.y - q.x * p.y;
  }
  return Math.abs(sum) * 0.5;
}

export function powerOfPoint(p: Vec2, circle: Circle): number {
  return distSq(p, { x: circle.cx, y: circle.cy }) - circle.r * circle.r;
}

export function radicalAxis(c1: Circle, c2: Circle): Line | null {
  // (x-x1)^2 + (y-y1)^2 - r1^2 = (x-x2)^2 + (y-y2)^2 - r2^2
  const a = 2 * (c2.cx - c1.cx);
  const b = 2 * (c2.cy - c1.cy);
  if (Math.hypot(a, b) < EPS) {
    return null;
  }
  const c =
    c1.cx * c1.cx +
    c1.cy * c1.cy -
    c1.r * c1.r -
    (c2.cx * c2.cx + c2.cy * c2.cy - c2.r * c2.r);
  return { a, b, c };
}

export function polarOfPointCircle(p: Vec2, circle: Circle): Line | null {
  const a = p.x - circle.cx;
  const b = p.y - circle.cy;
  if (Math.hypot(a, b) < EPS) return null;
  const c = -(a * circle.cx + b * circle.cy + circle.r * circle.r);
  return { a, b, c };
}

export function invertPoint(p: Vec2, center: Vec2, radius: number): Vec2 | null {
  const dx = p.x - center.x;
  const dy = p.y - center.y;
  const d2 = dx * dx + dy * dy;
  if (d2 < EPS || radius <= EPS) {
    return null;
  }
  const factor = (radius * radius) / d2;
  return {
    x: center.x + dx * factor,
    y: center.y + dy * factor,
  };
}

export type InvertedGeneralizedCircle =
  | { kind: 'circle'; circle: Circle }
  | { kind: 'line'; line: Line };

export function invertCircle(target: Circle, invCircle: Circle): InvertedGeneralizedCircle | null {
  if (target.r <= EPS || invCircle.r <= EPS) return null;
  const ox = target.cx - invCircle.cx;
  const oy = target.cy - invCircle.cy;
  const d2 = ox * ox + oy * oy;
  const denom = d2 - target.r * target.r;
  const R2 = invCircle.r * invCircle.r;

  // Center of inversion lies on target circle -> maps to a line
  if (Math.abs(denom) < 0.08 * target.r) {
    const a = 2 * ox;
    const b = 2 * oy;
    if (Math.hypot(a, b) < EPS) return null;
    const c = -(2 * ox * invCircle.cx + 2 * oy * invCircle.cy + R2);
    return { kind: 'line', line: { a, b, c } };
  }

  const s = R2 / denom;
  return {
    kind: 'circle',
    circle: {
      cx: invCircle.cx + s * ox,
      cy: invCircle.cy + s * oy,
      r: Math.abs(s) * target.r,
    },
  };
}

/**
 * Signed cross-ratio (A, B; C, D) for collinear or concyclic points.
 * Uses signed projected coordinates along AC when collinear or angle ratios when cyclic.
 */
export function crossRatio1D(a: number, b: number, c: number, d: number): number | null {
  const denom = (a - d) * (b - c);
  if (Math.abs(denom) < EPS) return null;
  return ((a - c) * (b - d)) / denom;
}

export function cyclicCrossRatio(a: Vec2, b: Vec2, c: Vec2, d: Vec2, pivot: Vec2): number | null {
  const s = (u: Vec2, v: Vec2) => cross(sub(u, pivot), sub(v, pivot));
  const denom = s(a, d) * s(b, c);
  if (Math.abs(denom) < EPS) return null;
  return (s(a, c) * s(b, d)) / denom;
}

export function intersectLineCircle(line: Line, circle: Circle): Vec2[] {
  const foot = footOfPerpendicular({ x: circle.cx, y: circle.cy }, line);
  const d2 = distSq(foot, { x: circle.cx, y: circle.cy });
  const r2 = circle.r * circle.r;
  if (d2 > r2 + EPS) return [];
  const h = Math.sqrt(Math.max(0, r2 - d2));
  const dir = normalize({ x: -line.b, y: line.a });
  if (h < 1e-6) return [foot];
  return [add(foot, scale(dir, h)), sub(foot, scale(dir, h))];
}

// ---------- Parabola: y^2 = 4ax ----------

export function parabolaPoint(a: number, t: number): Vec2 {
  return { x: a * t * t, y: 2 * a * t };
}

export function parabolaTangentLine(a: number, t: number): Line {
  // ty = x + at^2 -> x - ty + at^2 = 0
  return { a: 1, b: -t, c: a * t * t };
}

export function parabolaNormalLine(a: number, t: number): Line {
  // y = -tx + 2at + at^3 -> tx + y - (2at + at^3) = 0
  return { a: t, b: 1, c: -(2 * a * t + a * t * t * t) };
}

export function parabolaFregierPoint(a: number, t: number): Vec2 {
  // For y^2 = 4ax, Frégier point of P(at^2, 2at) is (at^2 + 4a, -2at)
  return { x: a * t * t + 4 * a, y: -2 * a * t };
}

// ---------- Ellipse: x^2/a^2 + y^2/b^2 = 1 ----------

export function ellipsePoint(a: number, b: number, theta: number): Vec2 {
  return { x: a * Math.cos(theta), y: b * Math.sin(theta) };
}

export function ellipseTangentLine(a: number, b: number, theta: number): Line {
  // (cos t / a) x + (sin t / b) y - 1 = 0
  return { a: Math.cos(theta) / a, b: Math.sin(theta) / b, c: -1 };
}

export function ellipseNormalLine(a: number, b: number, theta: number): Line {
  const p = ellipsePoint(a, b, theta);
  const normalDir = { x: p.x / (a * a), y: p.y / (b * b) };
  return lineFromPointDirection(p, normalDir)!;
}

export function ellipseBilliardStep(
  p: Vec2,
  dir: Vec2,
  a: number,
  b: number
): { next: Vec2; nextDir: Vec2 } | null {
  const d = normalize(dir);
  if (d.x === 0 && d.y === 0) return null;
  const A = (d.x * d.x) / (a * a) + (d.y * d.y) / (b * b);
  const B = (2 * p.x * d.x) / (a * a) + (2 * p.y * d.y) / (b * b);
  const t = -B / A;
  if (!Number.isFinite(t) || t <= 1e-5) {
    return null;
  }
  const next = add(p, scale(d, t));
  const n = normalize({ x: next.x / (a * a), y: next.y / (b * b) });
  const proj = 2 * dot(d, n);
  const nextDir = normalize({ x: d.x - proj * n.x, y: d.y - proj * n.y });
  return { next, nextDir };
}

/**
 * Computes the two foci of the Steiner inellipse of triangle ABC using Marden's theorem:
 * roots of p'(z) = 0 where p(z) = (z - z1)(z - z2)(z - z3).
 */
export function mardenFoci(a: Vec2, b: Vec2, c: Vec2): [Vec2, Vec2] {
  const g = centroid(a, b, c);
  // 3z^2 - 2(z1+z2+z3)z + (z1z2 + z2z3 + z3z1) = 0
  // Centered at g: (z - g)^2 = g^2 - (z1z2 + z2z3 + z3z1)/3
  const cMul = (u: Vec2, v: Vec2): Vec2 => ({
    x: u.x * v.x - u.y * v.y,
    y: u.x * v.y + u.y * v.x,
  });
  const s2 = add(add(cMul(a, b), cMul(b, c)), cMul(c, a));
  const g2 = cMul(g, g);
  const disc: Vec2 = { x: g2.x - s2.x / 3, y: g2.y - s2.y / 3 };
  const mag = Math.hypot(disc.x, disc.y);
  const ang = Math.atan2(disc.y, disc.x) * 0.5;
  const root: Vec2 = { x: Math.sqrt(mag) * Math.cos(ang), y: Math.sqrt(mag) * Math.sin(ang) };
  return [add(g, root), sub(g, root)];
}

// ---------- Hyperbola: x^2/a^2 - y^2/b^2 = 1 ----------

export function hyperbolaPoint(a: number, b: number, u: number, branch: 1 | -1 = 1): Vec2 {
  return { x: branch * a * Math.cosh(u), y: b * Math.sinh(u) };
}

export function hyperbolaTangentLine(a: number, b: number, u: number, branch: 1 | -1 = 1): Line {
  // (branch * cosh u / a) x - (sinh u / b) y - 1 = 0
  return {
    a: (branch * Math.cosh(u)) / a,
    b: -Math.sinh(u) / b,
    c: -1,
  };
}

export function hyperbolaNormalLine(a: number, b: number, u: number, branch: 1 | -1 = 1): Line {
  const p = hyperbolaPoint(a, b, u, branch);
  const normalDir = { x: p.x / (a * a), y: -p.y / (b * b) };
  return lineFromPointDirection(p, normalDir)!;
}

export function hyperbolaFregierPoint(a: number, b: number, u: number, branch: 1 | -1 = 1): Vec2 {
  // For x^2/a^2 - y^2/b^2 = 1:
  // Q = ((a^2 + b^2)/(a^2 - b^2) * x0, -(a^2 + b^2)/(a^2 - b^2) * y0)
  // Note: when a = b (rectangular), Frégier point goes to infinity along the normal!
  const p = hyperbolaPoint(a, b, u, branch);
  const denom = a * a - b * b;
  if (Math.abs(denom) < 1e-4) {
    return { x: Number.POSITIVE_INFINITY, y: Number.POSITIVE_INFINITY };
  }
  const factor = (a * a + b * b) / denom;
  return { x: factor * p.x, y: -factor * p.y };
}

export function formatNum(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '∞';
  const cleaned = Math.abs(n) < 1e-6 ? 0 : n;
  return cleaned.toFixed(digits);
}
