import {
  circleFromThreePoints,
  EPS,
  lineFromPoints,
  midpoint,
  orthocenter,
  type Circle,
  type Line,
  type Vec2,
} from './geometry';

/** General implicit conic: A*x^2 + B*x*y + C*y^2 + D*x + E*y + F = 0 */
export interface ImplicitConic {
  A: number;
  B: number;
  C: number;
  D: number;
  E: number;
  F: number;
}

export interface ConicBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface ConicBranch {
  points: Vec2[];
  closed: boolean;
}

export type ImplicitConicKind =
  | 'circle'
  | 'ellipse'
  | 'parabola'
  | 'hyperbola'
  | 'line-pair'
  | 'degenerate';

export function evalConic(conic: ImplicitConic, p: Vec2): number {
  return (
    conic.A * p.x * p.x +
    conic.B * p.x * p.y +
    conic.C * p.y * p.y +
    conic.D * p.x +
    conic.E * p.y +
    conic.F
  );
}

export function conicGradient(conic: ImplicitConic, p: Vec2): Vec2 {
  return {
    x: 2 * conic.A * p.x + conic.B * p.y + conic.D,
    y: conic.B * p.x + 2 * conic.C * p.y + conic.E,
  };
}

export function conicFromLinePair(l1: Line, l2: Line): ImplicitConic {
  return {
    A: l1.a * l2.a,
    B: l1.a * l2.b + l2.a * l1.b,
    C: l1.b * l2.b,
    D: l1.a * l2.c + l2.a * l1.c,
    E: l1.b * l2.c + l2.b * l1.c,
    F: l1.c * l2.c,
  };
}

export function normalizeConic(c: ImplicitConic): ImplicitConic {
  const norm = Math.hypot(c.A, c.B, c.C, c.D, c.E, c.F);
  if (norm < 1e-12) return c;
  return {
    A: c.A / norm,
    B: c.B / norm,
    C: c.C / norm,
    D: c.D / norm,
    E: c.E / norm,
    F: c.F / norm,
  };
}

/** Smoothly parameterizes the full pencil cos(theta)*S1 + sin(theta)*S2 for theta in [0, pi]. */
export function conicPencil(s1: ImplicitConic, s2: ImplicitConic, theta: number): ImplicitConic {
  const n1 = normalizeConic(s1);
  const n2 = normalizeConic(s2);
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  return {
    A: ct * n1.A + st * n2.A,
    B: ct * n1.B + st * n2.B,
    C: ct * n1.C + st * n2.C,
    D: ct * n1.D + st * n2.D,
    E: ct * n1.E + st * n2.E,
    F: ct * n1.F + st * n2.F,
  };
}

/** Exact center (h, k) where dS/dx = dS/dy = 0. Returns null for parabolas/parallel lines. */
export function conicCenter(c: ImplicitConic): Vec2 | null {
  const det = 4 * c.A * c.C - c.B * c.B;
  if (Math.abs(det) < 1e-9) return null;
  const x = (c.B * c.E - 2 * c.C * c.D) / det;
  const y = (c.B * c.D - 2 * c.A * c.E) / det;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
}

/**
 * Exact nine-point conic of the pencil spanned by s1 and s2:
 * det(grad(s1), grad(s2)) = 0.
 * Passes through all 3 diagonal points, all 6 side midpoints, and every center of the pencil.
 */
export function ninePointConic(s1: ImplicitConic, s2: ImplicitConic): ImplicitConic {
  const a1 = 2 * s1.A;
  const b1 = s1.B;
  const d1 = s1.D;
  const e1 = 2 * s1.C;
  const f1 = s1.E;

  const a2 = 2 * s2.A;
  const b2 = s2.B;
  const d2 = s2.D;
  const e2 = 2 * s2.C;
  const f2 = s2.E;

  // (a1 x + b1 y + d1)(b2 x + e2 y + f2) - (a2 x + b2 y + d2)(b1 x + e1 y + f1) = 0
  return normalizeConic({
    A: a1 * b2 - a2 * b1,
    B: a1 * e2 - a2 * e1, // + (b1*b2 - b2*b1) = 0
    C: b1 * e2 - b2 * e1,
    D: a1 * f2 + d1 * b2 - (a2 * f1 + d2 * b1),
    E: b1 * f2 + d1 * e2 - (b2 * f1 + d2 * e1),
    F: d1 * f2 - d2 * f1,
  });
}

export function conicDeterminant(c: ImplicitConic): number {
  const a = c.A;
  const b = c.B * 0.5;
  const d = c.D * 0.5;
  const e = c.C;
  const f = c.E * 0.5;
  const g = c.F;
  return a * (e * g - f * f) - b * (b * g - d * f) + d * (b * f - d * e);
}

export function classifyImplicitConic(c: ImplicitConic): ImplicitConicKind {
  const n = normalizeConic(c);
  const det3 = conicDeterminant(n);
  const disc = n.B * n.B - 4 * n.A * n.C;

  if (Math.abs(det3) < 1e-6) {
    if (disc >= -1e-6) return 'line-pair';
    return 'degenerate';
  }
  if (Math.abs(n.A - n.C) < 1e-5 && Math.abs(n.B) < 1e-5) return 'circle';
  if (disc < -1e-5) return 'ellipse';
  if (Math.abs(disc) <= 1e-5) return 'parabola';
  return 'hyperbola';
}

/** Exact real intersections of implicit line ax + by + c = 0 with an implicit conic. */
export function intersectLineConic(line: Line, conic: ImplicitConic): Vec2[] {
  const len = Math.hypot(line.a, line.b);
  if (len < EPS) return [];
  // Point on line closest to origin
  const px = (-line.a * line.c) / (len * len);
  const py = (-line.b * line.c) / (len * len);
  const vx = -line.b / len;
  const vy = line.a / len;

  const q2 = conic.A * vx * vx + conic.B * vx * vy + conic.C * vy * vy;
  const q1 =
    2 * conic.A * px * vx +
    conic.B * (px * vy + py * vx) +
    2 * conic.C * py * vy +
    conic.D * vx +
    conic.E * vy;
  const q0 = evalConic(conic, { x: px, y: py });

  const pts: Vec2[] = [];
  if (Math.abs(q2) < 1e-9) {
    if (Math.abs(q1) > 1e-9) {
      const t = -q0 / q1;
      pts.push({ x: px + t * vx, y: py + t * vy });
    }
    return pts;
  }

  const disc = q1 * q1 - 4 * q2 * q0;
  if (disc < -1e-8) return [];
  if (disc <= 1e-8) {
    const t = -q1 / (2 * q2);
    pts.push({ x: px + t * vx, y: py + t * vy });
    return pts;
  }
  const sd = Math.sqrt(disc);
  const t1 = (-q1 - sd) / (2 * q2);
  const t2 = (-q1 + sd) / (2 * q2);
  pts.push({ x: px + t1 * vx, y: py + t1 * vy });
  pts.push({ x: px + t2 * vx, y: py + t2 * vy });
  return pts;
}

/**
 * Computes the signed 3x3 determinant of [1, x_i + y_i, x_i*y_i] for three pairs
 * of points along a line. Returns 0 iff the three pairs lie in a projective involution.
 */
export function involutionDeterminant(pairs: Array<[number, number]>): number {
  if (pairs.length < 3) return 0;
  const [p0, p1, p2] = pairs;
  const s0 = p0[0] + p0[1];
  const m0 = p0[0] * p0[1];
  const s1 = p1[0] + p1[1];
  const m1 = p1[0] * p1[1];
  const s2 = p2[0] + p2[1];
  const m2 = p2[0] * p2[1];
  return (s1 * m2 - s2 * m1) - (s0 * m2 - s2 * m0) + (s0 * m1 - s1 * m0);
}

/**
 * Exact analytic sampler for any real conic Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0.
 * Uses 2x2 symmetric eigendecomposition to produce clean continuous curves for
 * circles, ellipses, parabolas, hyperbola branches, and degenerate line pairs.
 */
export function sampleConicBranches(
  rawConic: ImplicitConic,
  bounds: ConicBounds = { minX: -6, maxX: 6, minY: -5, maxY: 5 },
  steps = 160
): ConicBranch[] {
  const c = normalizeConic(rawConic);
  if (Math.hypot(c.A, c.B, c.C) < 1e-10) {
    // Pure linear equation Dx + Ey + F = 0
    if (Math.hypot(c.D, c.E) < 1e-10) return [];
    const seg = clipSegmentForLine({ a: c.D, b: c.E, c: c.F }, bounds);
    return seg ? [{ points: seg, closed: false }] : [];
  }

  // Diagonalize Q = [[A, B/2], [B/2, C]] via rotation angle phi
  const bHalf = c.B * 0.5;
  const phi = Math.abs(c.B) < 1e-12 ? 0 : 0.5 * Math.atan2(c.B, c.A - c.C);
  const cp = Math.cos(phi);
  const sp = Math.sin(phi);

  // Rotate coordinates: [x, y] = R(phi) [u, v]
  const lam1 = c.A * cp * cp + c.B * cp * sp + c.C * sp * sp;
  const lam2 = c.A * sp * sp - c.B * cp * sp + c.C * cp * cp;
  const d1 = c.D * cp + c.E * sp;
  const e1 = -c.D * sp + c.E * cp;
  const f1 = c.F;

  const toWorld = (u: number, v: number): Vec2 => ({
    x: u * cp - v * sp,
    y: u * sp + v * cp,
  });

  const maxSpan = Math.hypot(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY) * 1.4;
  const pad = 1.6;
  const inBounds = (p: Vec2) =>
    p.x >= bounds.minX - pad &&
    p.x <= bounds.maxX + pad &&
    p.y >= bounds.minY - pad &&
    p.y <= bounds.maxY + pad;

  const splitByBounds = (pts: Vec2[]): ConicBranch[] => {
    const out: ConicBranch[] = [];
    let current: Vec2[] = [];
    for (const p of pts) {
      if (Number.isFinite(p.x) && Number.isFinite(p.y) && inBounds(p)) {
        current.push(p);
      } else if (current.length >= 2) {
        out.push({ points: current, closed: false });
        current = [];
      } else {
        current = [];
      }
    }
    if (current.length >= 2) out.push({ points: current, closed: false });
    return out;
  };

  // Case 1: Both eigenvalues nonzero (ellipse, hyperbola, intersecting line pair)
  if (Math.abs(lam1) > 1e-6 && Math.abs(lam2) > 1e-6) {
    const u0 = -d1 / (2 * lam1);
    const v0 = -e1 / (2 * lam2);
    const rhs = -(f1 - lam1 * u0 * u0 - lam2 * v0 * v0);

    // Degenerate intersecting line pair (or single point)
    if (Math.abs(rhs) < 1e-6) {
      if (lam1 * lam2 > 0) return [];
      const slope = Math.sqrt(Math.abs(lam1 / lam2));
      const branches: ConicBranch[] = [];
      for (const sgn of [1, -1]) {
        const p1 = toWorld(u0 - maxSpan, v0 - sgn * slope * maxSpan);
        const p2 = toWorld(u0 + maxSpan, v0 + sgn * slope * maxSpan);
        branches.push(...splitByBounds(subdivideSegment(p1, p2, 48)));
      }
      return branches;
    }

    const k1 = lam1 / rhs;
    const k2 = lam2 / rhs;

    // Ellipse / circle: k1 > 0 && k2 > 0
    if (k1 > 0 && k2 > 0) {
      const a = 1 / Math.sqrt(k1);
      const b = 1 / Math.sqrt(k2);
      if (a > 60 || b > 60) {
        // Very large ellipse: sample clipped segments cleanly
        const pts: Vec2[] = [];
        const n = Math.max(steps, 320);
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * Math.PI * 2;
          pts.push(toWorld(u0 + a * Math.cos(t), v0 + b * Math.sin(t)));
        }
        return splitByBounds(pts);
      }
      const pts: Vec2[] = [];
      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        pts.push(toWorld(u0 + a * Math.cos(t), v0 + b * Math.sin(t)));
      }
      return [{ points: pts, closed: true }];
    }

    // Imaginary ellipse
    if (k1 < 0 && k2 < 0) return [];

    // Hyperbola: k1 * k2 < 0
    const uMajor = k1 > 0;
    const a = 1 / Math.sqrt(Math.abs(uMajor ? k1 : k2));
    const b = 1 / Math.sqrt(Math.abs(uMajor ? k2 : k1));
    const uMax = Math.min(4.8, Math.asinh(Math.max(1, maxSpan / Math.min(a, b))));
    const branches: ConicBranch[] = [];
    for (const sgn of [1, -1]) {
      const pts: Vec2[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = -uMax + (2 * uMax * i) / steps;
        const pMain = sgn * a * Math.cosh(t);
        const pCross = b * Math.sinh(t);
        pts.push(uMajor ? toWorld(u0 + pMain, v0 + pCross) : toWorld(u0 + pCross, v0 + pMain));
      }
      branches.push(...splitByBounds(pts));
    }
    return branches;
  }

  // Case 2: One eigenvalue is ~0 (parabola or parallel lines)
  const uZero = Math.abs(lam1) <= 1e-6;
  const lam = uZero ? lam2 : lam1;
  const linAlong = uZero ? d1 : e1;
  const linPerp = uZero ? e1 : d1;

  if (Math.abs(linAlong) < 1e-6) {
    // Parallel lines: lam*w^2 + linPerp*w + f1 = 0
    const disc = linPerp * linPerp - 4 * lam * f1;
    if (disc < -1e-6) return [];
    const sd = Math.sqrt(Math.max(0, disc));
    const roots = sd < 1e-6 ? [-linPerp / (2 * lam)] : [(-linPerp - sd) / (2 * lam), (-linPerp + sd) / (2 * lam)];
    const branches: ConicBranch[] = [];
    for (const r of roots) {
      const p1 = uZero ? toWorld(-maxSpan, r) : toWorld(r, -maxSpan);
      const p2 = uZero ? toWorld(maxSpan, r) : toWorld(r, maxSpan);
      branches.push(...splitByBounds(subdivideSegment(p1, p2, 48)));
    }
    return branches;
  }

  // Non-degenerate parabola: lam*(w + linPerp/(2*lam))^2 + linAlong*s + f1 - linPerp^2/(4*lam) = 0
  const w0 = -linPerp / (2 * lam);
  const fAdj = f1 - (linPerp * linPerp) / (4 * lam);
  const wRange = Math.max(maxSpan, 8);
  const pts: Vec2[] = [];
  for (let i = 0; i <= steps; i++) {
    const w = w0 - wRange + (2 * wRange * i) / steps;
    const s = -(lam * (w - w0) * (w - w0) + fAdj) / linAlong;
    pts.push(uZero ? toWorld(s, w) : toWorld(w, s));
  }
  return splitByBounds(pts);
}

function subdivideSegment(p: Vec2, q: Vec2, n: number): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push({ x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) });
  }
  return pts;
}

function clipSegmentForLine(line: Line, bounds: ConicBounds): Vec2[] | null {
  const hits: Vec2[] = [];
  const pushIf = (p: Vec2) => {
    if (
      p.x >= bounds.minX - 1e-6 &&
      p.x <= bounds.maxX + 1e-6 &&
      p.y >= bounds.minY - 1e-6 &&
      p.y <= bounds.maxY + 1e-6
    ) {
      hits.push(p);
    }
  };
  if (Math.abs(line.b) > 1e-9) {
    pushIf({ x: bounds.minX, y: -(line.a * bounds.minX + line.c) / line.b });
    pushIf({ x: bounds.maxX, y: -(line.a * bounds.maxX + line.c) / line.b });
  }
  if (Math.abs(line.a) > 1e-9) {
    pushIf({ x: -(line.b * bounds.minY + line.c) / line.a, y: bounds.minY });
    pushIf({ x: -(line.b * bounds.maxY + line.c) / line.a, y: bounds.maxY });
  }
  if (hits.length < 2) return null;
  return [hits[0], hits[hits.length - 1]];
}

// ---------- Exact Triangle Centers & Barycentric Circumconics ----------

export function triangleIncenter(A: Vec2, B: Vec2, C: Vec2): Vec2 {
  const a = Math.hypot(B.x - C.x, B.y - C.y);
  const b = Math.hypot(C.x - A.x, C.y - A.y);
  const c = Math.hypot(A.x - B.x, A.y - B.y);
  const sum = a + b + c;
  return {
    x: (a * A.x + b * B.x + c * C.x) / sum,
    y: (a * A.y + b * B.y + c * C.y) / sum,
  };
}

export function ninePointCircle(A: Vec2, B: Vec2, C: Vec2): Circle | null {
  return circleFromThreePoints(midpoint(A, B), midpoint(B, C), midpoint(C, A));
}

export function symmedianPoint(A: Vec2, B: Vec2, C: Vec2): Vec2 {
  const a2 = (B.x - C.x) ** 2 + (B.y - C.y) ** 2;
  const b2 = (C.x - A.x) ** 2 + (C.y - A.y) ** 2;
  const c2 = (A.x - B.x) ** 2 + (A.y - B.y) ** 2;
  const sum = a2 + b2 + c2;
  return {
    x: (a2 * A.x + b2 * B.x + c2 * C.x) / sum,
    y: (a2 * A.y + b2 * B.y + c2 * C.y) / sum,
  };
}

/**
 * First and second Fermat points (X13, X14) of triangle ABC, obtained by
 * erecting equilateral triangles outward (F+) and inward (F-) on sides BC, CA, AB.
 */
export function fermatPoints(A: Vec2, B: Vec2, C: Vec2): { outer: Vec2 | null; inner: Vec2 | null } {
  const orient = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
  const sgn = orient >= 0 ? 1 : -1;
  const sq3h = Math.sqrt(3) * 0.5;

  const apexOn = (P: Vec2, Q: Vec2, dir: number): Vec2 => {
    const mx = (P.x + Q.x) * 0.5;
    const my = (P.y + Q.y) * 0.5;
    const dx = Q.x - P.x;
    const dy = Q.y - P.y;
    // Outward normal for CCW triangle (P -> Q) is (dy, -dx)
    return {
      x: mx + dir * sq3h * dy,
      y: my - dir * sq3h * dx,
    };
  };

  const intersect = (dir: number): Vec2 | null => {
    const A1 = apexOn(B, C, dir);
    const B1 = apexOn(C, A, dir);
    const l1 = lineFromPoints(A, A1);
    const l2 = lineFromPoints(B, B1);
    if (!l1 || !l2) return null;
    const det = l1.a * l2.b - l2.a * l1.b;
    if (Math.abs(det) < EPS) return null;
    return {
      x: (l1.b * l2.c - l2.b * l1.c) / det,
      y: (l2.a * l1.c - l1.a * l2.c) / det,
    };
  };

  return { outer: intersect(sgn), inner: intersect(-sgn) };
}

/**
 * Converts a point P into unnormalized barycentric coordinates (x, y, z) w.r.t. triangle ABC.
 */
export function toBarycentric(P: Vec2, A: Vec2, B: Vec2, C: Vec2): [number, number, number] {
  const area2 = (u: Vec2, v: Vec2, w: Vec2) =>
    (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x);
  return [area2(P, B, C), area2(P, C, A), area2(P, A, B)];
}

/**
 * Converts barycentric circumconic u*yz + v*zx + w*xy = 0 into exact Cartesian ImplicitConic.
 */
export function barycentricCircumconicToCartesian(
  u: number,
  v: number,
  w: number,
  A: Vec2,
  B: Vec2,
  C: Vec2
): ImplicitConic {
  const lBC = lineFromPoints(B, C)!;
  const lCA = lineFromPoints(C, A)!;
  const lAB = lineFromPoints(A, B)!;

  // Each unnormalized barycentric coordinate is proportional to the signed area / line value.
  // Scale lines so each evaluates to 1 at its opposite vertex.
  const normL = (l: Line, opp: Vec2): Line => {
    const val = l.a * opp.x + l.b * opp.y + l.c;
    return { a: l.a / val, b: l.b / val, c: l.c / val };
  };
  const xL = normL(lBC, A);
  const yL = normL(lCA, B);
  const zL = normL(lAB, C);

  const pYZ = conicFromLinePair(yL, zL);
  const pZX = conicFromLinePair(zL, xL);
  const pXY = conicFromLinePair(xL, yL);

  return normalizeConic({
    A: u * pYZ.A + v * pZX.A + w * pXY.A,
    B: u * pYZ.B + v * pZX.B + w * pXY.B,
    C: u * pYZ.C + v * pZX.C + w * pXY.C,
    D: u * pYZ.D + v * pZX.D + w * pXY.D,
    E: u * pYZ.E + v * pZX.E + w * pXY.E,
    F: u * pYZ.F + v * pZX.F + w * pXY.F,
  });
}

/**
 * Exact circumconic obtained as the isogonal conjugate of line (P1, P2) w.r.t. triangle ABC.
 * Line in barycentrics: p*x + q*y + r*z = 0 maps to (p*a^2)*yz + (q*b^2)*zx + (r*c^2)*xy = 0.
 */
export function isogonalConjugateLineToConic(
  p1: Vec2,
  p2: Vec2,
  A: Vec2,
  B: Vec2,
  C: Vec2
): ImplicitConic {
  const [x1, y1, z1] = toBarycentric(p1, A, B, C);
  const [x2, y2, z2] = toBarycentric(p2, A, B, C);
  // Line coefficients (p, q, r) = (x1, y1, z1) x (x2, y2, z2)
  const p = y1 * z2 - z1 * y2;
  const q = z1 * x2 - x1 * z2;
  const r = x1 * y2 - y1 * x2;

  const a2 = (B.x - C.x) ** 2 + (B.y - C.y) ** 2;
  const b2 = (C.x - A.x) ** 2 + (C.y - A.y) ** 2;
  const c2 = (A.x - B.x) ** 2 + (A.y - B.y) ** 2;

  return barycentricCircumconicToCartesian(p * a2, q * b2, r * c2, A, B, C);
}

/** Helper to safely compute the orthocenter of ABC without throwing on near-collinear points. */
export function safeOrthocenter(A: Vec2, B: Vec2, C: Vec2): Vec2 | null {
  return orthocenter(A, B, C);
}
