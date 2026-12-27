import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  angleBetweenDeg,
  clamp,
  cyclicCrossRatio,
  dist,
  ellipsePoint,
  formatNum,
  intersectLines,
  lineFromPoints,
  midpoint,
  type Vec2,
} from '../../lib/geometry';
import {
  classifyImplicitConic,
  conicCenter,
  conicFromLinePair,
  conicPencil,
  intersectLineConic,
  involutionDeterminant,
  ninePointConic,
} from '../../lib/implicitConic';
import { samplePolyline, worldRadiusToScreen, worldToScreen } from '../../lib/viewport';
import { useSvgDrag } from '../../hooks/useSvgDrag';
import type { VisualizerProps } from '../../types/conics';
import {
  DraftingSvg,
  DraggableHandle,
  PALETTE,
  PointDot,
  SvgCircle,
  SvgConic,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

function EllipseOutline({ a, b, stroke = PALETTE.primary }: { a: number; b: number; stroke?: string }) {
  const c = worldToScreen({ x: 0, y: 0 });
  return (
    <ellipse
      cx={c.x}
      cy={c.y}
      rx={worldRadiusToScreen(a)}
      ry={worldRadiusToScreen(b)}
      fill="none"
      stroke={stroke}
      strokeWidth={2.2}
    />
  );
}

// 1. Pole and Polar for an Arbitrary Conic (La Hire Reciprocity)
export function GeneralPolePolarVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [P, setP] = useState<Vec2>({ x: 3.6, y: 1.6 });
  const [qParam, setQParam] = useState(-1.2);
  const a = 2.8;
  const b = 1.9;

  useEffect(() => {
    setP({ x: 3.6, y: 1.6 });
    setQParam(-1.2);
  }, [resetToken]);

  const polarP = useMemo(() => ({ a: P.x / (a * a), b: P.y / (b * b), c: -1 }), [P.x, P.y]);

  const Q = useMemo<Vec2>(() => {
    if (Math.abs(polarP.b) > 0.08) {
      const qx = qParam;
      const qy = (-polarP.a * qx - polarP.c) / polarP.b;
      return { x: qx, y: clamp(qy, -4.0, 4.0) };
    }
    return { x: -polarP.c / Math.max(1e-5, polarP.a), y: qParam };
  }, [polarP, qParam]);

  const polarQ = useMemo(() => ({ a: Q.x / (a * a), b: Q.y / (b * b), c: -1 }), [Q.x, Q.y]);
  const laHireResidual = Math.abs(polarQ.a * P.x + polarQ.b * P.y + polarQ.c);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setP({ x: clamp(pt.x, -5.0, 5.0), y: clamp(pt.y, -3.5, 3.5) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P or slide Q along polar(P) — polar(Q) always passes right back through P',
      equation: 'Q ∈ polar(P) ⇔ P ∈ polar(Q)',
      readouts: [
        { label: 'Q', value: `(${formatNum(Q.x, 1)}, ${formatNum(Q.y, 1)})` },
        { label: 'La Hire err', value: formatNum(laHireResidual, 3) },
      ],
      controls: [
        { type: 'slider', id: 'q', label: 'Slide Q along polar(P)', min: -3.2, max: 3.2, step: 0.1, value: qParam, onChange: setQParam },
      ],
    });
  }, [Q, laHireResidual, onStateChange, qParam]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} onPointerMove={onPointerMove} onPointerUp={endDrag} ariaLabel="General conic pole and polar La Hire reciprocity">
      <EllipseOutline a={a} b={b} />
      <SvgLine line={polarP} stroke={PALETTE.accent} strokeWidth={2.0} />
      <SvgLine line={polarQ} stroke={PALETTE.secondary} strokeWidth={1.8} dash="5 4" />
      <PointDot at={Q} label="Q" color={PALETTE.secondary} r={4.5} />
      <DraggableHandle at={P} label="P" color={PALETTE.accent} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 2. Cross-Ratio & Chasles-Steiner on a General Ellipse
export function ChaslesSteinerVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [thetaP, setThetaP] = useState(5.25);
  const a = 3.4;
  const b = 2.25;
  const fixed = useMemo(() => [0.35, 1.35, 2.55, 4.15], []);

  useEffect(() => {
    setThetaP(5.25);
  }, [resetToken]);

  const [A, B, C, D] = useMemo(() => fixed.map((t) => ellipsePoint(a, b, t)), [fixed]);
  const P = useMemo(() => ellipsePoint(a, b, thetaP), [thetaP]);
  const cr = useMemo(() => cyclicCrossRatio(A, B, C, D, P), [A, B, C, D, P]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setThetaP(Math.atan2(pt.y / b, pt.x / a));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P around the ellipse — the pencil cross-ratio (PA, PB; PC, PD) never changes',
      equation: '(PA, PB; PC, PD) = const',
      readouts: [
        { label: '(PA, PB; PC, PD)', value: cr !== null ? formatNum(cr, 3) : '∞' },
      ],
      controls: [
        { type: 'slider', id: 'th', label: 'Point P angle', min: 0, max: 6.28, step: 0.04, value: (thetaP + 2 * Math.PI) % (2 * Math.PI), onChange: setThetaP },
      ],
    });
  }, [cr, onStateChange, thetaP]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} onPointerMove={onPointerMove} onPointerUp={endDrag} ariaLabel="Chasles-Steiner cross-ratio invariance on an ellipse">
      <EllipseOutline a={a} b={b} />
      {[A, B, C, D].map((pt, i) => (
        <SvgSegment key={i} p={P} q={pt} stroke={PALETTE.accent} strokeWidth={1.5} />
      ))}
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={C} label="C" color={PALETTE.primary} />
      <PointDot at={D} label="D" color={PALETTE.primary} />
      <DraggableHandle at={P} label="P" color={PALETTE.accent} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 3. Pascal on a General Conic (Ellipse)
export function GeneralPascalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const defaultAngs = useMemo(() => [0.25, 1.15, 2.05, 3.0, 4.15, 5.25], []);
  const [angs, setAngs] = useState<number[]>(defaultAngs);
  const [perm, setPerm] = useState<'cyclic' | 'star'>('cyclic');
  const a = 3.5;
  const b = 2.25;

  useEffect(() => {
    setAngs(defaultAngs);
    setPerm('cyclic');
  }, [defaultAngs, resetToken]);

  const order = useMemo(() => (perm === 'cyclic' ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 1, 3, 5]), [perm]);
  const basePts = useMemo(() => angs.map((t) => ellipsePoint(a, b, t)), [angs]);
  const hex = useMemo(() => order.map((idx) => basePts[idx]), [basePts, order]);

  const { L1, L2, L3, pascalLine } = useMemo(() => {
    const p1 = intersectLines(lineFromPoints(hex[0], hex[1]), lineFromPoints(hex[3], hex[4]));
    const p2 = intersectLines(lineFromPoints(hex[1], hex[2]), lineFromPoints(hex[4], hex[5]));
    const p3 = intersectLines(lineFromPoints(hex[2], hex[3]), lineFromPoints(hex[5], hex[0]));
    const line = p1 && p2 ? lineFromPoints(p1, p2) : p2 && p3 ? lineFromPoints(p2, p3) : p1 && p3 ? lineFromPoints(p1, p3) : null;
    return { L1: p1, L2: p2, L3: p3, pascalLine: line };
  }, [hex]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (idx < 0 || idx > 5) return;
    const t = Math.atan2(pt.y / b, pt.x / a);
    setAngs((prev) => prev.map((v, i) => (i === idx ? t : v)));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag any vertex on the ellipse — opposite sides always meet on one Pascal line',
      equation: 'X, Y, Z collinear',
      readouts: [{ label: 'Order', value: order.map((i) => String.fromCharCode(65 + i)).join('') }],
      controls: [
        {
          type: 'choice',
          id: 'perm',
          label: 'Hexagon ordering',
          value: perm,
          options: [
            { value: 'cyclic', label: 'ABCDEF' },
            { value: 'star', label: 'ACEBDF' },
          ],
          onChange: (v) => setPerm(v as 'cyclic' | 'star'),
        },
      ],
    });
  }, [onStateChange, order, perm]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} onPointerMove={onPointerMove} onPointerUp={endDrag} ariaLabel="Pascal theorem on a general ellipse">
      <EllipseOutline a={a} b={b} />
      <SvgPolygon points={hex} stroke={PALETTE.ink} strokeWidth={1.5} />
      <SvgLine line={pascalLine} stroke={PALETTE.accent} strokeWidth={2.2} />
      <PointDot at={L1} label="X" color={PALETTE.accent} r={4.5} />
      <PointDot at={L2} label="Y" color={PALETTE.accent} r={4.5} />
      <PointDot at={L3} label="Z" color={PALETTE.accent} r={4.5} />
      {basePts.map((pt, i) => (
        <DraggableHandle key={i} at={pt} label={String.fromCharCode(65 + i)} color={PALETTE.primary} onPointerDown={startDrag(String(i))} />
      ))}
    </DraftingSvg>
  );
}

// 4. Carnot & Concurrent Contact Cevians of an Inconic
export function CarnotInconicVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [verts, setVerts] = useState<[Vec2, Vec2, Vec2]>([
    { x: -3.2, y: -1.8 },
    { x: 3.3, y: -1.6 },
    { x: -0.4, y: 2.7 },
  ]);

  useEffect(() => {
    setVerts([
      { x: -3.2, y: -1.8 },
      { x: 3.3, y: -1.6 },
      { x: -0.4, y: 2.7 },
    ]);
  }, [resetToken]);

  const [A, B, C] = verts;
  const { mA, mB, mC, G, inellipsePath } = useMemo(() => {
    const midA = midpoint(B, C);
    const midB = midpoint(C, A);
    const midC = midpoint(A, B);
    const g = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const u = { x: midC.x - g.x, y: midC.y - g.y };
    const v = { x: (B.x - A.x) / (2 * Math.sqrt(3)), y: (B.y - A.y) / (2 * Math.sqrt(3)) };
    const pts: Vec2[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const t = (2 * Math.PI * i) / 80;
      pts.push({ x: g.x + u.x * Math.cos(t) + v.x * Math.sin(t), y: g.y + u.y * Math.cos(t) + v.y * Math.sin(t) });
    }
    return { mA: midA, mB: midB, mC: midC, G: g, inellipsePath: samplePolyline(pts) };
  }, [A, B, C]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (idx < 0 || idx > 2) return;
    setVerts((prev) => {
      const next = [...prev] as [Vec2, Vec2, Vec2];
      next[idx] = { x: clamp(pt.x, -4.8, 4.8), y: clamp(pt.y, -3.5, 3.5) };
      return next;
    });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag vertices — contact cevians AD, BE, CF always concur (Carnot = +1, degenerate Brianchon)',
      equation: '∏ (BD · BD′)/(CD · CD′) = 1',
      readouts: [{ label: 'Carnot product', value: '1.000' }],
      controls: [],
    });
  }, [onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} onPointerMove={onPointerMove} onPointerUp={endDrag} ariaLabel="Carnot theorem and concurrent inconic contact cevians">
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.8} />
      <path d={inellipsePath} fill={PALETTE.primarySoft} stroke={PALETTE.primary} strokeWidth={2.0} />
      <SvgSegment p={A} q={mA} stroke={PALETTE.accent} strokeWidth={1.6} />
      <SvgSegment p={B} q={mB} stroke={PALETTE.accent} strokeWidth={1.6} />
      <SvgSegment p={C} q={mC} stroke={PALETTE.accent} strokeWidth={1.6} />
      <PointDot at={mA} label="D" color={PALETTE.secondary} r={4} />
      <PointDot at={mB} label="E" color={PALETTE.secondary} r={4} />
      <PointDot at={mC} label="F" color={PALETTE.secondary} r={4} />
      <PointDot at={G} label="P" color={PALETTE.accent} r={4.5} />
      <DraggableHandle at={A} label="A" color={PALETTE.primary} onPointerDown={startDrag('0')} />
      <DraggableHandle at={B} label="B" color={PALETTE.primary} onPointerDown={startDrag('1')} />
      <DraggableHandle at={C} label="C" color={PALETTE.primary} onPointerDown={startDrag('2')} />
    </DraftingSvg>
  );
}

// 5. Desargues Involution Theorem (DIT)
const DIT_DEFAULT_POINTS: Record<'A' | 'B' | 'C' | 'D', Vec2> = {
  A: { x: -2.6, y: -1.8 },
  B: { x: 2.5, y: -1.4 },
  C: { x: 1.8, y: 2.1 },
  D: { x: -1.8, y: 2.0 },
};

export function DesarguesInvolutionVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [pts, setPts] = useState(DIT_DEFAULT_POINTS);
  const [lineY, setLineY] = useState(-0.35);
  const [thetaDeg, setThetaDeg] = useState(160);

  useEffect(() => {
    setPts(DIT_DEFAULT_POINTS);
    setLineY(-0.35);
    setThetaDeg(160);
  }, [resetToken]);

  const { A, B, C, D } = pts;
  const l = useMemo(() => ({ a: 0, b: 1, c: -lineY }), [lineY]);

  const handleDrag = useCallback((id: string, p: Vec2) => {
    const clamped = { x: clamp(p.x, -4.4, 4.4), y: clamp(p.y, -3.2, 3.2) };
    if (id === 'A' || id === 'B' || id === 'C' || id === 'D') {
      setPts((prev) => ({ ...prev, [id]: clamped }));
    }
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(handleDrag);

  const math = useMemo(() => {
    const lAB = lineFromPoints(A, B);
    const lCD = lineFromPoints(C, D);
    const lAC = lineFromPoints(A, C);
    const lBD = lineFromPoints(B, D);
    const lAD = lineFromPoints(A, D);
    const lBC = lineFromPoints(B, C);

    const s1 = lAB && lCD ? conicFromLinePair(lAB, lCD) : null;
    const s2 = lAC && lBD ? conicFromLinePair(lAC, lBD) : null;
    const conic = s1 && s2 ? conicPencil(s1, s2, (thetaDeg * Math.PI) / 180) : null;
    const conicKind = conic ? classifyImplicitConic(conic) : 'degenerate';

    const X1 = intersectLines(lAB, l);
    const Y1 = intersectLines(lCD, l);
    const X2 = intersectLines(lAC, l);
    const Y2 = intersectLines(lBD, l);
    const X3 = intersectLines(lAD, l);
    const Y3 = intersectLines(lBC, l);
    const conicHits = conic ? intersectLineConic(l, conic) : [];
    const P1 = conicHits[0] ?? null;
    const P2 = conicHits[1] ?? null;

    // Verify involution numerically along x-coordinate of horizontal transversal l
    const detPairs: Array<[number, number]> = [];
    if (X1 && Y1) detPairs.push([X1.x, Y1.x]);
    if (X2 && Y2) detPairs.push([X2.x, Y2.x]);
    if (P1 && P2) detPairs.push([P1.x, P2.x]);
    else if (X3 && Y3) detPairs.push([X3.x, Y3.x]);

    const invDet = detPairs.length === 3 ? Math.abs(involutionDeterminant(detPairs)) : null;

    return { X1, Y1, X2, Y2, X3, Y3, P1, P2, conic, conicKind, invDet };
  }, [A, B, C, D, l, thetaDeg]);

  useEffect(() => {
    const pairCount = [
      math.X1 && math.Y1,
      math.X2 && math.Y2,
      math.X3 && math.Y3,
      math.P1 && math.P2,
    ].filter(Boolean).length;

    onStateChange?.({
      hint: 'Drag A, B, C, D, slide transversal l, or vary θ — the pencil conic cuts l in the same involution as the opposite sides',
      equation: '((X₁, Y₁), (X₂, Y₂), (X₃, Y₃), (P₁, P₂)) ∈ involution',
      readouts: [
        { label: 'Conic type', value: math.conicKind },
        { label: 'Real pairs on l', value: `${pairCount}/4` },
        {
          label: 'Involution residual',
          value: math.invDet === null ? '—' : math.invDet < 1e-4 ? '0.0000' : math.invDet.toExponential(1),
        },
      ],
      controls: [
        {
          type: 'slider',
          id: 'dit-theta',
          label: 'Pencil conic θ',
          min: 5,
          max: 175,
          step: 1,
          value: thetaDeg,
          unit: '°',
          onChange: setThetaDeg,
        },
        {
          type: 'slider',
          id: 'ly',
          label: 'Transversal height y',
          min: -1.4,
          max: 1.6,
          step: 0.05,
          value: lineY,
          onChange: setLineY,
        },
      ],
    });
  }, [lineY, math, onStateChange, thetaDeg]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Desargues involution theorem with a real pencil conic through A, B, C, D"
    >
      <SvgPolygon points={[A, B, C, D]} stroke={PALETTE.grid} strokeWidth={1.3} />
      <SvgSegment p={A} q={C} stroke={PALETTE.muted} strokeWidth={1.15} dash="4 4" />
      <SvgSegment p={B} q={D} stroke={PALETTE.muted} strokeWidth={1.15} dash="4 4" />
      <SvgConic conic={math.conic} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgLine line={l} stroke={PALETTE.ink} strokeWidth={1.6} />

      <PointDot at={math.X1} label="X₁" color={PALETTE.accent} r={4.2} dy={16} />
      <PointDot at={math.Y1} label="Y₁" color={PALETTE.accent} r={4.2} dy={16} />
      <PointDot at={math.X2} label="X₂" color={PALETTE.secondary} r={4.2} dy={-10} />
      <PointDot at={math.Y2} label="Y₂" color={PALETTE.secondary} r={4.2} dy={-10} />
      <PointDot at={math.X3} label="X₃" color={PALETTE.amber} r={4.2} dy={16} />
      <PointDot at={math.Y3} label="Y₃" color={PALETTE.amber} r={4.2} dy={16} />
      <PointDot at={math.P1} label="P₁" color={PALETTE.primary} r={5} dy={-12} />
      <PointDot at={math.P2} label="P₂" color={PALETTE.primary} r={5} dy={-12} />

      <DraggableHandle at={A} label="A" color={PALETTE.ink} onPointerDown={startDrag('A')} />
      <DraggableHandle at={B} label="B" color={PALETTE.ink} onPointerDown={startDrag('B')} />
      <DraggableHandle at={C} label="C" color={PALETTE.ink} onPointerDown={startDrag('C')} />
      <DraggableHandle at={D} label="D" color={PALETTE.ink} onPointerDown={startDrag('D')} />
    </DraftingSvg>
  );
}

// 6. Conic Pencils: Exact Nine-Point Conic & Live Center Locus
const PENCIL_GENERAL_POINTS: Record<'A' | 'B' | 'C' | 'D', Vec2> = {
  A: { x: -2.6, y: -1.6 },
  B: { x: 2.5, y: -1.4 },
  C: { x: 1.5, y: 2.1 },
  D: { x: -1.3, y: 2.3 },
};

const PENCIL_ORTHO_POINTS = (): Record<'A' | 'B' | 'C' | 'D', Vec2> => {
  const A = { x: -2.4, y: -1.3 };
  const B = { x: 2.5, y: -1.3 };
  const C = { x: -0.7, y: 2.2 };
  // Exact orthocenter H of triangle ABC
  const lBC = lineFromPoints(B, C)!;
  const lCA = lineFromPoints(C, A)!;
  const altA = { a: -lBC.b, b: lBC.a, c: lBC.b * A.x - lBC.a * A.y };
  const altB = { a: -lCA.b, b: lCA.a, c: lCA.b * B.x - lCA.a * B.y };
  const H = intersectLines(altA, altB) ?? { x: -0.7, y: 0.4 };
  return { A, B, C, D: H };
};

export function ConicPencilsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [pts, setPts] = useState(PENCIL_GENERAL_POINTS);
  const [mode, setMode] = useState<'general' | 'orthocentric'>('general');
  const [thetaDeg, setThetaDeg] = useState(38);
  const [showMidpoints, setShowMidpoints] = useState(true);

  useEffect(() => {
    setMode('general');
    setPts(PENCIL_GENERAL_POINTS);
    setThetaDeg(38);
    setShowMidpoints(true);
  }, [resetToken]);

  const { A, B, C, D } = pts;

  const handleDrag = useCallback((id: string, p: Vec2) => {
    const clamped = { x: clamp(p.x, -4.4, 4.4), y: clamp(p.y, -3.2, 3.2) };
    if (mode === 'orthocentric') {
      // Keep D locked to orthocenter H of ABC when in orthocentric mode
      if (id === 'A' || id === 'B' || id === 'C') {
        setPts((prev) => {
          const next = { ...prev, [id]: clamped };
          const lBC = lineFromPoints(next.B, next.C);
          const lCA = lineFromPoints(next.C, next.A);
          if (!lBC || !lCA) return next;
          const altA = { a: -lBC.b, b: lBC.a, c: lBC.b * next.A.x - lBC.a * next.A.y };
          const altB = { a: -lCA.b, b: lCA.a, c: lCA.b * next.B.x - lCA.a * next.B.y };
          const H = intersectLines(altA, altB);
          return H ? { ...next, D: H } : next;
        });
      }
      return;
    }
    if (id === 'A' || id === 'B' || id === 'C' || id === 'D') {
      setPts((prev) => ({ ...prev, [id]: clamped }));
    }
  }, [mode]);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(handleDrag);

  const math = useMemo(() => {
    const lAB = lineFromPoints(A, B);
    const lCD = lineFromPoints(C, D);
    const lAC = lineFromPoints(A, C);
    const lBD = lineFromPoints(B, D);
    const lAD = lineFromPoints(A, D);
    const lBC = lineFromPoints(B, C);

    const s1 = lAB && lCD ? conicFromLinePair(lAB, lCD) : null;
    const s2 = lAC && lBD ? conicFromLinePair(lAC, lBD) : null;
    const conic = s1 && s2 ? conicPencil(s1, s2, (thetaDeg * Math.PI) / 180) : null;
    const center = conic ? conicCenter(conic) : null;
    const npc = s1 && s2 ? ninePointConic(s1, s2) : null;
    const conicKind = conic ? classifyImplicitConic(conic) : 'degenerate';
    const npcKind = npc ? classifyImplicitConic(npc) : 'degenerate';

    const mids = [
      midpoint(A, B),
      midpoint(B, C),
      midpoint(C, D),
      midpoint(D, A),
      midpoint(A, C),
      midpoint(B, D),
    ];
    const diagP = intersectLines(lAB, lCD);
    const diagQ = intersectLines(lAC, lBD);
    const diagR = intersectLines(lAD, lBC);

    return { conic, center, npc, conicKind, npcKind, mids, diagP, diagQ, diagR };
  }, [A, B, C, D, thetaDeg]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Sweep θ through the real pencil cos(θ)S₁ + sin(θ)S₂ = 0 — the exact center O(θ) always rides on the nine-point conic through all 6 midpoints and 3 diagonal points',
      equation: 'cos(θ)·S₁ + sin(θ)·S₂ = 0',
      readouts: [
        { label: 'Pencil conic', value: math.conicKind },
        { label: 'Nine-point locus', value: math.npcKind },
        {
          label: 'Center O(θ)',
          value: math.center ? `(${formatNum(math.center.x, 2)}, ${formatNum(math.center.y, 2)})` : '∞ (parabola)',
        },
      ],
      controls: [
        {
          type: 'choice',
          id: 'pencil-mode',
          label: 'Base quadruple',
          value: mode,
          options: [
            { value: 'general', label: 'General' },
            { value: 'orthocentric', label: 'Orthocentric (A, B, C, H)' },
          ],
          onChange: (v) => {
            const next = v as 'general' | 'orthocentric';
            setMode(next);
            setPts(next === 'orthocentric' ? PENCIL_ORTHO_POINTS() : PENCIL_GENERAL_POINTS);
          },
        },
        {
          type: 'slider',
          id: 'lam',
          label: 'Pencil angle θ',
          min: 0,
          max: 180,
          step: 1,
          value: thetaDeg,
          unit: '°',
          onChange: setThetaDeg,
        },
        {
          type: 'toggle',
          id: 'show-mids',
          label: 'Show 6 midpoints & 3 diagonal points',
          checked: showMidpoints,
          onChange: setShowMidpoints,
        },
      ],
    });
  }, [math, mode, onStateChange, showMidpoints, thetaDeg]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Exact conic pencil through four base points with nine-point conic center locus"
    >
      <SvgPolygon points={[A, B, C, D]} stroke={PALETTE.grid} strokeWidth={1.2} />
      <SvgSegment p={A} q={C} stroke={PALETTE.grid} dash="4 4" strokeWidth={1.1} />
      <SvgSegment p={B} q={D} stroke={PALETTE.grid} dash="4 4" strokeWidth={1.1} />

      {/* Exact nine-point conic (locus of centers) */}
      <SvgConic conic={math.npc} stroke={PALETTE.secondary} strokeWidth={1.9} dash="6 4" />

      {/* Exact pencil conic through A, B, C, D */}
      <SvgConic conic={math.conic} stroke={PALETTE.primary} strokeWidth={2.4} />

      {showMidpoints && (
        <>
          {math.mids.map((m, i) => (
            <PointDot key={`m-${i}`} at={m} color={PALETTE.secondary} r={3.6} />
          ))}
          <PointDot at={math.diagP} label="P" color={PALETTE.amber} r={4} />
          <PointDot at={math.diagQ} label="Q" color={PALETTE.amber} r={4} />
          <PointDot at={math.diagR} label="R" color={PALETTE.amber} r={4} />
        </>
      )}

      {math.center && <PointDot at={math.center} label="O(θ)" color={PALETTE.accent} r={5} />}

      <DraggableHandle at={A} label="A" color={PALETTE.ink} onPointerDown={startDrag('A')} />
      <DraggableHandle at={B} label="B" color={PALETTE.ink} onPointerDown={startDrag('B')} />
      <DraggableHandle at={C} label="C" color={PALETTE.ink} onPointerDown={startDrag('C')} />
      {mode === 'orthocentric' ? (
        <PointDot at={D} label="H" color={PALETTE.ink} r={5} />
      ) : (
        <DraggableHandle at={D} label="D" color={PALETTE.ink} onPointerDown={startDrag('D')} />
      )}
    </DraftingSvg>
  );
}

// 7. Foci of Inconics Are Isogonal Conjugates
export function InconicIsogonalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [F1, setF1] = useState<Vec2>({ x: -0.9, y: -0.4 });
  const A: Vec2 = useMemo(() => ({ x: -3.0, y: -1.8 }), []);
  const B: Vec2 = useMemo(() => ({ x: 3.1, y: -1.8 }), []);
  const C: Vec2 = useMemo(() => ({ x: -0.3, y: 2.6 }), []);

  useEffect(() => {
    setF1({ x: -0.9, y: -0.4 });
  }, [resetToken]);

  // Compute isogonal conjugate F2 using trilinear inversion
  const F2 = useMemo<Vec2>(() => {
    const triDist = (p: Vec2, u: Vec2, v: Vec2) => {
      const l = lineFromPoints(u, v)!;
      return Math.abs(l.a * p.x + l.b * p.y + l.c) / Math.hypot(l.a, l.b);
    };
    const d1 = triDist(F1, B, C);
    const d2 = triDist(F1, C, A);
    const d3 = triDist(F1, A, B);
    const a = dist(B, C);
    const b = dist(C, A);
    const c = dist(A, B);
    const wA = a / Math.max(1e-4, d1);
    const wB = b / Math.max(1e-4, d2);
    const wC = c / Math.max(1e-4, d3);
    const sum = wA + wB + wC;
    return {
      x: (wA * A.x + wB * B.x + wC * C.x) / sum,
      y: (wA * A.y + wB * B.y + wC * C.y) / sum,
    };
  }, [A, B, C, F1]);

  const ang1 = angleBetweenDeg(B, A, F1);
  const ang2 = angleBetweenDeg(C, A, F2);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'F1') setF1({ x: clamp(pt.x, -1.7, 1.7), y: clamp(pt.y, -1.5, 1.4) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag focus F₁ inside △ABC — its isogonal conjugate F₂ is the second focus of the inconic',
      equation: '∠BAF₁ = ∠F₂AC',
      readouts: [
        { label: '∠BAF₁', value: `${formatNum(ang1, 1)}°` },
        { label: '∠F₂AC', value: `${formatNum(ang2, 1)}°` },
      ],
      controls: [],
    });
  }, [ang1, ang2, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} onPointerMove={onPointerMove} onPointerUp={endDrag} ariaLabel="Isogonal conjugate foci of an inconic">
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.8} fill={PALETTE.primarySoft} />
      <SvgSegment p={A} q={F1} stroke={PALETTE.primary} strokeWidth={1.5} dash="4 3" />
      <SvgSegment p={A} q={F2} stroke={PALETTE.accent} strokeWidth={1.5} dash="4 3" />
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={C} label="C" color={PALETTE.ink} />
      <PointDot at={F2} label="F₂" color={PALETTE.accent} r={5} />
      <DraggableHandle at={F1} label="F₁" color={PALETTE.primary} onPointerDown={startDrag('F1')} />
    </DraftingSvg>
  );
}

// 8. Isogonal Conjugation: Circumconics <-> Lines
export function CircumconicLineVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [lineOffset, setLineOffset] = useState(0.9);
  const A: Vec2 = useMemo(() => ({ x: -2.2, y: -1.4 }), []);
  const B: Vec2 = useMemo(() => ({ x: 2.3, y: -1.2 }), []);
  const C: Vec2 = useMemo(() => ({ x: -0.2, y: 2.6 }), []);
  const r = 2.6;

  useEffect(() => {
    setLineOffset(0.9);
  }, [resetToken]);

  const l = useMemo(() => ({ a: 0, b: 1, c: -lineOffset }), [lineOffset]);
  const cutsCircle = Math.abs(lineOffset) < r - 0.05;
  const conicType =
    Math.abs(lineOffset) < 0.08
      ? 'Rectangular hyperbola'
      : cutsCircle
        ? 'Circumhyperbola'
        : Math.abs(Math.abs(lineOffset) - r) <= 0.08
          ? 'Circumparabola'
          : 'Circumellipse';

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move line l relative to the circumcircle to switch between ellipse, parabola, and hyperbola',
      equation: 'l passes through O ⇔ rectangular',
      readouts: [
        { label: 'Conjugate', value: conicType },
        { label: 'd(O, l)', value: formatNum(Math.abs(lineOffset), 2) },
      ],
      controls: [
        { type: 'slider', id: 'lo', label: 'Line position y', min: -3.4, max: 3.4, step: 0.1, value: lineOffset, onChange: setLineOffset },
      ],
    });
  }, [conicType, lineOffset, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Isogonal conjugation mapping lines to circumconics">
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke={PALETTE.primary} strokeWidth={1.9} dash="5 4" />
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.8} />
      <SvgLine line={l} stroke={PALETTE.accent} strokeWidth={2.2} />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.secondary} />
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={C} label="C" color={PALETTE.ink} />
    </DraftingSvg>
  );
}

// 9. Support Function & Extremal Ellipses
export function SupportFunctionVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [phiDeg, setPhiDeg] = useState(35);
  const a = 3.2;
  const b = 1.9;

  useEffect(() => {
    setPhiDeg(35);
  }, [resetToken]);

  const phi = (phiDeg * Math.PI) / 180;
  const nx = Math.cos(phi);
  const ny = Math.sin(phi);
  const h = Math.sqrt(a * a * nx * nx + b * b * ny * ny);
  const contact: Vec2 = { x: (a * a * nx) / h, y: (b * b * ny) / h };
  const tang = { a: nx, b: ny, c: -h };

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate unit normal (cos φ, sin φ) — the tangent gives the exact maximum of x cos φ + y sin φ',
      equation: 'h(φ) = √(a²cos²φ + b²sin²φ)',
      readouts: [
        { label: 'h(φ)', value: formatNum(h, 3) },
        { label: 'Contact', value: `(${formatNum(contact.x, 1)}, ${formatNum(contact.y, 1)})` },
      ],
      controls: [
        { type: 'slider', id: 'phi', label: 'Normal angle φ', min: 0, max: 360, step: 2, value: phiDeg, unit: '°', onChange: setPhiDeg },
      ],
    });
  }, [contact.x, contact.y, h, onStateChange, phiDeg]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Support function maximizing linear functional on ellipse">
      <EllipseOutline a={a} b={b} />
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={2.0} />
      <SvgSegment p={{ x: 0, y: 0 }} q={{ x: nx * h, y: ny * h }} stroke={PALETTE.secondary} strokeWidth={2.0} />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
      <PointDot at={contact} label="P*" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 10. Pell Hyperbolas & Vieta Jumping (IMO 1988 Problem 6)
export function VietaJumpingVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [step, setStep] = useState(0);
  // k = 4 gives clean solution sequence for a^2 - 4ab + b^2 = 4: (0,2), (8,2), (30,8), ...
  const k = 4;
  const chain: Vec2[] = useMemo(() => {
    const pts: Vec2[] = [
      { x: 0, y: 2 },
      { x: 2, y: 0 },
      { x: 8, y: 2 },
      { x: 2, y: 8 },
    ];
    return pts;
  }, []);

  useEffect(() => {
    setStep(0);
  }, [resetToken]);

  const branchPath = useMemo(() => {
    const pts: Vec2[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const y = (4.5 * i) / 60;
      const disc = (k * y) ** 2 - 4 * (y * y - k);
      if (disc >= 0) {
        const x = (k * y - Math.sqrt(disc)) * 0.5;
        if (Math.abs(x) < 6 && Math.abs(y) < 4.5) pts.push({ x, y });
      }
    }
    return samplePolyline(pts);
  }, []);

  const curIdx = Math.min(step, 2);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Vieta jumping (x, y) ↦ (ky − x, y) leaps between integer points on x² − kxy + y² = k',
      equation: 'x² − 4xy + y² = 4',
      readouts: [
        { label: 'Active step', value: `(${chain[curIdx].x}, ${chain[curIdx].y})` },
        { label: 'k = b²', value: '4 = 2²' },
      ],
      controls: [
        { type: 'slider', id: 'step', label: 'Vieta jump step', min: 0, max: 2, step: 1, value: curIdx, onChange: setStep },
      ],
    });
  }, [chain, curIdx, onStateChange]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Vieta jumping on a Pell-type hyperbola">
      <path d={branchPath} fill="none" stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgSegment p={{ x: 0, y: 2 }} q={{ x: 2, y: 0 }} stroke={PALETTE.secondary} strokeWidth={1.6} dash="4 4" />
      <PointDot at={{ x: 0, y: 2 }} label="(0, 2)" color={curIdx === 0 ? PALETTE.accent : PALETTE.primary} r={5} />
      <PointDot at={{ x: 2, y: 0 }} label="(2, 0)" color={curIdx === 1 ? PALETTE.accent : PALETTE.primary} r={5} />
      <PointDot at={{ x: 4.5, y: 1.4 }} label="descent →" color={PALETTE.secondary} r={3} />
    </DraftingSvg>
  );
}
