import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  circleFromThreePoints,
  clamp,
  dist,
  footOfPerpendicular,
  formatNum,
  hyperbolaFregierPoint,
  hyperbolaNormalLine,
  hyperbolaPoint,
  hyperbolaTangentLine,
  intersectLines,
  orthocenter,
  polygonArea,
  type Vec2,
} from '../../lib/geometry';
import { samplePolyline } from '../../lib/viewport';
import { useSvgDrag } from '../../hooks/useSvgDrag';
import type { VisualizerProps } from '../../types/conics';
import {
  DraftingSvg,
  DraggableHandle,
  PALETTE,
  PointDot,
  SvgCircle,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

function HyperbolaBranches({
  a,
  b,
  stroke = PALETTE.primary,
  strokeWidth = 2.25,
  dash,
  conjugate = false,
}: {
  a: number;
  b: number;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  conjugate?: boolean;
}) {
  const buildPath = (sign: 1 | -1) => {
    const pts: Vec2[] = [];
    for (let i = -60; i <= 60; i += 1) {
      const u = i / 28;
      if (conjugate) {
        pts.push({ x: a * Math.sinh(u), y: sign * b * Math.cosh(u) });
      } else {
        pts.push({ x: sign * a * Math.cosh(u), y: b * Math.sinh(u) });
      }
    }
    return samplePolyline(pts);
  };
  return (
    <g>
      <path d={buildPath(1)} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      <path d={buildPath(-1)} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    </g>
  );
}

// 1. Rectangular Hyperbola and the Orthocenter
export function HyperbolaOrthocenterVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [params, setParams] = useState<[number, number, number]>([0.8, 2.2, -1.35]);
  const [showNinePoint, setShowNinePoint] = useState(true);
  const k = 2.4; // xy = k

  useEffect(() => {
    setParams([0.8, 2.2, -1.35]);
    setShowNinePoint(true);
  }, [resetToken]);

  const A = useMemo(() => ({ x: params[0], y: k / params[0] }), [params]);
  const B = useMemo(() => ({ x: params[1], y: k / params[1] }), [params]);
  const C = useMemo(() => ({ x: params[2], y: k / params[2] }), [params]);
  const H = useMemo(() => orthocenter(A, B, C), [A, B, C]);
  const midAB = useMemo(() => ({ x: (A.x + B.x) * 0.5, y: (A.y + B.y) * 0.5 }), [A, B]);
  const midBC = useMemo(() => ({ x: (B.x + C.x) * 0.5, y: (B.y + C.y) * 0.5 }), [B, C]);
  const midCA = useMemo(() => ({ x: (C.x + A.x) * 0.5, y: (C.y + A.y) * 0.5 }), [C, A]);
  const npc = useMemo(() => circleFromThreePoints(midAB, midBC, midCA), [midAB, midBC, midCA]);

  const rectBranch = (sign: 1 | -1) => {
    const pts: Vec2[] = [];
    for (let i = 1; i <= 60; i += 1) {
      const x = sign * (0.45 + (5.8 * i) / 60);
      const y = k / x;
      if (Math.abs(y) < 4.7) pts.push({ x, y });
    }
    return samplePolyline(pts);
  };

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    const err = H ? Math.abs(H.x * H.y - k) : 0;
    onStateChange?.({
      hint: 'Move vertices on xy = k — orthocenter H always lands on the hyperbola and O on the 9-point circle',
      equation: 'xy = k,  H = (−k/(t₁t₂t₃), −t₁t₂t₃)',
      readouts: [
        { label: 'Hx·Hy − k', value: formatNum(err, 3) },
        { label: 'H', value: H ? `(${formatNum(H.x, 1)}, ${formatNum(H.y, 1)})` : '—' },
      ],
      controls: [
        { type: 'slider', id: 'p1', label: 'Vertex A (x)', min: 0.55, max: 3.2, step: 0.05, value: params[0], onChange: (v) => setParams([v, params[1], params[2]]) },
        { type: 'slider', id: 'p2', label: 'Vertex B (x)', min: 0.55, max: 4.0, step: 0.05, value: params[1], onChange: (v) => setParams([params[0], v, params[2]]) },
        { type: 'slider', id: 'p3', label: 'Vertex C (x)', min: -3.8, max: -0.6, step: 0.05, value: params[2], onChange: (v) => setParams([params[0], params[1], v]) },
        { type: 'toggle', id: 'npc', label: 'Show nine-point circle through center O', checked: showNinePoint, onChange: setShowNinePoint },
      ],
    });
  }, [H, onStateChange, params, showNinePoint]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Rectangular hyperbola and triangle orthocenter">
      <path d={rectBranch(1)} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      <path d={rectBranch(-1)} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      {showNinePoint && npc && <SvgCircle circle={npc} stroke={PALETTE.secondary} strokeWidth={1.6} dash="5 4" />}
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.7} fill={PALETTE.primarySoft} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={C} label="C" color={PALETTE.primary} />
      <PointDot at={H} label="H" color={PALETTE.accent} r={5} />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.secondary} />
    </DraftingSvg>
  );
}

// 2. Apollonius Hyperbola and Normal Intersections
export function HyperbolaApolloniusVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [P, setP] = useState<Vec2>({ x: 3.1, y: 1.4 });
  const [showConjugate, setShowConjugate] = useState(true);
  const a = 1.9;
  const b = 1.45;

  useEffect(() => {
    setP({ x: 3.1, y: 1.4 });
    setShowConjugate(true);
  }, [resetToken]);

  const feet = useMemo(() => {
    const res: Vec2[] = [];
    const c2 = a * a + b * b;
    const g = (u: number, branch: 1 | -1) => {
      const pt = hyperbolaPoint(a, b, u, branch);
      return c2 * pt.x * pt.y - a * a * P.x * pt.y - b * b * P.y * pt.x;
    };
    ([1, -1] as const).forEach((branch) => {
      let prevU = -2.2;
      let prevG = g(prevU, branch);
      for (let i = 1; i <= 140; i += 1) {
        const u = -2.2 + (4.4 * i) / 140;
        const curG = g(u, branch);
        if (prevG * curG <= 0) {
          let lo = prevU;
          let hi = u;
          for (let k = 0; k < 18; k += 1) {
            const m = (lo + hi) * 0.5;
            if (g(lo, branch) * g(m, branch) <= 0) hi = m;
            else lo = m;
          }
          res.push(hyperbolaPoint(a, b, (lo + hi) * 0.5, branch));
        }
        prevU = u;
        prevG = curG;
      }
    });
    return res;
  }, [P]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setP({ x: clamp(pt.x, -4.8, 4.8), y: clamp(pt.y, -3.5, 3.5) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P to inspect normals and shared asymptotes with the conjugate hyperbola',
      equation: 'x²/a² − y²/b² = ±1',
      readouts: [
        { label: 'Normals found', value: String(feet.length) },
        { label: 'P', value: `(${formatNum(P.x, 1)}, ${formatNum(P.y, 1)})` },
      ],
      controls: [
        { type: 'toggle', id: 'conj', label: 'Show conjugate hyperbola', checked: showConjugate, onChange: setShowConjugate },
      ],
    });
  }, [P, feet.length, onStateChange, showConjugate]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Hyperbola normals and conjugate hyperbola"
    >
      <SvgLine line={{ a: b, b: -a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.3} />
      <SvgLine line={{ a: b, b: a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.3} />
      {showConjugate && <HyperbolaBranches a={a} b={b} stroke="#94A3B8" strokeWidth={1.6} dash="4 4" conjugate />}
      <HyperbolaBranches a={a} b={b} />
      {feet.map((f, i) => (
        <g key={i}>
          <SvgSegment p={P} q={f} stroke={PALETTE.accent} strokeWidth={1.6} />
          <PointDot at={f} color={PALETTE.accent} r={4} />
        </g>
      ))}
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 3. Asymptote Intercepts and Constant-Area Triangle
export function HyperbolaAsymptoteAreaVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [u, setU] = useState(0.55);
  const a = 2.0;
  const b = 1.4;

  useEffect(() => {
    setU(0.55);
  }, [resetToken]);

  const P = useMemo(() => hyperbolaPoint(a, b, u, 1), [u]);
  const tang = useMemo(() => hyperbolaTangentLine(a, b, u, 1), [u]);
  const asym1 = useMemo(() => ({ a: b, b: -a, c: 0 }), []);
  const asym2 = useMemo(() => ({ a: b, b: a, c: 0 }), []);
  const U = useMemo(() => intersectLines(tang, asym1), [asym1, tang]);
  const V = useMemo(() => intersectLines(tang, asym2), [asym2, tang]);
  const triArea = U && V ? polygonArea([{ x: 0, y: 0 }, U, V]) : 0;

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide P along the branch — triangle area stays fixed at ab and PU = PV',
      equation: 'Area(△OUV) = ab',
      readouts: [
        { label: 'Area(△OUV)', value: formatNum(triArea, 2) },
        { label: 'ab', value: formatNum(a * b, 2) },
        { label: 'PU / PV', value: U && V ? formatNum(dist(P, U) / Math.max(1e-6, dist(P, V)), 2) : '—' },
      ],
      controls: [
        { type: 'slider', id: 'u', label: 'Branch parameter u', min: -1.1, max: 1.1, step: 0.05, value: u, onChange: setU },
      ],
    });
  }, [P, U, V, onStateChange, triArea, u]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Constant-area triangle formed by hyperbola tangent and asymptotes">
      <SvgLine line={asym1} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.5} />
      <SvgLine line={asym2} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.5} />
      <HyperbolaBranches a={a} b={b} />
      {U && V && <SvgPolygon points={[{ x: 0, y: 0 }, U, V]} stroke={PALETTE.accent} strokeWidth={1.9} fill={PALETTE.accentSoft} />}
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={1.4} dash="3 3" />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
      <PointDot at={U} label="U" color={PALETTE.accent} />
      <PointDot at={V} label="V" color={PALETTE.accent} />
      <PointDot at={P} label="P" color={PALETTE.primary} r={5} />
    </DraftingSvg>
  );
}

// 4. Frégier's Theorem and Branch-Crossing Involutions
export function HyperbolaFregierVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [u, setU] = useState(0.5);
  const a = 2.2;
  const b = 1.25; // distinct a != b so Frégier point is finite

  useEffect(() => {
    setU(0.5);
  }, [resetToken]);

  const P = useMemo(() => hyperbolaPoint(a, b, u, 1), [u]);
  const Q = useMemo(() => hyperbolaFregierPoint(a, b, u, 1), [u]);
  const norm = useMemo(() => hyperbolaNormalLine(a, b, u, 1), [u]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide pivot P along the branch — the Frégier point Q glides along the normal at P',
      equation: 'Q = ((a²+b²)/(a²−b²))(x₀, −y₀)',
      readouts: [
        { label: 'Q', value: Number.isFinite(Q.x) ? `(${formatNum(Q.x, 1)}, ${formatNum(Q.y, 1)})` : '∞' },
        { label: 'P', value: `(${formatNum(P.x, 1)}, ${formatNum(P.y, 1)})` },
      ],
      controls: [
        { type: 'slider', id: 'u', label: 'Pivot parameter u', min: -1.1, max: 1.1, step: 0.05, value: u, onChange: setU },
      ],
    });
  }, [P, Q, onStateChange, u]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Frégier point on a hyperbola normal">
      <SvgLine line={{ a: b, b: -a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.2} />
      <SvgLine line={{ a: b, b: a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.2} />
      <HyperbolaBranches a={a} b={b} />
      <SvgLine line={norm} stroke={PALETTE.secondary} strokeWidth={1.8} />
      <PointDot at={P} label="P" color={PALETTE.primary} r={5} />
      {Number.isFinite(Q.x) && <PointDot at={Q} label="Q" color={PALETTE.accent} r={5} />}
    </DraftingSvg>
  );
}

// 5. Confocal Orthogonality and Ivory's Theorem
export function HyperbolaConfocalIvoryVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [e1, setE1] = useState(3.2);
  const [e2, setE2] = useState(4.1);
  const [h1, setH1] = useState(1.2);
  const [h2, setH2] = useState(2.0);
  const c = 2.4;

  useEffect(() => {
    setE1(3.2);
    setE2(4.1);
    setH1(1.2);
    setH2(2.0);
  }, [resetToken]);

  const intersectQ1 = (ae: number, ah: number): Vec2 => {
    const be2 = ae * ae - c * c;
    const bh2 = c * c - ah * ah;
    const x = (ae * ah) / c;
    const y = Math.sqrt(Math.max(0, (be2 * bh2) / (c * c)));
    return { x, y };
  };

  const A = intersectQ1(e1, h1);
  const B = intersectQ1(e1, h2);
  const C = intersectQ1(e2, h2);
  const D = intersectQ1(e2, h1);
  const dAC = dist(A, C);
  const dBD = dist(B, D);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Every confocal ellipse and hyperbola meet at 90°, and cell diagonals AC = BD',
      equation: 'AC = BD (Ivory’s Theorem)',
      readouts: [
        { label: 'Diagonal AC', value: formatNum(dAC, 3) },
        { label: 'Diagonal BD', value: formatNum(dBD, 3) },
        { label: 'Δ', value: formatNum(Math.abs(dAC - dBD), 3) },
      ],
      controls: [
        { type: 'slider', id: 'e1', label: 'Inner ellipse a₁', min: 2.7, max: 3.6, step: 0.05, value: e1, onChange: setE1 },
        { type: 'slider', id: 'e2', label: 'Outer ellipse a₂', min: 3.7, max: 4.8, step: 0.05, value: e2, onChange: setE2 },
        { type: 'slider', id: 'h1', label: 'Hyperbola α₁', min: 0.6, max: 1.5, step: 0.05, value: h1, onChange: setH1 },
        { type: 'slider', id: 'h2', label: 'Hyperbola α₂', min: 1.6, max: 2.25, step: 0.05, value: h2, onChange: setH2 },
      ],
    });
  }, [dAC, dBD, e1, e2, h1, h2, onStateChange]);

  const drawEllipse = (ae: number) => {
    const be = Math.sqrt(Math.max(0.05, ae * ae - c * c));
    const pts: Vec2[] = [];
    for (let i = 0; i <= 90; i += 1) {
      const t = (2 * Math.PI * i) / 90;
      pts.push({ x: ae * Math.cos(t), y: be * Math.sin(t) });
    }
    return samplePolyline(pts);
  };

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Confocal ellipses and hyperbolas demonstrating Ivory theorem">
      <path d={drawEllipse(e1)} fill="none" stroke={PALETTE.primary} strokeWidth={1.6} opacity={0.7} />
      <path d={drawEllipse(e2)} fill="none" stroke={PALETTE.primary} strokeWidth={1.6} opacity={0.7} />
      <HyperbolaBranches a={h1} b={Math.sqrt(c * c - h1 * h1)} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <HyperbolaBranches a={h2} b={Math.sqrt(c * c - h2 * h2)} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <SvgSegment p={A} q={C} stroke={PALETTE.accent} strokeWidth={2.2} />
      <SvgSegment p={B} q={D} stroke={PALETTE.amber} strokeWidth={2.2} />
      <PointDot at={{ x: -c, y: 0 }} label="F₁" color={PALETTE.ink} dy={15} />
      <PointDot at={{ x: c, y: 0 }} label="F₂" color={PALETTE.ink} dy={15} />
      <PointDot at={A} label="A" color={PALETTE.accent} />
      <PointDot at={B} label="B" color={PALETTE.amber} />
      <PointDot at={C} label="C" color={PALETTE.accent} />
      <PointDot at={D} label="D" color={PALETTE.amber} />
    </DraftingSvg>
  );
}

// 6. Director Circle (a > b vs. a <= b)
export function HyperbolaDirectorVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [a, setA] = useState(2.5);
  const [b, setB] = useState(1.5);

  useEffect(() => {
    setA(2.5);
    setB(1.5);
  }, [resetToken]);

  const diff = a * a - b * b;
  const hasReal = diff > 0.02;
  const R = hasReal ? Math.sqrt(diff) : 0;

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Decrease a below b to watch the real director circle shrink to the origin and vanish',
      equation: 'x² + y² = a² − b²',
      readouts: [
        { label: 'a² − b²', value: formatNum(diff, 2) },
        { label: 'Locus', value: hasReal ? `r = ${formatNum(R, 2)}` : Math.abs(diff) <= 0.02 ? 'Origin' : 'Empty' },
      ],
      controls: [
        { type: 'slider', id: 'a', label: 'Semi-transverse a', min: 1.0, max: 3.2, step: 0.1, value: a, onChange: setA },
        { type: 'slider', id: 'b', label: 'Semi-conjugate b', min: 1.0, max: 3.2, step: 0.1, value: b, onChange: setB },
      ],
    });
  }, [R, a, b, diff, hasReal, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Hyperbola director circle boundary condition">
      <SvgLine line={{ a: b, b: -a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.3} />
      <SvgLine line={{ a: b, b: a, c: 0 }} stroke={PALETTE.muted} dash="5 4" strokeWidth={1.3} />
      <HyperbolaBranches a={a} b={b} />
      {hasReal && <SvgCircle circle={{ cx: 0, cy: 0, r: R }} stroke={PALETTE.accent} strokeWidth={2.2} />}
      {!hasReal && Math.abs(diff) <= 0.02 && <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.accent} r={6} />}
    </DraftingSvg>
  );
}

// 7. Focal Reflection and Auxiliary Circle
export function HyperbolaFocalIsogonalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [u, setU] = useState(0.55);
  const [showAux, setShowAux] = useState(true);
  const a = 2.0;
  const b = 1.5;
  const c = Math.sqrt(a * a + b * b);

  useEffect(() => {
    setU(0.55);
    setShowAux(true);
  }, [resetToken]);

  const F1 = useMemo(() => ({ x: -c, y: 0 }), [c]);
  const F2 = useMemo(() => ({ x: c, y: 0 }), [c]);
  const P = useMemo(() => hyperbolaPoint(a, b, u, 1), [u]);
  const tang = useMemo(() => hyperbolaTangentLine(a, b, u, 1), [u]);
  const foot1 = useMemo(() => footOfPerpendicular(F1, tang), [F1, tang]);
  const foot2 = useMemo(() => footOfPerpendicular(F2, tang), [F2, tang]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide P along the right branch — |PF₁ − PF₂| stays fixed at 2a',
      equation: '|PF₁ − PF₂| = 2a',
      readouts: [
        { label: '|PF₁ − PF₂|', value: formatNum(Math.abs(dist(P, F1) - dist(P, F2)), 2) },
        { label: '2a', value: formatNum(2 * a, 2) },
      ],
      controls: [
        { type: 'slider', id: 'u', label: 'Branch parameter u', min: -1.1, max: 1.1, step: 0.05, value: u, onChange: setU },
        { type: 'toggle', id: 'aux', label: 'Show auxiliary circle & pedal feet', checked: showAux, onChange: setShowAux },
      ],
    });
  }, [F1, F2, P, onStateChange, showAux, u]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Hyperbola internal angle bisector tangent and auxiliary circle">
      {showAux && <SvgCircle circle={{ cx: 0, cy: 0, r: a }} stroke="#CBD5E1" strokeWidth={1.6} dash="5 4" />}
      <HyperbolaBranches a={a} b={b} />
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={1.9} />
      <SvgSegment p={P} q={F1} stroke={PALETTE.amber} strokeWidth={1.8} />
      <SvgSegment p={P} q={F2} stroke={PALETTE.amber} strokeWidth={1.8} />
      {showAux && (
        <>
          <SvgSegment p={F1} q={foot1} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 4" />
          <SvgSegment p={F2} q={foot2} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 4" />
          <PointDot at={foot1} label="H₁" color={PALETTE.secondary} r={3.5} />
          <PointDot at={foot2} label="H₂" color={PALETTE.secondary} r={3.5} />
        </>
      )}
      <PointDot at={F1} label="F₁" color={PALETTE.accent} dy={16} />
      <PointDot at={F2} label="F₂" color={PALETTE.accent} dy={16} />
      <PointDot at={P} label="P" color={PALETTE.primary} r={5} />
    </DraftingSvg>
  );
}
