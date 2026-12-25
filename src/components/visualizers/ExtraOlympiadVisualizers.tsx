import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  angleBetweenDeg,
  circleFromThreePoints,
  dist,
  formatNum,
  intersectLines,
  lineFromPoints,
  midpoint,
  type Circle,
  type Line,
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
  SvgCircle,
  SvgLabel,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

function SampledPath({
  pts,
  stroke = PALETTE.primary,
  strokeWidth = 2.1,
  dash,
  closed = false,
}: {
  pts: Vec2[];
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  closed?: boolean;
}) {
  if (pts.length < 2) return null;
  const raw = samplePolyline(pts);
  return (
    <path
      d={closed && raw ? `${raw} Z` : raw}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const CASEY_DEFAULT_ANGLES = [2.45, 0.72, -0.58, -2.18];

// 1. Casey's Theorem (Generalized Ptolemy)
export function CaseyPtolemyVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [scaleR, setScaleR] = useState(1);
  const [angles, setAngles] = useState<number[]>(CASEY_DEFAULT_ANGLES);

  useEffect(() => {
    setScaleR(1);
    setAngles(CASEY_DEFAULT_ANGLES);
  }, [resetToken]);

  const handleDrag = useCallback((id: string, p: Vec2) => {
    const idx = Number(id);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
    const th = Math.atan2(p.y, p.x);
    setAngles((prev) => prev.map((val, i) => (i === idx ? th : val)));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(handleDrag);

  const data = useMemo(() => {
    const R = 2.05;
    const Omega: Circle = { cx: 0, cy: 0, r: R };
    const baseRadii = [0.42, 0.34, 0.48, 0.3];
    // Sort cyclic order by angle descending (CCW) so t12*t34 + t23*t41 = t13*t24 holds cleanly
    const ordered = angles
      .map((th, i) => ({ th, r: baseRadii[i] * scaleR, orig: i }))
      .sort((a, b) => b.th - a.th);
    const circles: Circle[] = ordered.map(({ th, r }) => {
      const d = R - r;
      return { cx: d * Math.cos(th), cy: d * Math.sin(th), r };
    });
    const t = (i: number, j: number) => {
      const d = Math.hypot(circles[i].cx - circles[j].cx, circles[i].cy - circles[j].cy);
      const dr = circles[i].r - circles[j].r;
      return Math.sqrt(Math.max(0, d * d - dr * dr));
    };
    const lhs = t(0, 1) * t(2, 3) + t(1, 2) * t(3, 0);
    const rhs = t(0, 2) * t(1, 3);
    const centers = circles.map((c) => ({ x: c.cx, y: c.cy }));
    const rawHandles = angles.map((th, i) => {
      const r = baseRadii[i] * scaleR;
      const d = R - r;
      return { x: d * Math.cos(th), y: d * Math.sin(th) };
    });
    return { Omega, circles, centers, rawHandles, lhs, rhs };
  }, [angles, scaleR]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag the four tangent circles around Ω or shrink their radii to 0 to watch Casey reduce to Ptolemy',
      equation: 't₁₂·t₃₄ + t₂₃·t₄₁ = t₁₃·t₂₄',
      readouts: [
        { label: 'LHS', value: formatNum(data.lhs, 3) },
        { label: 'RHS', value: formatNum(data.rhs, 3) },
      ],
      controls: [
        { type: 'slider', id: 'casey-r', label: 'Circle radius scale', min: 0, max: 1.4, step: 0.05, value: scaleR, onChange: setScaleR },
      ],
    });
  }, [scaleR, data.lhs, data.rhs, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Casey theorem generalized Ptolemy four tangent circles"
    >
      <SvgCircle circle={data.Omega} stroke={PALETTE.primary} strokeWidth={2.2} />
      {data.circles.map((c, i) => (
        <SvgCircle
          key={i}
          circle={{ ...c, r: Math.max(0.04, c.r) }}
          stroke={PALETTE.secondary}
          strokeWidth={1.7}
          fill={PALETTE.secondarySoft}
        />
      ))}
      <SvgPolygon points={data.centers} stroke={PALETTE.accent} strokeWidth={1.3} dash="4 3" />
      <SvgSegment p={data.centers[0]} q={data.centers[2]} stroke={PALETTE.ink} strokeWidth={1.2} dash="3 3" />
      <SvgSegment p={data.centers[1]} q={data.centers[3]} stroke={PALETTE.ink} strokeWidth={1.2} dash="3 3" />
      {data.rawHandles.map((pt, i) => (
        <DraggableHandle key={i} at={pt} label={`O${i + 1}`} color={PALETTE.secondary} onPointerDown={startDrag(String(i))} />
      ))}
    </DraftingSvg>
  );
}

// 2. Limiting Points (Poncelet Points) of a Coaxal Pencil
export function LimitingPointsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [d, setD] = useState(1.25);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setD(1.25);
  }, [resetToken]);

  const data = useMemo(() => {
    const L1: Vec2 = { x: -d, y: 0 };
    const L2: Vec2 = { x: d, y: 0 };
    // Non-intersecting coaxal pencil with limiting points (-d, 0) and (d, 0):
    // center (c, 0), radius sqrt(c^2 - d^2) for |c| > d
    const cs = [-2.25, -1.65, -1.38, 1.38, 1.65, 2.25].map((k) => k * (d / 1.25));
    const pencil: Circle[] = cs
      .filter((c) => Math.abs(c) > d + 0.05)
      .map((c) => ({ cx: c, cy: 0, r: Math.sqrt(c * c - d * d) }));
    // Orthogonal conjugate pencil: circles passing through L1 and L2 (centers on y-axis)
    const orthos: Circle[] = [-1.5, 0, 1.5].map((b) => ({
      cx: 0,
      cy: b,
      r: Math.hypot(d, b),
    }));
    const radAxis: Line = { a: 1, b: 0, c: 0 };
    return { L1, L2, pencil, orthos, radAxis };
  }, [d]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Every orthogonal circle passes through both limiting points L1, L2 and cuts the pencil at 90°',
      equation: 'x^2 + y^2 - 2c·x + d^2 = 0',
      readouts: [
        { label: 'L1', value: `(-${formatNum(d, 2)}, 0)` },
        { label: 'L2', value: `(${formatNum(d, 2)}, 0)` },
      ],
      controls: [
        { type: 'slider', id: 'lim-d', label: 'Half-separation d', min: 0.5, max: 1.9, step: 0.05, value: d, onChange: setD },
      ],
    });
  }, [d, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Limiting points of a non-intersecting coaxal pencil">
      <SvgLine line={data.radAxis} stroke={PALETTE.amber} strokeWidth={1.6} dash="5 4" />
      {data.orthos.map((c, i) => (
        <SvgCircle key={`o-${i}`} circle={c} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 4" />
      ))}
      {data.pencil.map((c, i) => (
        <SvgCircle key={`p-${i}`} circle={c} stroke={PALETTE.primary} strokeWidth={1.8} />
      ))}
      <PointDot at={data.L1} label="L1" color={PALETTE.accent} r={5} />
      <PointDot at={data.L2} label="L2" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 3. Mixtilinear Incircle & Sawayama-Thebault Lemma
export function MixtilinearIncircleVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [angleA, setAngleA] = useState(1.92);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setAngleA(1.92);
  }, [resetToken]);

  const data = useMemo(() => {
    const R = 2.25;
    const Omega: Circle = { cx: 0, cy: 0, r: R };
    const A: Vec2 = { x: R * Math.cos(angleA), y: R * Math.sin(angleA) };
    const B: Vec2 = { x: R * Math.cos(3.7), y: R * Math.sin(3.7) };
    const C: Vec2 = { x: R * Math.cos(5.72), y: R * Math.sin(5.72) };

    const a = dist(B, C);
    const b = dist(C, A);
    const c = dist(A, B);
    const I: Vec2 = {
      x: (a * A.x + b * B.x + c * C.x) / (a + b + c),
      y: (a * A.y + b * B.y + c * C.y) / (a + b + c),
    };
    const s = (a + b + c) * 0.5;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    const rIn = area / s;

    // Exact A-mixtilinear incircle radius: r_A = r / cos^2(A/2)
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    const cosHalfA = Math.sqrt(Math.max(0.05, (1 + cosA) * 0.5));
    const rA = rIn / (cosHalfA * cosHalfA);

    // Tangency points U on AB and V on AC satisfy AU = AV = s - a + ... wait:
    // I is midpoint of UV, and AU = AV = r_A * cot(A/2) = rIn / (sin(A/2) * cos(A/2)) = (s - a) / cos^2(A/2)
    const distAU = (s - a) / (cosHalfA * cosHalfA);
    const uAB = { x: (B.x - A.x) / c, y: (B.y - A.y) / c };
    const uAC = { x: (C.x - A.x) / b, y: (C.y - A.y) / b };
    const U: Vec2 = { x: A.x + distAU * uAB.x, y: A.y + distAU * uAB.y };
    const V: Vec2 = { x: A.x + distAU * uAC.x, y: A.y + distAU * uAC.y };
    const distAI = dist(A, I);
    const uAI = { x: (I.x - A.x) / distAI, y: (I.y - A.y) / distAI };
    const sinHalfA = Math.sqrt(Math.max(0.05, (1 - cosA) * 0.5));
    const distAOa = rA / sinHalfA;
    const Oa: Vec2 = { x: A.x + distAOa * uAI.x, y: A.y + distAOa * uAI.y };
    const mixCircle: Circle = { cx: Oa.x, cy: Oa.y, r: rA };

    // Tangency point T with circumcircle (line O -> Oa extended)
    const dirOOa = Math.hypot(Oa.x, Oa.y);
    const T: Vec2 | null = dirOOa > 1e-5 ? { x: (Oa.x / dirOOa) * R, y: (Oa.y / dirOOa) * R } : null;

    return { Omega, A, B, C, I, U, V, T, mixCircle, rIn, rA };
  }, [angleA]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move vertex A — chord of contact UV always passes through incenter I as its midpoint',
      equation: 'I = mid(UV),  r_A = r / cos^2(A/2)',
      readouts: [
        { label: 'IU / IV', value: formatNum(dist(data.I, data.U) / Math.max(1e-5, dist(data.I, data.V)), 3) },
        { label: 'r_A', value: formatNum(data.rA, 2) },
      ],
      controls: [
        { type: 'slider', id: 'mix-a', label: 'Vertex A angle', min: 0.75, max: 2.75, step: 0.04, value: angleA, onChange: setAngleA },
      ],
    });
  }, [angleA, data.I, data.U, data.V, data.rA, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Mixtilinear incircle tangent to AB, AC, and circumcircle">
      <SvgCircle circle={data.Omega} stroke={PALETTE.ink} strokeWidth={1.6} />
      <SvgPolygon points={[data.A, data.B, data.C]} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SvgCircle circle={data.mixCircle} stroke={PALETTE.primary} strokeWidth={2.2} fill={PALETTE.primarySoft} />
      <SvgSegment p={data.U} q={data.V} stroke={PALETTE.accent} strokeWidth={1.8} />
      <SvgSegment p={data.A} q={data.I} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 3" />
      <SvgSegment p={data.A} q={data.T} stroke={PALETTE.amber} strokeWidth={1.2} dash="4 3" />
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.C} label="C" />
      <PointDot at={data.U} label="U" color={PALETTE.accent} r={3.5} />
      <PointDot at={data.V} label="V" color={PALETTE.accent} r={3.5} />
      <PointDot at={data.I} label="I" color={PALETTE.secondary} r={4.5} />
      <PointDot at={data.T} label="T" color={PALETTE.amber} r={4.5} />
    </DraftingSvg>
  );
}

// 4. Spiral Similarity & Miquel Point of a Complete Quadrilateral
export function SpiralSimilarityMiquelVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [cxShift, setCxShift] = useState(0);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setCxShift(0);
  }, [resetToken]);

  const data = useMemo(() => {
    const A: Vec2 = { x: -2.4, y: -1.1 };
    const B: Vec2 = { x: 1.9, y: -1.2 };
    const C: Vec2 = { x: 1.2 + cxShift, y: 1.1 };
    const D: Vec2 = { x: -1.35, y: 1.7 };
    const E = intersectLines(lineFromPoints(A, B), lineFromPoints(C, D));
    const F = intersectLines(lineFromPoints(A, D), lineFromPoints(B, C));
    const c1 = E ? circleFromThreePoints(E, A, D) : null;
    const c2 = E ? circleFromThreePoints(E, B, C) : null;
    const c3 = F ? circleFromThreePoints(F, A, B) : null;
    const c4 = F ? circleFromThreePoints(F, C, D) : null;

    // Second intersection M of c1 and c2 (other than E) via reflection of E across O1O2
    let M: Vec2 | null = null;
    if (c1 && c2 && E) {
      const dx = c2.cx - c1.cx;
      const dy = c2.cy - c1.cy;
      const lenSq = dx * dx + dy * dy;
      if (lenSq > 1e-6) {
        const dotP = (E.x - c1.cx) * dx + (E.y - c1.cy) * dy;
        const proj = { x: c1.cx + (dotP / lenSq) * dx, y: c1.cy + (dotP / lenSq) * dy };
        M = { x: 2 * proj.x - E.x, y: 2 * proj.y - E.y };
      }
    }
    return { A, B, C, D, E, F, c1, c2, c3, c4, M };
  }, [cxShift]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move vertex C — all four circumcircles of the complete quadrilateral concur at the Miquel point M',
      equation: 'M ∈ (EAD) ∩ (EBC) ∩ (FAB) ∩ (FCD)',
      readouts: [
        { label: 'M', value: data.M ? `(${formatNum(data.M.x, 2)}, ${formatNum(data.M.y, 2)})` : '∞' },
      ],
      controls: [
        { type: 'slider', id: 'miq-c', label: 'Shift vertex C', min: -0.9, max: 1.0, step: 0.05, value: cxShift, onChange: setCxShift },
      ],
    });
  }, [cxShift, data.M, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Miquel point and four concurrent circumcircles">
      {data.c1 && <SvgCircle circle={data.c1} stroke={PALETTE.primary} strokeWidth={1.3} dash="4 3" />}
      {data.c2 && <SvgCircle circle={data.c2} stroke={PALETTE.secondary} strokeWidth={1.3} dash="4 3" />}
      {data.c3 && <SvgCircle circle={data.c3} stroke={PALETTE.amber} strokeWidth={1.3} dash="4 3" />}
      {data.c4 && <SvgCircle circle={data.c4} stroke={PALETTE.muted} strokeWidth={1.2} dash="4 3" />}
      <SvgPolygon points={[data.A, data.B, data.C, data.D]} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SvgSegment p={data.A} q={data.E} stroke={PALETTE.ink} strokeWidth={1.1} opacity={0.5} />
      <SvgSegment p={data.D} q={data.E} stroke={PALETTE.ink} strokeWidth={1.1} opacity={0.5} />
      <SvgSegment p={data.A} q={data.F} stroke={PALETTE.ink} strokeWidth={1.1} opacity={0.5} />
      <SvgSegment p={data.B} q={data.F} stroke={PALETTE.ink} strokeWidth={1.1} opacity={0.5} />
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.C} label="C" />
      <PointDot at={data.D} label="D" />
      <PointDot at={data.E} label="E" color={PALETTE.muted} />
      <PointDot at={data.F} label="F" color={PALETTE.muted} />
      <PointDot at={data.M} label="M" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 5. General Poncelet Tangent-Pair Theorem (Focal Isogonality)
export function PonceletTangentPairVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [angleP, setAngleP] = useState(0.95);
  const [radiusP, setRadiusP] = useState(3.25);
  const a = 2.4;
  const b = 1.55;
  const c = Math.sqrt(a * a - b * b);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setAngleP(0.95);
    setRadiusP(3.25);
  }, [resetToken]);

  const data = useMemo(() => {
    const F1: Vec2 = { x: -c, y: 0 };
    const F2: Vec2 = { x: c, y: 0 };
    const P: Vec2 = { x: radiusP * Math.cos(angleP), y: radiusP * 0.72 * Math.sin(angleP) };
    // Tangency points satisfy (Px*x)/a^2 + (Py*y)/b^2 = 1 and x^2/a^2 + y^2/b^2 = 1
    // Map to unit circle: u = x/a, v = y/b, p = (Px/a, Py/b), solve p·u = 1 on |u|=1
    const px = P.x / a;
    const py = P.y / b;
    const len2 = px * px + py * py;
    let A: Vec2 | null = null;
    let B: Vec2 | null = null;
    if (len2 > 1.02) {
      const k = Math.sqrt(len2 - 1);
      A = { x: (a * (px - py * k)) / len2, y: (b * (py + px * k)) / len2 };
      B = { x: (a * (px + py * k)) / len2, y: (b * (py - px * k)) / len2 };
    }
    const ellipse: Vec2[] = [];
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      ellipse.push({ x: a * Math.cos(t), y: b * Math.sin(t) });
    }
    const ang1 = A ? angleBetweenDeg(A, P, F1) : 0;
    const ang2 = B ? angleBetweenDeg(B, P, F2) : 0;
    const sub1 = A ? angleBetweenDeg(P, F1, A) : 0;
    const sub2 = B ? angleBetweenDeg(P, F1, B) : 0;
    return { F1, F2, P, A, B, ellipse, ang1, ang2, sub1, sub2 };
  }, [angleP, radiusP, a, b, c]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move external point P — rays PF1 and PF2 stay isogonal in ∠APB, and PF1 bisects ∠AF1B',
      equation: '∠APF1 = ∠BPF2,  ∠PF1A = ∠PF1B',
      readouts: [
        { label: '∠APF1', value: `${formatNum(data.ang1, 1)}°` },
        { label: '∠BPF2', value: `${formatNum(data.ang2, 1)}°` },
        { label: '∠PF1A / B', value: `${formatNum(data.sub1, 1)}° / ${formatNum(data.sub2, 1)}°` },
      ],
      controls: [
        { type: 'slider', id: 'pon-ang', label: 'Point P angle', min: 0, max: 6.28, step: 0.04, value: angleP, onChange: setAngleP },
        { type: 'slider', id: 'pon-rad', label: 'Point P distance', min: 2.75, max: 3.7, step: 0.05, value: radiusP, onChange: setRadiusP },
      ],
    });
  }, [angleP, radiusP, data.ang1, data.ang2, data.sub1, data.sub2, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Poncelet tangent pair focal isogonality theorem">
      <SampledPath pts={data.ellipse} closed />
      {data.A && data.B && (
        <>
          <SvgSegment p={data.P} q={data.A} stroke={PALETTE.ink} strokeWidth={1.7} />
          <SvgSegment p={data.P} q={data.B} stroke={PALETTE.ink} strokeWidth={1.7} />
          <SvgSegment p={data.F1} q={data.A} stroke={PALETTE.accent} strokeWidth={1.2} dash="4 3" />
          <SvgSegment p={data.F1} q={data.B} stroke={PALETTE.accent} strokeWidth={1.2} dash="4 3" />
        </>
      )}
      <SvgSegment p={data.P} q={data.F1} stroke={PALETTE.accent} strokeWidth={1.8} />
      <SvgSegment p={data.P} q={data.F2} stroke={PALETTE.secondary} strokeWidth={1.8} />
      <PointDot at={data.F1} label="F1" color={PALETTE.accent} />
      <PointDot at={data.F2} label="F2" color={PALETTE.secondary} />
      <PointDot at={data.A} label="A" color={PALETTE.primary} />
      <PointDot at={data.B} label="B" color={PALETTE.primary} />
      <PointDot at={data.P} label="P" color={PALETTE.ink} r={5} />
    </DraftingSvg>
  );
}

// 6. Dandelin Spheres (2D cross-section proof inside cone)
export function DandelinSpheresVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [tilt, setTilt] = useState(22);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setTilt(22);
  }, [resetToken]);

  const data = useMemo(() => {
    const alpha = (30 * Math.PI) / 180;
    const th = (tilt * Math.PI) / 180;
    const k = Math.tan(alpha);
    // Side view of cone: vertex at (0, 2.7), axis vertical x = 0
    const apex: Vec2 = { x: 0, y: 2.7 };
    const botY = -2.3;
    const botR = (apex.y - botY) * k;
    const genL: Vec2 = { x: -botR, y: botY };
    const genR: Vec2 = { x: botR, y: botY };
    // Slicing plane line passing through (0, 0.1) with angle th
    const mid: Vec2 = { x: 0, y: 0.1 };
    const u = { x: Math.cos(th), y: Math.sin(th) };
    const pLine = lineFromPoints(mid, { x: mid.x + u.x, y: mid.y + u.y })!;
    const leftGen = lineFromPoints(apex, genL)!;
    const rightGen = lineFromPoints(apex, genR)!;
    const V1 = intersectLines(pLine, leftGen);
    const V2 = intersectLines(pLine, rightGen);

    // Two Dandelin circles tangent to both generators and pLine
    const d1 = { cx: 0, cy: 1.15, r: (apex.y - 1.15) * Math.sin(alpha) };
    const d2 = { cx: 0, cy: -1.15, r: (apex.y - -1.15) * Math.sin(alpha) };
    // Exact upper & lower foci projections along the cutting plane
    const distLine = (p: Vec2) =>
      Math.abs(pLine.a * p.x + pLine.b * p.y + pLine.c) / Math.hypot(pLine.a, pLine.b);
    const yUpper = (mid.y - (apex.y * Math.sin(alpha) - d1.r * 0)) * 0;
    void yUpper;
    // Compute exact centers on axis: |a*0 + b*cy + c| / sqrt(a^2+b^2) = (apex.y - cy) * sin(alpha)
    const sinA = Math.sin(alpha);
    const nLen = Math.hypot(pLine.a, pLine.b);
    const solveCenter = (sign: 1 | -1) => {
      // sign * (b*cy + c) / nLen = (apex.y - cy) * sinA
      const num = apex.y * sinA - (sign * pLine.c) / nLen;
      const den = (sign * pLine.b) / nLen + sinA;
      const cy = num / den;
      const r = Math.max(0.08, (apex.y - cy) * sinA);
      return { cx: 0, cy, r };
    };
    const S1: Circle = solveCenter(1);
    const S2: Circle = solveCenter(-1);
    const F1 = intersectLines(
      pLine,
      lineFromPoints({ x: S1.cx, y: S1.cy }, { x: S1.cx + pLine.a, y: S1.cy + pLine.b })
    );
    const F2 = intersectLines(
      pLine,
      lineFromPoints({ x: S2.cx, y: S2.cy }, { x: S2.cx + pLine.a, y: S2.cy + pLine.b })
    );
    void d1;
    void d2;
    void distLine;
    return { apex, genL, genR, pLine, V1, V2, S1, S2, F1, F2, ecc: Math.sin(th) / Math.cos(alpha) };
  }, [tilt]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Both spheres touch the cone along circles and the cutting plane at exact foci F1, F2',
      equation: 'PF1 + PF2 = T1T2 = 2a,  e = sin(theta)/cos(alpha)',
      readouts: [
        { label: 'e', value: formatNum(data.ecc, 2) },
        { label: '2a', value: data.V1 && data.V2 ? formatNum(dist(data.V1, data.V2), 2) : '—' },
      ],
      controls: [
        { type: 'slider', id: 'dand-tilt', label: 'Plane tilt theta', min: 0, max: 42, step: 1, value: tilt, onChange: setTilt },
      ],
    });
  }, [tilt, data.ecc, data.V1, data.V2, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Dandelin spheres tangent to cone and slicing plane">
      <SvgSegment p={data.apex} q={data.genL} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SvgSegment p={data.apex} q={data.genR} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SvgCircle circle={data.S1} stroke={PALETTE.secondary} strokeWidth={1.8} fill={PALETTE.secondarySoft} />
      <SvgCircle circle={data.S2} stroke={PALETTE.primary} strokeWidth={1.8} fill={PALETTE.primarySoft} />
      <SvgLine line={data.pLine} stroke={PALETTE.amber} strokeWidth={2} />
      <SvgSegment p={data.V1} q={data.V2} stroke={PALETTE.accent} strokeWidth={2.6} />
      <PointDot at={data.apex} label="V" />
      <PointDot at={data.F1} label="F1" color={PALETTE.accent} r={4.5} />
      <PointDot at={data.F2} label="F2" color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}

// 7. Laguerre Formula & Circular Points (I, J)
export function LaguerreCircularPointsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [angle, setAngle] = useState(90);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setAngle(90);
  }, [resetToken]);

  const data = useMemo(() => {
    const rad = (angle * Math.PI) / 180;
    const O: Vec2 = { x: 0, y: 0 };
    const l1: Line = { a: 0, b: 1, c: 0 };
    const l2: Line = { a: -Math.sin(rad), b: Math.cos(rad), c: 0 };
    // Real part of cross-ratio (l1, l2; I, J) = e^{2i * theta}
    const crRe = Math.cos(2 * rad);
    const crIm = Math.sin(2 * rad);
    return { O, l1, l2, crRe, crIm, isPerp: Math.abs(angle - 90) < 1.5 };
  }, [angle]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate l2 — when (l1, l2; I, J) = -1, the two lines are strictly perpendicular',
      equation: '(l1, l2; I, J) = exp(2i·theta)',
      readouts: [
        { label: 'Cross-ratio', value: `${formatNum(data.crRe, 2)} ${data.crIm >= 0 ? '+' : '−'} ${formatNum(Math.abs(data.crIm), 2)}i` },
        { label: 'Orthogonal', value: data.isPerp ? 'Yes (−1)' : 'No' },
      ],
      controls: [
        { type: 'slider', id: 'lag-ang', label: 'Angle theta', min: 10, max: 170, step: 1, value: angle, unit: '°', onChange: setAngle },
      ],
    });
  }, [angle, data.crRe, data.crIm, data.isPerp, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Laguerre projective angle via circular points I and J">
      <SvgCircle circle={{ cx: 0, cy: 0, r: 2.1 }} stroke={PALETTE.grid} strokeWidth={1.6} dash="5 4" />
      <SvgLine line={data.l1} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgLine line={data.l2} stroke={data.isPerp ? PALETTE.accent : PALETTE.secondary} strokeWidth={2.2} />
      <PointDot at={data.O} label="O" color={PALETTE.ink} r={4} />
      <SvgLabel at={{ x: 2.4, y: 1.9 }} text="I = [1 : i : 0]" color={PALETTE.muted} size={11.5} />
      <SvgLabel at={{ x: 2.4, y: -1.9 }} text="J = [1 : −i : 0]" color={PALETTE.muted} size={11.5} />
    </DraftingSvg>
  );
}

// 8. Double-Contact Pencils (S + lambda * L^2 = 0)
export function DoubleContactPencilVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [lambda, setLambda] = useState(0.5);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setLambda(0.5);
  }, [resetToken]);

  const data = useMemo(() => {
    // Base ellipse S: x^2/a^2 + y^2/b^2 - 1 = 0, chord L: x - x0 = 0
    const a = 2.6;
    const b = 1.7;
    const x0 = 0.8;
    const basePts: Vec2[] = [];
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      basePts.push({ x: a * Math.cos(t), y: b * Math.sin(t) });
    }
    const yCap = b * Math.sqrt(1 - (x0 * x0) / (a * a));
    const T1: Vec2 = { x: x0, y: yCap };
    const T2: Vec2 = { x: x0, y: -yCap };

    // Sample S + lambda * (x - x0)^2 = 0 by solving y^2 = b^2 * (1 - x^2/a^2 - lambda*(x-x0)^2)
    const pencilPts: Vec2[] = [];
    const upper: Vec2[] = [];
    const lower: Vec2[] = [];
    for (let x = -3.4; x <= 3.4; x += 0.04) {
      const rhs = b * b * (1 - (x * x) / (a * a) - lambda * (x - x0) * (x - x0));
      if (rhs >= 0) {
        const y = Math.sqrt(rhs);
        upper.push({ x, y });
        lower.push({ x, y: -y });
      }
    }
    if (upper.length > 0) {
      pencilPts.push(...upper, ...[...lower].reverse());
    }
    const chordLine: Line = { a: 1, b: 0, c: -x0 };
    return { basePts, pencilPts, T1, T2, chordLine };
  }, [lambda]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Vary lambda — every conic in S + lambda·L^2 = 0 remains bitangent to S at T1 and T2',
      equation: 'S + lambda·L^2 = 0',
      readouts: [{ label: 'lambda', value: formatNum(lambda, 2) }],
      controls: [
        { type: 'slider', id: 'dc-lam', label: 'Pencil parameter lambda', min: -0.25, max: 1.8, step: 0.05, value: lambda, onChange: setLambda },
      ],
    });
  }, [lambda, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Double-contact pencil of conics sharing two tangency points">
      <SampledPath pts={data.basePts} closed stroke={PALETTE.primary} strokeWidth={2} />
      {data.pencilPts.length > 4 && (
        <SampledPath pts={data.pencilPts} closed={lambda >= 0} stroke={PALETTE.accent} strokeWidth={2.2} />
      )}
      <SvgLine line={data.chordLine} stroke={PALETTE.secondary} strokeWidth={1.6} dash="5 4" />
      <PointDot at={data.T1} label="T1" color={PALETTE.secondary} r={4.5} />
      <PointDot at={data.T2} label="T2" color={PALETTE.secondary} r={4.5} />
    </DraftingSvg>
  );
}

// 9. Barycentric Conics (Circumconic & Inconic)
export function BarycentricConicsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [mode, setMode] = useState<'inconic' | 'circumconic'>('inconic');
  const [wVal, setWVal] = useState(1.2);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setMode('inconic');
    setWVal(1.2);
  }, [resetToken]);

  const data = useMemo(() => {
    const A: Vec2 = { x: -0.6, y: 2.3 };
    const B: Vec2 = { x: -2.7, y: -1.6 };
    const C: Vec2 = { x: 2.7, y: -1.6 };
    const u = 1;
    const v = 1;
    const w = wVal;
    const pts: Vec2[] = [];
    if (mode === 'inconic') {
      const invSqrt2 = 1 / Math.SQRT2;
      const invSqrt6 = 1 / Math.sqrt(6);
      for (let i = 0; i < 160; i++) {
        const th = (i / 160) * Math.PI * 2;
        const al = Math.cos(th) * invSqrt2 + Math.sin(th) * invSqrt6;
        const be = -Math.cos(th) * invSqrt2 + Math.sin(th) * invSqrt6;
        const ga = -2 * Math.sin(th) * invSqrt6;
        const bx = (al * al) / u;
        const by = (be * be) / v;
        const bz = (ga * ga) / w;
        const sum = bx + by + bz;
        pts.push({
          x: (bx * A.x + by * B.x + bz * C.x) / sum,
          y: (bx * A.y + by * B.y + bz * C.y) / sum,
        });
      }
    } else {
      // Circumconic u/x + v/y + w/z = 0: sample lines through A and trace inverse
      for (let s = -4.5; s <= 4.5; s += 0.04) {
        const x = 1;
        const y = s;
        const denom = u * y + v * x;
        if (Math.abs(denom) > 0.12) {
          const z = (-w * x * y) / denom;
          const sum = x + y + z;
          if (Math.abs(sum) > 0.18) {
            const P = {
              x: (x * A.x + y * B.x + z * C.x) / sum,
              y: (x * A.y + y * B.y + z * C.y) / sum,
            };
            if (Math.abs(P.x) < 5.5 && Math.abs(P.y) < 4.5) pts.push(P);
          }
        }
      }
    }
    const perspector: Vec2 = {
      x: ((1 / u) * A.x + (1 / v) * B.x + (1 / w) * C.x) / (1 / u + 1 / v + 1 / w),
      y: ((1 / u) * A.y + (1 / v) * B.y + (1 / w) * C.y) / (1 / u + 1 / v + 1 / w),
    };
    const disc = u * u + v * v + w * w - 2 * u * v - 2 * v * w - 2 * w * u;
    return { A, B, C, pts, perspector, disc };
  }, [mode, wVal]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Tune weight w to reshape the barycentric inconic or circumconic (u = v = 1)',
      equation: mode === 'inconic' ? 'sqrt(u·x) + sqrt(v·y) + sqrt(w·z) = 0' : 'u/x + v/y + w/z = 0',
      readouts: [{ label: 'Δ', value: formatNum(data.disc, 2) }],
      controls: [
        {
          type: 'choice',
          id: 'bary-mode',
          label: 'Type',
          value: mode,
          options: [
            { value: 'inconic', label: 'Inconic' },
            { value: 'circumconic', label: 'Circumconic' },
          ],
          onChange: (v) => setMode(v as typeof mode),
        },
        { type: 'slider', id: 'bary-w', label: 'Weight w', min: 0.3, max: 3.5, step: 0.1, value: wVal, onChange: setWVal },
      ],
    });
  }, [mode, wVal, data.disc, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Barycentric triangle circumconic and inconic">
      <SvgPolygon points={[data.A, data.B, data.C]} stroke={PALETTE.ink} strokeWidth={1.7} />
      {mode === 'inconic' ? (
        <SampledPath pts={data.pts} closed stroke={PALETTE.primary} />
      ) : (
        data.pts.map((p, i) => {
          const s = worldToScreen(p);
          return <circle key={i} cx={s.x} cy={s.y} r={1.8} fill={PALETTE.primary} />;
        })
      )}
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.C} label="C" />
      <PointDot at={data.perspector} label="P" color={PALETTE.accent} r={4} />
    </DraftingSvg>
  );
}

// 10. Method of Moving Points (Projective Degree)
export function MovingPointsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [tDeg, setTDeg] = useState(55);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setTDeg(55);
  }, [resetToken]);

  const data = useMemo(() => {
    const circle: Circle = { cx: 0, cy: 0, r: 2.1 };
    const A: Vec2 = { x: -2.1, y: 0 };
    const B: Vec2 = { x: 2.1, y: 0 };
    const C: Vec2 = { x: 0.3, y: Math.sqrt(2.1 * 2.1 - 0.09) };
    const rad = (tDeg * Math.PI) / 180;
    const P: Vec2 = { x: 2.1 * Math.cos(rad), y: -2.1 * Math.sin(rad) };
    // Projective map example: fixed line y = 0.7 intersects PA, PB in X, Y (deg 1 + deg 1)
    const testLine: Line = { a: 0, b: 1, c: -0.7 };
    const X = intersectLines(lineFromPoints(P, A), testLine);
    const Y = intersectLines(lineFromPoints(P, B), testLine);
    const testDots = [0.4, 1.1, 2.0].map((a) => ({
      x: 2.1 * Math.cos(a),
      y: -2.1 * Math.sin(a),
    }));
    void C;
    return { circle, A, B, P, testLine, X, Y, testDots };
  }, [tDeg]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Verify a degree-2 projective relation at 3 distinct positions (dots) to prove it holds for all P',
      equation: 'deg(P) ≤ 2  ⇒  check 3 positions',
      readouts: [
        { label: 'XY', value: data.X && data.Y ? formatNum(dist(data.X, data.Y), 2) : '—' },
      ],
      controls: [
        { type: 'slider', id: 'mp-t', label: 'Moving point P', min: 15, max: 165, step: 1, value: tDeg, unit: '°', onChange: setTDeg },
      ],
    });
  }, [tDeg, data.X, data.Y, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Method of moving points projective degree check">
      <SvgCircle circle={data.circle} stroke={PALETTE.primary} strokeWidth={2} />
      <SvgLine line={data.testLine} stroke={PALETTE.amber} strokeWidth={1.6} dash="5 4" />
      <SvgSegment p={data.P} q={data.A} stroke={PALETTE.ink} strokeWidth={1.4} />
      <SvgSegment p={data.P} q={data.B} stroke={PALETTE.ink} strokeWidth={1.4} />
      {data.testDots.map((pt, i) => (
        <PointDot key={i} at={pt} color={PALETTE.secondary} r={3.5} />
      ))}
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.X} label="X" color={PALETTE.amber} />
      <PointDot at={data.Y} label="Y" color={PALETTE.amber} />
      <PointDot at={data.P} label="P" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 11. Isotomic Conjugation & Anticevian Conics
export function IsotomicConjugationVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [px, setPx] = useState(-0.45);
  const [py, setPy] = useState(-0.15);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    setPx(-0.45);
    setPy(-0.15);
  }, [resetToken]);

  const data = useMemo(() => {
    const A: Vec2 = { x: -0.7, y: 2.25 };
    const B: Vec2 = { x: -2.6, y: -1.55 };
    const C: Vec2 = { x: 2.6, y: -1.55 };
    const P: Vec2 = { x: px, y: py };
    const signedArea = (p: Vec2, q: Vec2, r: Vec2) =>
      (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const u = signedArea(P, B, C);
    const v = signedArea(P, C, A);
    const w = signedArea(P, A, B);
    let Pt: Vec2 | null = null;
    if (Math.abs(u) > 0.08 && Math.abs(v) > 0.08 && Math.abs(w) > 0.08) {
      const iu = 1 / u;
      const iv = 1 / v;
      const iw = 1 / w;
      const sum = iu + iv + iw;
      if (Math.abs(sum) > 1e-4) {
        Pt = {
          x: (iu * A.x + iv * B.x + iw * C.x) / sum,
          y: (iu * A.y + iv * B.y + iw * C.y) / sum,
        };
      }
    }
    const D = intersectLines(lineFromPoints(A, P), lineFromPoints(B, C));
    const E = intersectLines(lineFromPoints(B, P), lineFromPoints(C, A));
    const F = intersectLines(lineFromPoints(C, P), lineFromPoints(A, B));
    const mA = midpoint(B, C);
    const mB = midpoint(C, A);
    const mC = midpoint(A, B);
    const Dp = D ? { x: 2 * mA.x - D.x, y: 2 * mA.y - D.y } : null;
    const Ep = E ? { x: 2 * mB.x - E.x, y: 2 * mB.y - E.y } : null;
    const Fp = F ? { x: 2 * mC.x - F.x, y: 2 * mC.y - F.y } : null;
    return { A, B, C, P, Pt, D, E, F, Dp, Ep, Fp };
  }, [px, py]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move P — reflecting cevian feet across side midpoints yields concurrent cevians at isotomic conjugate P^tau',
      equation: '(x : y : z) ↔ (1/x : 1/y : 1/z)',
      readouts: [
        { label: 'P^tau', value: data.Pt ? `(${formatNum(data.Pt.x, 2)}, ${formatNum(data.Pt.y, 2)})` : '∞' },
      ],
      controls: [
        { type: 'slider', id: 'iso-x', label: 'Point P x', min: -1.4, max: 1.2, step: 0.05, value: px, onChange: setPx },
        { type: 'slider', id: 'iso-y', label: 'Point P y', min: -1.0, max: 0.9, step: 0.05, value: py, onChange: setPy },
      ],
    });
  }, [px, py, data.Pt, onStateChange]);

  const sr = worldRadiusToScreen(0.05);
  void sr;

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Isotomic conjugation inside triangle ABC">
      <SvgPolygon points={[data.A, data.B, data.C]} stroke={PALETTE.ink} strokeWidth={1.7} />
      <SvgSegment p={data.A} q={data.D} stroke={PALETTE.primary} strokeWidth={1.2} dash="4 3" />
      <SvgSegment p={data.B} q={data.E} stroke={PALETTE.primary} strokeWidth={1.2} dash="4 3" />
      <SvgSegment p={data.C} q={data.F} stroke={PALETTE.primary} strokeWidth={1.2} dash="4 3" />
      <SvgSegment p={data.A} q={data.Dp} stroke={PALETTE.accent} strokeWidth={1.4} />
      <SvgSegment p={data.B} q={data.Ep} stroke={PALETTE.accent} strokeWidth={1.4} />
      <SvgSegment p={data.C} q={data.Fp} stroke={PALETTE.accent} strokeWidth={1.4} />
      <PointDot at={data.A} label="A" />
      <PointDot at={data.B} label="B" />
      <PointDot at={data.C} label="C" />
      <PointDot at={data.P} label="P" color={PALETTE.primary} r={5} />
      <PointDot at={data.Pt} label="P'" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}
