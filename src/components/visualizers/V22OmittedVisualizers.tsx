import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  circleFromThreePoints,
  clamp,
  dist,
  footOfPerpendicular,
  formatNum,
  lineFromPoints,
  midpoint,
  orthocenter,
  reflectAcrossLine,
  type Circle,
  type Line,
  type Vec2,
} from '../../lib/geometry';
import {
  barycentricCircumconicToCartesian,
  conicCenter,
  fermatPoints,
  isogonalConjugateLineToConic,
  ninePointCircle,
  symmedianPoint,
  triangleIncenter,
} from '../../lib/implicitConic';
import { samplePolyline, worldToScreen } from '../../lib/viewport';
import { useSvgDrag } from '../../hooks/useSvgDrag';
import type { VisualizerProps } from '../../types/conics';
import {
  DraftingSvg,
  DraggableHandle,
  PALETTE,
  PointDot,
  RightAngleMark,
  SvgCircle,
  SvgConic,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

/** Helper: draw a closed or open sampled curve in world coordinates */
function SampledCurve({
  points,
  stroke = PALETTE.primary,
  strokeWidth = 2.2,
  dash,
  closed = false,
}: {
  points: Vec2[];
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  closed?: boolean;
}) {
  if (points.length < 2) return null;
  const raw = samplePolyline(points);
  const d = closed && raw ? `${raw} Z` : raw;
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Helper: compute circumconic image of a line under isogonal conjugation in ABC */
function isogonalConjugatePoint(P: Vec2, A: Vec2, B: Vec2, C: Vec2): Vec2 | null {
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x));
  if (area2 < 1e-6) return null;
  const signedArea = (p: Vec2, q: Vec2, r: Vec2) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const u = signedArea(P, B, C);
  const v = signedArea(P, C, A);
  const w = signedArea(P, A, B);
  if (Math.abs(u) < 1e-3 || Math.abs(v) < 1e-3 || Math.abs(w) < 1e-3) return null;
  const iu = (a * a) / u;
  const iv = (b * b) / v;
  const iw = (c * c) / w;
  const s = iu + iv + iw;
  if (Math.abs(s) < 1e-4) return null;
  return {
    x: (iu * A.x + iv * B.x + iw * C.x) / s,
    y: (iu * A.y + iv * B.y + iw * C.y) / s,
  };
}

/** Helper: sample points of a centered ellipse in world coords */
function sampleEllipse(a: number, b: number, n = 120): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    pts.push({ x: a * Math.cos(t), y: b * Math.sin(t) });
  }
  return pts;
}

/** Helper: exact intersections of a line through P with direction dir and x²/a² + y²/b² = 1 */
function intersectLineEllipse(P: Vec2, dir: Vec2, a: number, b: number): [Vec2, Vec2] | null {
  const qa = (dir.x * dir.x) / (a * a) + (dir.y * dir.y) / (b * b);
  const qb = 2 * ((P.x * dir.x) / (a * a) + (P.y * dir.y) / (b * b));
  const qc = (P.x * P.x) / (a * a) + (P.y * P.y) / (b * b) - 1;
  const disc = qb * qb - 4 * qa * qc;
  if (disc < 0 || qa < 1e-9) return null;
  const s = Math.sqrt(disc);
  const t1 = (-qb - s) / (2 * qa);
  const t2 = (-qb + s) / (2 * qa);
  return [
    { x: P.x + t1 * dir.x, y: P.y + t1 * dir.y },
    { x: P.x + t2 * dir.x, y: P.y + t2 * dir.y },
  ];
}

// 1. Parametrization Toolkit
export function ParametrizationToolkitVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [curve, setCurve] = useState<'parabola' | 'ellipse' | 'hyperbola' | 'rect'>('ellipse');
  const [param, setParam] = useState(0.8);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setCurve('ellipse');
    setParam(0.8);
  }, [resetToken]);

  const data = useMemo(() => {
    let curves: Vec2[][] = [];
    let P: Vec2 = { x: 0, y: 0 };
    let tangent: Line | null = null;
    let eq = '';
    if (curve === 'parabola') {
      const a = 0.85;
      const t = param * 1.1;
      P = { x: a * t * t - 2.2, y: 2 * a * t };
      tangent = { a: 1, b: -t, c: a * t * t + 2.2 };
      const pts: Vec2[] = [];
      for (let s = -2.1; s <= 2.1; s += 0.06) pts.push({ x: a * s * s - 2.2, y: 2 * a * s });
      curves = [pts];
      eq = '(a·t^2, 2a·t)';
    } else if (curve === 'ellipse') {
      const a = 2.8;
      const b = 1.75;
      P = { x: a * Math.cos(param), y: b * Math.sin(param) };
      tangent = { a: P.x / (a * a), b: P.y / (b * b), c: -1 };
      curves = [sampleEllipse(a, b, 120)];
      eq = '(a·cos(theta), b·sin(theta))';
    } else if (curve === 'hyperbola') {
      const a = 1.5;
      const b = 1.2;
      const th = Math.max(-1.05, Math.min(1.05, param * 0.65));
      P = { x: a / Math.cos(th), y: b * Math.tan(th) };
      tangent = { a: P.x / (a * a), b: -P.y / (b * b), c: -1 };
      const br1: Vec2[] = [];
      const br2: Vec2[] = [];
      for (let s = -1.15; s <= 1.15; s += 0.05) {
        br1.push({ x: a / Math.cos(s), y: b * Math.tan(s) });
        br2.push({ x: -a / Math.cos(s), y: b * Math.tan(s) });
      }
      curves = [br1, br2];
      eq = '(a·sec(theta), b·tan(theta))';
    } else {
      const k = 1.5;
      const t = Math.max(0.45, Math.min(2.6, Math.abs(param) + 0.5));
      P = { x: k * t * 0.75, y: k / t * 0.75 };
      const px = k * t * 0.75;
      const py = (k / t) * 0.75;
      tangent = { a: 1 / t, b: t, c: -2 * (px / t + py * t) * 0.5 };
      const br1: Vec2[] = [];
      const br2: Vec2[] = [];
      for (let s = 0.35; s <= 3.0; s += 0.06) {
        br1.push({ x: k * s * 0.75, y: (k / s) * 0.75 });
        br2.push({ x: -k * s * 0.75, y: -(k / s) * 0.75 });
      }
      curves = [br1, br2];
      eq = '(k·t, k/t)';
    }
    return { curves, P, tangent, eq };
  }, [curve, param]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Switch curve family and slide parameter to inspect rational coordinates and tangent',
      equation: data.eq,
      readouts: [
        { label: 'P(x, y)', value: `(${formatNum(data.P.x, 2)}, ${formatNum(data.P.y, 2)})` },
      ],
      controls: [
        {
          type: 'choice',
          id: 'param-curve',
          label: 'Curve',
          value: curve,
          options: [
            { value: 'parabola', label: 'Parabola' },
            { value: 'ellipse', label: 'Ellipse' },
            { value: 'hyperbola', label: 'Hyperbola' },
            { value: 'rect', label: 'xy = k^2' },
          ],
          onChange: (v) => setCurve(v as typeof curve),
        },
        {
          type: 'slider',
          id: 'param-t',
          label: 'Parameter t / theta',
          min: -1.6,
          max: 2.2,
          step: 0.05,
          value: param,
          onChange: setParam,
        },
      ],
    });
  }, [curve, param, data.P.x, data.P.y, data.eq, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Parametric curve and tangent visualizer">
      {data.curves.map((pts, i) => (
        <SampledCurve key={i} points={pts} closed={curve === 'ellipse'} />
      ))}
      <SvgLine line={data.tangent} stroke={PALETTE.accent} strokeWidth={1.6} />
      <PointDot at={data.P} label="P" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 2. General Conic Equation & Discriminant Classification
export function GeneralConicClassificationVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [B, setB] = useState(0);
  const [C, setC] = useState(1.6);
  const A = 1;
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setB(0);
    setC(1.6);
  }, [resetToken]);

  const data = useMemo(() => {
    const disc = B * B - 4 * A * C;
    const isCircle = Math.abs(A - C) < 0.08 && Math.abs(B) < 0.08;
    const isRect = Math.abs(A + C) < 0.08;
    const kind = isCircle
      ? 'Circle'
      : Math.abs(disc) < 0.14
        ? 'Parabola'
        : disc < 0
          ? 'Ellipse'
          : isRect
            ? 'Rect. Hyperbola'
            : 'Hyperbola';

    // Diagonalize A x² + B xy + C y² = 3 via rotation angle phi
    const phi = Math.abs(B) < 1e-6 && Math.abs(A - C) < 1e-6 ? 0 : 0.5 * Math.atan2(B, A - C);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const l1 = A * cosP * cosP + B * cosP * sinP + C * sinP * sinP;
    const l2 = A * sinP * sinP - B * cosP * sinP + C * cosP * cosP;
    const R = 3;

    const toWorld = (u: number, v: number): Vec2 => ({
      x: u * cosP - v * sinP,
      y: u * sinP + v * cosP,
    });

    const segments: { pts: Vec2[]; closed: boolean }[] = [];
    if (l1 > 0.08 && l2 > 0.08) {
      const a = Math.sqrt(R / l1);
      const b = Math.sqrt(R / l2);
      const pts: Vec2[] = [];
      for (let i = 0; i < 120; i++) {
        const t = (i / 120) * Math.PI * 2;
        pts.push(toWorld(a * Math.cos(t), b * Math.sin(t)));
      }
      segments.push({ pts, closed: true });
    } else if (l1 > 0.08 && l2 < -0.08) {
      const a = Math.sqrt(R / l1);
      const b = Math.sqrt(R / -l2);
      const b1: Vec2[] = [];
      const b2: Vec2[] = [];
      for (let s = -1.25; s <= 1.25; s += 0.05) {
        b1.push(toWorld(a * Math.cosh(s), b * Math.sinh(s)));
        b2.push(toWorld(-a * Math.cosh(s), b * Math.sinh(s)));
      }
      segments.push({ pts: b1, closed: false }, { pts: b2, closed: false });
    } else if (l1 < -0.08 && l2 > 0.08) {
      const a = Math.sqrt(R / -l1);
      const b = Math.sqrt(R / l2);
      const b1: Vec2[] = [];
      const b2: Vec2[] = [];
      for (let s = -1.25; s <= 1.25; s += 0.05) {
        b1.push(toWorld(a * Math.sinh(s), b * Math.cosh(s)));
        b2.push(toWorld(a * Math.sinh(s), -b * Math.cosh(s)));
      }
      segments.push({ pts: b1, closed: false }, { pts: b2, closed: false });
    } else {
      // Near parabola: show A x² + B xy + C y² = x (shifted quadratic) for clarity
      const pts: Vec2[] = [];
      if (Math.abs(l1) <= Math.abs(l2)) {
        const k = Math.max(0.25, Math.abs(l2));
        for (let v = -2.8; v <= 2.8; v += 0.08) {
          pts.push(toWorld((k * v * v) / 3 - 1.5, v));
        }
      } else {
        const k = Math.max(0.25, Math.abs(l1));
        for (let u = -2.8; u <= 2.8; u += 0.08) {
          pts.push(toWorld(u, (k * u * u) / 3 - 1.5));
        }
      }
      segments.push({ pts, closed: false });
    }

    return { disc, kind, segments };
  }, [B, C]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Vary B (cross term) and C to sweep through circle, ellipse, parabola, and hyperbola',
      equation: `B^2 - 4AC = ${formatNum(data.disc, 2)}`,
      readouts: [
        { label: 'Type', value: data.kind },
        { label: 'A + C', value: formatNum(A + C, 2) },
      ],
      controls: [
        { type: 'slider', id: 'coeff-b', label: 'Cross-term B', min: -3, max: 3, step: 0.1, value: B, onChange: setB },
        { type: 'slider', id: 'coeff-c', label: 'Coeff C (A = 1)', min: -2, max: 3, step: 0.1, value: C, onChange: setC },
      ],
    });
  }, [B, C, data.disc, data.kind, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="General conic quadratic classification">
      {data.segments.map((seg, i) => (
        <SampledCurve key={i} points={seg.pts} closed={seg.closed} stroke={PALETTE.primary} />
      ))}
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.muted} r={3.5} />
    </DraftingSvg>
  );
}

// 3. Newton's Theorem: Power of a Point for Conics
export function NewtonPowerConicVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [px, setPx] = useState(0.5);
  const [py, setPy] = useState(0.35);
  const a = 2.9;
  const b = 1.85;
  const dir1: Vec2 = useMemo(() => ({ x: 1, y: 0.35 }), []);
  const dir2: Vec2 = useMemo(() => ({ x: -0.45, y: 1 }), []);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setPx(0.5);
    setPy(0.35);
  }, [resetToken]);

  const data = useMemo(() => {
    const P = { x: px, y: py };
    const chord1 = intersectLineEllipse(P, dir1, a, b);
    const chord2 = intersectLineEllipse(P, dir2, a, b);
    const p1 = chord1 ? dist(P, chord1[0]) * dist(P, chord1[1]) : 0;
    const p2 = chord2 ? dist(P, chord2[0]) * dist(P, chord2[1]) : 1;
    const ratio = p2 > 1e-6 ? p1 / p2 : 0;
    const ellipse = sampleEllipse(a, b, 120);
    return { P, chord1, chord2, ratio, ellipse };
  }, [px, py, dir1, dir2]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move P — with fixed chord directions, the ratio PA·PB / (PC·PD) never changes',
      equation: 'PA·PB / (PC·PD) = d1^2 / d2^2',
      readouts: [{ label: 'Ratio', value: formatNum(data.ratio, 3) }],
      controls: [
        { type: 'slider', id: 'newton-x', label: 'Point P x', min: -1.6, max: 1.6, step: 0.05, value: px, onChange: setPx },
        { type: 'slider', id: 'newton-y', label: 'Point P y', min: -1.0, max: 1.0, step: 0.05, value: py, onChange: setPy },
      ],
    });
  }, [px, py, data.ratio, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Newton power of a point ratio on an ellipse">
      <SampledCurve points={data.ellipse} closed />
      {data.chord1 && (
        <>
          <SvgSegment p={data.chord1[0]} q={data.chord1[1]} stroke={PALETTE.accent} strokeWidth={1.8} />
          <PointDot at={data.chord1[0]} label="A" color={PALETTE.accent} />
          <PointDot at={data.chord1[1]} label="B" color={PALETTE.accent} />
        </>
      )}
      {data.chord2 && (
        <>
          <SvgSegment p={data.chord2[0]} q={data.chord2[1]} stroke={PALETTE.secondary} strokeWidth={1.8} />
          <PointDot at={data.chord2[0]} label="C" color={PALETTE.secondary} />
          <PointDot at={data.chord2[1]} label="D" color={PALETTE.secondary} />
        </>
      )}
      <PointDot at={data.P} label="P" color={PALETTE.ink} r={5} />
    </DraftingSvg>
  );
}

// 4. Projective Normalization (Ellipse -> Circle, line -> infinity)
export function ProjectiveNormalizationVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [morph, setMorph] = useState(0);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setMorph(0);
  }, [resetToken]);

  const data = useMemo(() => {
    const a = 2.9 * (1 - morph) + 2.0 * morph;
    const b = 1.65 * (1 - morph) + 2.0 * morph;
    const pts = sampleEllipse(a, b, 120);
    const lInfY = -2.4 - morph * 3.8;
    const chordAngles = [0.4, 1.8, 3.1, 4.9];
    const verts = chordAngles.map((t) => ({ x: a * Math.cos(t), y: b * Math.sin(t) }));
    const crossLine: Line = { a: 0, b: 1, c: -lInfY };
    return { pts, verts, crossLine, a, b };
  }, [morph]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide morph parameter to send the external line to infinity and normalize the conic to a circle',
      equation: '(A, B; C, D) = invariant',
      readouts: [{ label: 'b / a', value: formatNum(data.b / data.a, 2) }],
      controls: [
        { type: 'slider', id: 'proj-morph', label: 'Normalization morph', min: 0, max: 1, step: 0.02, value: morph, onChange: setMorph },
      ],
    });
  }, [morph, data.a, data.b, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Projective normalization of conic to circle">
      <SampledCurve points={data.pts} closed />
      <SvgPolygon points={data.verts} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <SvgSegment p={data.verts[0]} q={data.verts[2]} stroke={PALETTE.accent} strokeWidth={1.3} dash="4 4" />
      <SvgSegment p={data.verts[1]} q={data.verts[3]} stroke={PALETTE.accent} strokeWidth={1.3} dash="4 4" />
      <SvgLine line={data.crossLine} stroke={PALETTE.amber} strokeWidth={1.8} dash="6 4" />
      {data.verts.map((v, i) => (
        <PointDot key={i} at={v} label={['A', 'B', 'C', 'D'][i]} color={PALETTE.primary} />
      ))}
    </DraftingSvg>
  );
}

// 5. Polar Reciprocation about a Circle Centered at Focus F
export function PolarReciprocationFocusVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [distFK, setDistFK] = useState(0.95);
  const rho = 1.45;
  const Rinv = 1.75;
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setDistFK(0.95);
  }, [resetToken]);

  const data = useMemo(() => {
    const F: Vec2 = { x: 0, y: 0 };
    const K: Vec2 = { x: -distFK, y: 0 };
    const ecc = distFK / rho;
    const kind = Math.abs(ecc - 1) < 0.05 ? 'Parabola' : ecc < 1 ? 'Ellipse' : 'Hyperbola';
    // Dual points = poles of tangent lines of circle (K, rho) wrt circle (F, Rinv)
    const dualPts: Vec2[] = [];
    for (let i = 0; i < 120; i++) {
      const th = (i / 120) * Math.PI * 2;
      const d = rho + distFK * Math.cos(th); // signed distance from F to tangent line
      if (Math.abs(d) > 0.25) {
        const rr = (Rinv * Rinv) / d;
        const px = rr * Math.cos(th);
        const py = rr * Math.sin(th);
        if (Math.abs(px) < 5.5 && Math.abs(py) < 4.5) dualPts.push({ x: px, y: py });
      }
    }
    const baseCircle: Circle = { cx: K.x, cy: K.y, r: rho };
    const recCircle: Circle = { cx: F.x, cy: F.y, r: Rinv };
    return { F, K, ecc, kind, dualPts, baseCircle, recCircle };
  }, [distFK]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move center K relative to focus F — reciprocating circle (K, rho) produces a conic with e = FK / rho',
      equation: 'e = FK / rho',
      readouts: [
        { label: 'e', value: formatNum(data.ecc, 2) },
        { label: 'Dual conic', value: data.kind },
      ],
      controls: [
        { type: 'slider', id: 'recip-fk', label: 'Distance FK', min: 0.1, max: 2.3, step: 0.05, value: distFK, onChange: setDistFK },
      ],
    });
  }, [distFK, data.ecc, data.kind, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Polar reciprocation mapping circle to conic">
      <SvgCircle circle={data.recCircle} stroke={PALETTE.muted} strokeWidth={1.3} dash="5 4" />
      <SvgCircle circle={data.baseCircle} stroke={PALETTE.secondary} strokeWidth={1.8} />
      {data.dualPts.map((pt, i) => {
        const s = worldToScreen(pt);
        return <circle key={i} cx={s.x} cy={s.y} r={2} fill={PALETTE.primary} />;
      })}
      <PointDot at={data.F} label="F" color={PALETTE.accent} r={4.5} />
      <PointDot at={data.K} label="K" color={PALETTE.secondary} r={4} />
    </DraftingSvg>
  );
}

// 6. Named Circumconics: Steiner, Jerabek, Kiepert, Feuerbach
type NamedCircumconicKind = 'steiner' | 'jerabek' | 'kiepert' | 'feuerbach';

const NAMED_CIRCUM_DEFAULT = {
  A: { x: -1.1, y: 2.3 },
  B: { x: -2.6, y: -1.4 },
  C: { x: 2.7, y: -1.4 },
};

export function NamedCircumconicsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [kind, setKind] = useState<NamedCircumconicKind>('kiepert');
  const [verts, setVerts] = useState(NAMED_CIRCUM_DEFAULT);

  useEffect(() => {
    setKind('kiepert');
    setVerts(NAMED_CIRCUM_DEFAULT);
  }, [resetToken]);

  const handleDrag = useCallback((id: string, p: Vec2) => {
    const clamped = { x: clamp(p.x, -4.3, 4.3), y: clamp(p.y, -3.1, 3.1) };
    if (id === 'A' || id === 'B' || id === 'C') {
      setVerts((prev) => ({ ...prev, [id]: clamped }));
    }
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(handleDrag);

  const { A, B, C } = verts;

  const data = useMemo(() => {
    const cc = circleFromThreePoints(A, B, C);
    const npc = ninePointCircle(A, B, C);
    const O: Vec2 | null = cc ? { x: cc.cx, y: cc.cy } : null;
    const H = orthocenter(A, B, C);
    const G: Vec2 = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const I = triangleIncenter(A, B, C);
    const K = symmedianPoint(A, B, C);
    const fermat = fermatPoints(A, B, C);

    let conic = null;
    if (kind === 'steiner') {
      conic = barycentricCircumconicToCartesian(1, 1, 1, A, B, C);
    } else if (kind === 'jerabek' && O && H) {
      conic = isogonalConjugateLineToConic(O, H, A, B, C);
    } else if (kind === 'kiepert' && O) {
      conic = isogonalConjugateLineToConic(O, K, A, B, C);
    } else if (kind === 'feuerbach' && O) {
      conic = isogonalConjugateLineToConic(O, I, A, B, C);
    }

    const center = conic ? conicCenter(conic) : null;
    const onNpcError =
      npc && center ? Math.abs(dist(center, { x: npc.cx, y: npc.cy }) - npc.r) : null;

    return { O, H, G, I, K, fermat, cc, npc, conic, center, onNpcError };
  }, [A, B, C, kind]);

  useEffect(() => {
    const eqMap: Record<NamedCircumconicKind, string> = {
      steiner: 'yz + zx + xy = 0 (center G)',
      jerabek: 'g(OH) ∋ A, B, C, H, O, K',
      kiepert: 'g(OK) ∋ A, B, C, G, H, F+, F-',
      feuerbach: 'g(OI) ∋ A, B, C, H, I, Ge, Na',
    };
    const hintMap: Record<NamedCircumconicKind, string> = {
      steiner: 'Drag A, B, C — the minimum-area circumellipse is centered at the centroid G',
      jerabek: 'Isogonal conjugate of the Euler line OH — rectangular hyperbola centered on the nine-point circle',
      kiepert: 'Isogonal conjugate of the Brocard axis OK — passes through A, B, C, G, H, and both Fermat points F+, F-',
      feuerbach: 'Isogonal conjugate of line OI — its center on the nine-point circle is the Feuerbach point Fe',
    };
    onStateChange?.({
      hint: hintMap[kind],
      equation: eqMap[kind],
      readouts: [
        { label: 'Circumconic', value: kind.charAt(0).toUpperCase() + kind.slice(1) },
        {
          label: kind === 'steiner' ? 'Center = G' : 'Center on 9-pt circle',
          value:
            kind === 'steiner'
              ? 'exact'
              : data.onNpcError === null
                ? '—'
                : `Δ = ${formatNum(data.onNpcError, 4)}`,
        },
      ],
      controls: [
        {
          type: 'choice',
          id: 'named-circ',
          label: 'Conic',
          value: kind,
          options: [
            { value: 'steiner', label: 'Steiner' },
            { value: 'jerabek', label: 'Jerabek' },
            { value: 'kiepert', label: 'Kiepert' },
            { value: 'feuerbach', label: 'Feuerbach' },
          ],
          onChange: (v) => setKind(v as NamedCircumconicKind),
        },
      ],
    });
  }, [data.onNpcError, kind, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Named triangle circumconics: Steiner, Jerabek, Kiepert, and Feuerbach"
    >
      <SvgCircle circle={data.cc!} stroke={PALETTE.grid} strokeWidth={1.2} />
      {kind !== 'steiner' && data.npc && (
        <SvgCircle circle={data.npc} stroke={PALETTE.secondary} strokeWidth={1.3} dash="5 4" />
      )}
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.7} />

      <SvgConic conic={data.conic} stroke={PALETTE.primary} strokeWidth={2.3} />

      {/* Conjugate line (subtle dashed reference) */}
      {kind === 'jerabek' && data.O && data.H && (
        <SvgLine line={lineFromPoints(data.O, data.H)} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />
      )}
      {kind === 'kiepert' && data.O && (
        <SvgLine line={lineFromPoints(data.O, data.K)} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />
      )}
      {kind === 'feuerbach' && data.O && (
        <SvgLine line={lineFromPoints(data.O, data.I)} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />
      )}

      {data.center && (
        <PointDot
          at={data.center}
          label={kind === 'feuerbach' ? 'Fe' : 'Center'}
          color={PALETTE.secondary}
          r={4.8}
        />
      )}
      {kind !== 'steiner' && <PointDot at={data.H} label="H" color={PALETTE.accent} />}
      {(kind === 'steiner' || kind === 'kiepert') && (
        <PointDot at={data.G} label="G" color={PALETTE.secondary} />
      )}
      {kind === 'jerabek' && (
        <>
          <PointDot at={data.O} label="O" color={PALETTE.muted} r={4} />
          <PointDot at={data.K} label="K" color={PALETTE.amber} r={4} />
        </>
      )}
      {kind === 'kiepert' && (
        <>
          <PointDot at={data.fermat.outer} label="F+" color={PALETTE.amber} r={4.5} />
          <PointDot at={data.fermat.inner} label="F-" color={PALETTE.amber} r={4.5} />
        </>
      )}
      {kind === 'feuerbach' && <PointDot at={data.I} label="I" color={PALETTE.amber} r={4.5} />}

      <DraggableHandle at={A} label="A" color={PALETTE.ink} onPointerDown={startDrag('A')} />
      <DraggableHandle at={B} label="B" color={PALETTE.ink} onPointerDown={startDrag('B')} />
      <DraggableHandle at={C} label="C" color={PALETTE.ink} onPointerDown={startDrag('C')} />
    </DraftingSvg>
  );
}

// 7. Named Inconics: Steiner, Mandart
export function NamedInconicsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [kind, setKind] = useState<'steiner' | 'mandart'>('steiner');
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setKind('steiner');
  }, [resetToken]);

  const data = useMemo(() => {
    const A: Vec2 = { x: -0.9, y: 2.3 };
    const B: Vec2 = { x: -2.8, y: -1.6 };
    const C: Vec2 = { x: 2.9, y: -1.6 };
    const G: Vec2 = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const mA = midpoint(B, C);
    const mB = midpoint(C, A);
    const mC = midpoint(A, B);

    const a = dist(B, C);
    const b = dist(C, A);
    const c = dist(A, B);
    const s = (a + b + c) * 0.5;

    // Tangency points for Steiner (midpoints) vs Mandart (extouch points)
    const tA =
      kind === 'steiner'
        ? mA
        : {
            x: B.x + ((s - c) / a) * (C.x - B.x),
            y: B.y + ((s - c) / a) * (C.y - B.y),
          };
    const tB =
      kind === 'steiner'
        ? mB
        : {
            x: C.x + ((s - a) / b) * (A.x - C.x),
            y: C.y + ((s - a) / b) * (A.y - C.y),
          };
    const tC =
      kind === 'steiner'
        ? mC
        : {
            x: A.x + ((s - b) / c) * (B.x - A.x),
            y: A.y + ((s - b) / c) * (B.y - A.y),
          };

    // Exact inconic parametrization: alpha + beta + gamma = 0 -> (x, y, z) = (alpha^2/u, beta^2/v, gamma^2/w)
    const u = kind === 'steiner' ? 1 : 1 / (s - a);
    const v = kind === 'steiner' ? 1 : 1 / (s - b);
    const w = kind === 'steiner' ? 1 : 1 / (s - c);
    const pts: Vec2[] = [];
    const invSqrt2 = 1 / Math.SQRT2;
    const invSqrt6 = 1 / Math.sqrt(6);
    for (let i = 0; i < 160; i++) {
      const th = (i / 160) * Math.PI * 2;
      const cT = Math.cos(th);
      const sT = Math.sin(th);
      const al = cT * invSqrt2 + sT * invSqrt6;
      const be = -cT * invSqrt2 + sT * invSqrt6;
      const ga = -2 * sT * invSqrt6;
      const bx = (al * al) / u;
      const by = (be * be) / v;
      const bz = (ga * ga) / w;
      const sum = bx + by + bz;
      pts.push({
        x: (bx * A.x + by * B.x + bz * C.x) / sum,
        y: (bx * A.y + by * B.y + bz * C.y) / sum,
      });
    }
    // Exact center (Steiner = G; Mandart = mittenpunkt weighted by s-a, s-b, s-c)
    const center =
      kind === 'steiner'
        ? G
        : {
            x: (a * (s - a) * A.x + b * (s - b) * B.x + c * (s - c) * C.x) /
              (a * (s - a) + b * (s - b) + c * (s - c)),
            y: (a * (s - a) * A.y + b * (s - b) * B.y + c * (s - c) * C.y) /
              (a * (s - a) + b * (s - b) + c * (s - c)),
          };

    return { A, B, C, tA, tB, tC, center, pts };
  }, [kind]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Compare the Steiner inellipse (midpoint tangencies, center G) with the Mandart inellipse (extouch points)',
      equation: kind === 'steiner' ? 'Area = pi / (3√3) · [ABC]' : 'Center = Mittenpunkt',
      readouts: [{ label: 'Inconic', value: kind }],
      controls: [
        {
          type: 'choice',
          id: 'named-incon',
          label: 'Inconic',
          value: kind,
          options: [
            { value: 'steiner', label: 'Steiner' },
            { value: 'mandart', label: 'Mandart' },
          ],
          onChange: (v) => setKind(v as typeof kind),
        },
      ],
    });
  }, [kind, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Named triangle inconics">
      <SvgPolygon points={[data.A, data.B, data.C]} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SampledCurve points={data.pts} closed stroke={PALETTE.primary} />
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.C} label="C" />
      <PointDot at={data.tA} color={PALETTE.secondary} r={3.5} />
      <PointDot at={data.tB} color={PALETTE.secondary} r={3.5} />
      <PointDot at={data.tC} color={PALETTE.secondary} r={3.5} />
      <PointDot at={data.center} label={kind === 'steiner' ? 'G' : 'Mi'} color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}

// 8. Unified Focal Reflection Circle & Pedal Circle
export function FocalReflectionUnifiedVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [theta, setTheta] = useState(0.95);
  const a = 2.6;
  const b = 1.65;
  const c = Math.sqrt(a * a - b * b);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setTheta(0.95);
  }, [resetToken]);

  const data = useMemo(() => {
    const F1: Vec2 = { x: -c, y: 0 };
    const F2: Vec2 = { x: c, y: 0 };
    const P: Vec2 = { x: a * Math.cos(theta), y: b * Math.sin(theta) };
    const tangent: Line = { a: P.x / (a * a), b: P.y / (b * b), c: -1 };
    const foot = footOfPerpendicular(F1, tangent);
    const refl = reflectAcrossLine(F1, tangent);
    const ellipse = sampleEllipse(a, b, 120);
    const auxCircle: Circle = { cx: 0, cy: 0, r: a };
    const reflCircle: Circle = { cx: F2.x, cy: F2.y, r: 2 * a };
    return { F1, F2, P, tangent, foot, refl, ellipse, auxCircle, reflCircle };
  }, [theta, a, b, c]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide P along the ellipse — F1 reflects onto circle (F2, 2a) and its pedal foot traces the auxiliary circle',
      equation: 'F2F1′ = 2a,  OH = a',
      readouts: [
        { label: 'F2F1′', value: formatNum(dist(data.F2, data.refl), 2) },
        { label: 'OH', value: formatNum(dist({ x: 0, y: 0 }, data.foot), 2) },
      ],
      controls: [
        { type: 'slider', id: 'fref-th', label: 'Point angle theta', min: 0, max: 6.28, step: 0.04, value: theta, onChange: setTheta },
      ],
    });
  }, [theta, data.F2, data.refl, data.foot, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Unified focal reflection circle and auxiliary pedal circle">
      <SvgCircle circle={data.reflCircle} stroke={PALETTE.secondary} strokeWidth={1.3} dash="6 4" />
      <SvgCircle circle={data.auxCircle} stroke={PALETTE.amber} strokeWidth={1.4} dash="4 4" />
      <SampledCurve points={data.ellipse} closed />
      <SvgLine line={data.tangent} stroke={PALETTE.ink} strokeWidth={1.5} />
      <SvgSegment p={data.F1} q={data.refl} stroke={PALETTE.accent} strokeWidth={1.3} dash="4 3" />
      <SvgSegment p={data.F2} q={data.refl} stroke={PALETTE.secondary} strokeWidth={1.4} />
      <RightAngleMark vertex={data.foot} dirA={{ x: data.F1.x - data.foot.x, y: data.F1.y - data.foot.y }} dirB={{ x: data.P.x - data.foot.x, y: data.P.y - data.foot.y }} />
      <PointDot at={data.F1} label="F1" color={PALETTE.accent} />
      <PointDot at={data.F2} label="F2" color={PALETTE.secondary} />
      <PointDot at={data.P} label="P" color={PALETTE.primary} r={4.5} />
      <PointDot at={data.foot} label="H" color={PALETTE.amber} r={4} />
      <PointDot at={data.refl} label="F1′" color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}
