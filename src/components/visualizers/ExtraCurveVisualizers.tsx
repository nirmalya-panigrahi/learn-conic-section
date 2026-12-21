import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  circleFromThreePoints,
  clamp,
  dist,
  ellipsePoint,
  formatNum,
  lineFromPoints,
  midpoint,
  orthocenter,
  parabolaPoint,
  parabolaTangentLine,
  type Circle,
  type Vec2,
} from '../../lib/geometry';
import { samplePolyline, worldRadiusToScreen, worldToScreen } from '../../lib/viewport';
import { useSvgDrag } from '../../hooks/useSvgDrag';
import type { VisualizerProps } from '../../types/conics';
import {
  DraftingSvg,
  DraggableHandle,
  PALETTE,
  PointDot,
  RightAngleMark,
  SvgCircle,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

// 1. Monge-d'Alembert Theorem and Centers of Similitude
export function MongeDalembertVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [r1, setR1] = useState(1.25);
  const [r2, setR2] = useState(0.8);
  const [r3, setR3] = useState(0.45);
  const c1: Circle = useMemo(() => ({ cx: -2.6, cy: -0.7, r: r1 }), [r1]);
  const c2: Circle = useMemo(() => ({ cx: 0.4, cy: 1.0, r: r2 }), [r2]);
  const c3: Circle = useMemo(() => ({ cx: 2.3, cy: -0.6, r: r3 }), [r3]);

  useEffect(() => {
    setR1(1.25);
    setR2(0.8);
    setR3(0.45);
  }, [resetToken]);

  const extSim = (a: Circle, b: Circle): Vec2 | null => {
    if (Math.abs(a.r - b.r) < 0.04) return null;
    return {
      x: (a.r * b.cx - b.r * a.cx) / (a.r - b.r),
      y: (a.r * b.cy - b.r * a.cy) / (a.r - b.r),
    };
  };

  const S12 = extSim(c1, c2);
  const S23 = extSim(c2, c3);
  const S31 = extSim(c3, c1);
  const axis = S12 && S23 ? lineFromPoints(S12, S23) : S23 && S31 ? lineFromPoints(S23, S31) : null;

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Adjust circle radii — the three external centers of similitude remain collinear',
      equation: 'k₁ · k₂ · k₃ = 1',
      readouts: [
        { label: 'Similitude pts', value: `${[S12, S23, S31].filter(Boolean).length}/3 finite` },
      ],
      controls: [
        { type: 'slider', id: 'r1', label: 'Radius r₁', min: 0.6, max: 1.8, step: 0.05, value: r1, onChange: setR1 },
        { type: 'slider', id: 'r2', label: 'Radius r₂', min: 0.4, max: 1.5, step: 0.05, value: r2, onChange: setR2 },
        { type: 'slider', id: 'r3', label: 'Radius r₃', min: 0.25, max: 1.2, step: 0.05, value: r3, onChange: setR3 },
      ],
    });
  }, [S12, S23, S31, onStateChange, r1, r2, r3]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Monge-d'Alembert theorem collinearity of similitude centers">
      <SvgLine line={axis} stroke={PALETTE.accent} strokeWidth={2.0} />
      <SvgCircle circle={c1} stroke={PALETTE.primary} strokeWidth={2.1} fill={PALETTE.primarySoft} />
      <SvgCircle circle={c2} stroke={PALETTE.primary} strokeWidth={2.1} fill={PALETTE.primarySoft} />
      <SvgCircle circle={c3} stroke={PALETTE.primary} strokeWidth={2.1} fill={PALETTE.primarySoft} />
      <PointDot at={S12} label="S₁₂" color={PALETTE.accent} r={4.5} />
      <PointDot at={S23} label="S₂₃" color={PALETTE.accent} r={4.5} />
      <PointDot at={S31} label="S₃₁" color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}

// 2. Feuerbach's Theorem and Nine-Point Circle
export function FeuerbachVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [verts, setVerts] = useState<[Vec2, Vec2, Vec2]>([
    { x: -2.8, y: -1.8 },
    { x: 3.0, y: -1.8 },
    { x: -0.6, y: 2.5 },
  ]);

  useEffect(() => {
    setVerts([
      { x: -2.8, y: -1.8 },
      { x: 3.0, y: -1.8 },
      { x: -0.6, y: 2.5 },
    ]);
  }, [resetToken]);

  const [A, B, C] = verts;
  const { npc, incircle, feuerbachPt, err } = useMemo(() => {
    const mA = midpoint(B, C);
    const mB = midpoint(C, A);
    const mC = midpoint(A, B);
    const np = circleFromThreePoints(mA, mB, mC);
    const a = dist(B, C);
    const b = dist(C, A);
    const c = dist(A, B);
    const s = (a + b + c) * 0.5;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    const ix = (a * A.x + b * B.x + c * C.x) / (a + b + c);
    const iy = (a * A.y + b * B.y + c * C.y) / (a + b + c);
    const ir = area / Math.max(1e-6, s);
    const inc: Circle = { cx: ix, cy: iy, r: ir };
    if (!np) return { npc: null, incircle: inc, feuerbachPt: null, err: 0 };
    const ni = Math.hypot(ix - np.cx, iy - np.cy);
    const gap = Math.abs(ni - (np.r - ir));
    const ux = ni > 1e-4 ? (ix - np.cx) / ni : 1;
    const uy = ni > 1e-4 ? (iy - np.cy) / ni : 0;
    return {
      npc: np,
      incircle: inc,
      feuerbachPt: { x: np.cx + ux * np.r, y: np.cy + uy * np.r },
      err: gap,
    };
  }, [A, B, C]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (idx < 0 || idx > 2) return;
    setVerts((prev) => {
      const next = [...prev] as [Vec2, Vec2, Vec2];
      next[idx] = { x: clamp(pt.x, -4.6, 4.6), y: clamp(pt.y, -3.4, 3.4) };
      return next;
    });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag A, B, C — the nine-point circle stays internally tangent to the incircle at Fe',
      equation: 'NI = R/2 − r',
      readouts: [
        { label: 'R/2', value: npc ? formatNum(npc.r, 2) : '—' },
        { label: 'r', value: formatNum(incircle.r, 2) },
        { label: '|NI − (R/2−r)|', value: formatNum(err, 3) },
      ],
      controls: [],
    });
  }, [err, incircle.r, npc, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Feuerbach tangency between nine-point circle and incircle"
    >
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.7} />
      {npc && <SvgCircle circle={npc} stroke={PALETTE.secondary} strokeWidth={2.0} />}
      <SvgCircle circle={incircle} stroke={PALETTE.primary} strokeWidth={2.0} fill={PALETTE.primarySoft} />
      {npc && (
        <SvgSegment
          p={{ x: npc.cx, y: npc.cy }}
          q={{ x: incircle.cx, y: incircle.cy }}
          stroke={PALETTE.accent}
          dash="3 3"
        />
      )}
      <PointDot at={feuerbachPt} label="Fe" color={PALETTE.accent} r={5} />
      <PointDot at={{ x: incircle.cx, y: incircle.cy }} label="I" color={PALETTE.primary} r={3.5} />
      {npc && <PointDot at={{ x: npc.cx, y: npc.cy }} label="N" color={PALETTE.secondary} r={3.5} />}
      <DraggableHandle at={A} label="A" color={PALETTE.primary} onPointerDown={startDrag('0')} />
      <DraggableHandle at={B} label="B" color={PALETTE.primary} onPointerDown={startDrag('1')} />
      <DraggableHandle at={C} label="C" color={PALETTE.primary} onPointerDown={startDrag('2')} />
    </DraftingSvg>
  );
}

// 3. Three-Tangent Theorem on Parabola
export function ParabolaThreeTangentsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t3, setT3] = useState(0.25);
  const a = 0.9;
  const ox = -1.8;
  const t1 = -1.4;
  const t2 = 1.5;

  useEffect(() => {
    setT3(0.25);
  }, [resetToken]);

  const A = { x: parabolaPoint(a, t1).x + ox, y: parabolaPoint(a, t1).y };
  const B = { x: parabolaPoint(a, t2).x + ox, y: parabolaPoint(a, t2).y };
  const T = { x: a * t1 * t2 + ox, y: a * (t1 + t2) };
  const X = { x: a * t1 * t3 + ox, y: a * (t1 + t3) };
  const Y = { x: a * t2 * t3 + ox, y: a * (t2 + t3) };
  const l1 = parabolaTangentLine(a, t1);
  const l2 = parabolaTangentLine(a, t2);
  const l3 = parabolaTangentLine(a, t3);

  const ratio1 = dist(A, X) / Math.max(1e-5, dist(X, T));
  const ratio2 = dist(T, Y) / Math.max(1e-5, dist(Y, B));

  const curvePath = useMemo(() => {
    const pts: Vec2[] = [];
    for (let i = -70; i <= 70; i += 1) {
      const p = parabolaPoint(a, i / 25);
      pts.push({ x: p.x + ox, y: p.y });
    }
    return samplePolyline(pts);
  }, []);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide the third tangent — ratios AX/XT and TY/YB remain identical',
      equation: 'AX / XT = TY / YB',
      readouts: [
        { label: 'AX / XT', value: formatNum(ratio1, 3) },
        { label: 'TY / YB', value: formatNum(ratio2, 3) },
      ],
      controls: [
        { type: 'slider', id: 't3', label: 'Third tangent t₃', min: -1.15, max: 1.25, step: 0.05, value: t3, onChange: setT3 },
      ],
    });
  }, [onStateChange, ratio1, ratio2, t3]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Parabola three tangent ratio theorem">
      <path d={curvePath} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgLine line={{ a: l1.a, b: l1.b, c: l1.c - l1.a * ox }} stroke={PALETTE.muted} strokeWidth={1.5} />
      <SvgLine line={{ a: l2.a, b: l2.b, c: l2.c - l2.a * ox }} stroke={PALETTE.muted} strokeWidth={1.5} />
      <SvgLine line={{ a: l3.a, b: l3.b, c: l3.c - l3.a * ox }} stroke={PALETTE.accent} strokeWidth={2.0} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={T} label="T" color={PALETTE.ink} />
      <PointDot at={X} label="X" color={PALETTE.accent} r={4.5} />
      <PointDot at={Y} label="Y" color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}

// 4. Tangent Pair from an External Point: FP^2 = FA * FB
export function ParabolaTangentPairVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [P, setP] = useState<Vec2>({ x: -2.2, y: 1.0 });
  const a = 0.95;
  const ox = -0.5;

  useEffect(() => {
    setP({ x: -2.2, y: 1.0 });
  }, [resetToken]);

  const px = P.x - ox;
  const py = P.y;
  const F: Vec2 = { x: a + ox, y: 0 };

  const { A, B } = useMemo(() => {
    // t^2 - (py/a)*t + px/a = 0
    const disc = (py / a) ** 2 - 4 * (px / a);
    if (disc < 0.04) return { A: null, B: null };
    const t1 = (py / a + Math.sqrt(disc)) * 0.5;
    const t2 = (py / a - Math.sqrt(disc)) * 0.5;
    return {
      A: { x: parabolaPoint(a, t1).x + ox, y: parabolaPoint(a, t1).y },
      B: { x: parabolaPoint(a, t2).x + ox, y: parabolaPoint(a, t2).y },
    };
  }, [px, py]);

  const fp2 = dist(F, P) ** 2;
  const fafb = A && B ? dist(F, A) * dist(F, B) : 0;

  const curvePath = useMemo(() => {
    const pts: Vec2[] = [];
    for (let i = -75; i <= 75; i += 1) {
      const p = parabolaPoint(a, i / 25);
      pts.push({ x: p.x + ox, y: p.y });
    }
    return samplePolyline(pts);
  }, []);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setP({ x: clamp(pt.x, -4.6, 2.0), y: clamp(pt.y, -2.8, 2.8) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag external point P — FP bisects ∠AFB and FP² = FA · FB',
      equation: 'FP² = FA · FB',
      readouts: [
        { label: 'FP²', value: formatNum(fp2, 2) },
        { label: 'FA · FB', value: A && B ? formatNum(fafb, 2) : '—' },
      ],
      controls: [],
    });
  }, [A, B, fafb, fp2, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Tangent pair from external point to parabola showing FP squared equals FA times FB"
    >
      <SvgLine line={{ a: 1, b: 0, c: a - ox }} stroke={PALETTE.muted} dash="6 5" strokeWidth={1.5} />
      <path d={curvePath} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      {A && B && (
        <>
          <SvgSegment p={P} q={A} stroke={PALETTE.primary} strokeWidth={1.7} />
          <SvgSegment p={P} q={B} stroke={PALETTE.primary} strokeWidth={1.7} />
          <SvgSegment p={F} q={A} stroke={PALETTE.amber} strokeWidth={1.5} />
          <SvgSegment p={F} q={B} stroke={PALETTE.amber} strokeWidth={1.5} />
          <SvgSegment p={F} q={P} stroke={PALETTE.accent} strokeWidth={2.0} />
        </>
      )}
      <PointDot at={F} label="F" color={PALETTE.accent} r={4.5} dy={16} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <DraggableHandle at={P} label="P" color={PALETTE.accent} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 5. Frégier's Theorem on the Ellipse
export function EllipseFregierVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [thetaDeg, setThetaDeg] = useState(40);
  const [rayDeg, setRayDeg] = useState(115);
  const a = 3.5;
  const b = 2.1;

  useEffect(() => {
    setThetaDeg(40);
    setRayDeg(115);
  }, [resetToken]);

  const th = (thetaDeg * Math.PI) / 180;
  const P = ellipsePoint(a, b, th);
  const k = (a * a - b * b) / (a * a + b * b);
  const Q: Vec2 = { x: k * P.x, y: -k * P.y };

  const intersectRay = (angDeg: number): Vec2 | null => {
    const rad = (angDeg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const Acoef = (dx * dx) / (a * a) + (dy * dy) / (b * b);
    const Bcoef = (2 * P.x * dx) / (a * a) + (2 * P.y * dy) / (b * b);
    const t = -Bcoef / Acoef;
    if (Math.abs(t) < 0.05) return null;
    return { x: P.x + dx * t, y: P.y + dy * t };
  };

  const A = intersectRay(rayDeg);
  const B = intersectRay(rayDeg + 90);
  const c = worldToScreen({ x: 0, y: 0 });

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate the right-angle chords at P — chord AB pivots around Frégier point Q',
      equation: 'Q = ((a²−b²)/(a²+b²))(x₀, −y₀)',
      readouts: [
        { label: 'Scale k', value: formatNum(k, 3) },
        { label: 'Q', value: `(${formatNum(Q.x, 1)}, ${formatNum(Q.y, 1)})` },
      ],
      controls: [
        { type: 'slider', id: 'th', label: 'Pivot angle θ', min: 0, max: 360, step: 2, value: thetaDeg, unit: '°', onChange: setThetaDeg },
        { type: 'slider', id: 'ray', label: 'Right-angle rotation', min: 0, max: 180, step: 2, value: rayDeg, unit: '°', onChange: setRayDeg },
      ],
    });
  }, [Q.x, Q.y, k, onStateChange, rayDeg, thetaDeg]);

  const { svgRef } = useSvgDrag(() => undefined);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Fregier theorem on an ellipse">
      <ellipse
        cx={c.x}
        cy={c.y}
        rx={worldRadiusToScreen(a)}
        ry={worldRadiusToScreen(b)}
        fill="none"
        stroke={PALETTE.primary}
        strokeWidth={2.2}
      />
      <ellipse
        cx={c.x}
        cy={c.y}
        rx={worldRadiusToScreen(a * k)}
        ry={worldRadiusToScreen(b * k)}
        fill="none"
        stroke="#CBD5E1"
        strokeWidth={1.4}
        strokeDasharray="4 4"
      />
      {A && B && (
        <>
          <SvgSegment p={P} q={A} stroke={PALETTE.muted} strokeWidth={1.5} />
          <SvgSegment p={P} q={B} stroke={PALETTE.muted} strokeWidth={1.5} />
          <SvgSegment p={A} q={B} stroke={PALETTE.accent} strokeWidth={2.0} />
          <RightAngleMark vertex={P} dirA={{ x: A.x - P.x, y: A.y - P.y }} dirB={{ x: B.x - P.x, y: B.y - P.y }} />
        </>
      )}
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={Q} label="Q" color={PALETTE.accent} r={5} />
      <PointDot at={P} label="P" color={PALETTE.primary} r={5} />
    </DraftingSvg>
  );
}

// 6. Affine Transfer: Circle-to-Ellipse Dictionary
export function AffineTransferVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [ratio, setRatio] = useState(0.58);
  const a = 3.2;
  const b = a * ratio;

  useEffect(() => {
    setRatio(0.58);
  }, [resetToken]);

  const ptsCircle: Vec2[] = [0, 1, 2].map((k) => ({
    x: a * Math.cos((2 * Math.PI * k) / 3 + 0.3),
    y: a * Math.sin((2 * Math.PI * k) / 3 + 0.3),
  }));
  const ptsEllipse: Vec2[] = ptsCircle.map((p) => ({ x: p.x, y: p.y * ratio }));

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Compress y by b/a — tangencies, centroids, and area ratios transfer verbatim',
      equation: '(x, y) ↦ (x, (b/a)y)',
      readouts: [
        { label: 'b / a', value: formatNum(ratio, 2) },
        { label: 'Area ratio', value: formatNum(ratio, 2) },
      ],
      controls: [
        { type: 'slider', id: 'ratio', label: 'Compression b/a', min: 0.2, max: 1.0, step: 0.02, value: ratio, onChange: setRatio },
      ],
    });
  }, [onStateChange, ratio]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Affine map compressing circle into ellipse">
      <SvgCircle circle={{ cx: 0, cy: 0, r: a }} stroke="#CBD5E1" strokeWidth={1.5} dash="5 4" />
      <SvgPolygon points={ptsCircle} stroke="#CBD5E1" strokeWidth={1.3} dash="4 4" />
      <ellipse
        cx={worldToScreen({ x: 0, y: 0 }).x}
        cy={worldToScreen({ x: 0, y: 0 }).y}
        rx={worldRadiusToScreen(a)}
        ry={worldRadiusToScreen(b)}
        fill={PALETTE.primarySoft}
        stroke={PALETTE.primary}
        strokeWidth={2.2}
      />
      <SvgPolygon points={ptsEllipse} stroke={PALETTE.accent} strokeWidth={1.9} fill={PALETTE.accentSoft} />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
    </DraftingSvg>
  );
}

// 7. Rectangular Hyperbola xy = k^2 Characterizations
export function RectHyperbolaCalcVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t1, setT1] = useState(0.75);
  const [t2, setT2] = useState(2.1);
  const [t3, setT3] = useState(-1.2);
  const k = 1.6;

  useEffect(() => {
    setT1(0.75);
    setT2(2.1);
    setT3(-1.2);
  }, [resetToken]);

  const toPt = (t: number): Vec2 => ({ x: k * t, y: k / t });
  const A = toPt(t1);
  const B = toPt(t2);
  const C = toPt(t3);
  const t4 = 1 / (t1 * t2 * t3);
  const D = toPt(t4);
  const H = orthocenter(A, B, C);
  const cc = circleFromThreePoints(A, B, C);

  const branch = (sign: 1 | -1) => {
    const pts: Vec2[] = [];
    for (let i = 1; i <= 50; i += 1) {
      const t = sign * (0.35 + (3.4 * i) / 50);
      const p = toPt(t);
      if (Math.abs(p.x) < 6.4 && Math.abs(p.y) < 4.6) pts.push(p);
    }
    return samplePolyline(pts);
  };

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Four points on xy = k² are concyclic iff t₁t₂t₃t₄ = 1; H sits at −1/(t₁t₂t₃)',
      equation: 't₁t₂t₃t₄ = 1',
      readouts: [
        { label: 't₄ = 1/(t₁t₂t₃)', value: formatNum(t4, 2) },
        { label: 't₁t₂t₃t₄', value: formatNum(t1 * t2 * t3 * t4, 3) },
      ],
      controls: [
        { type: 'slider', id: 't1', label: 't₁', min: 0.5, max: 2.0, step: 0.05, value: t1, onChange: setT1 },
        { type: 'slider', id: 't2', label: 't₂', min: 1.0, max: 3.0, step: 0.05, value: t2, onChange: setT2 },
        { type: 'slider', id: 't3', label: 't₃', min: -2.4, max: -0.6, step: 0.05, value: t3, onChange: setT3 },
      ],
    });
  }, [onStateChange, t1, t2, t3, t4]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Concyclic quadruple and orthocenter on rectangular hyperbola">
      <path d={branch(1)} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      <path d={branch(-1)} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      {cc && <SvgCircle circle={cc} stroke={PALETTE.secondary} strokeWidth={1.6} dash="5 4" />}
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.6} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={C} label="C" color={PALETTE.primary} />
      <PointDot at={D} label="D" color={PALETTE.secondary} r={4.5} />
      <PointDot at={H} label="H" color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}
