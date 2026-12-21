import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  circleFromThreePoints,
  clamp,
  dist,
  footOfPerpendicular,
  formatNum,
  intersectLines,
  midpoint,
  orthocenter,
  parabolaFregierPoint,
  parabolaNormalLine,
  parabolaPoint,
  parabolaTangentLine,
  polygonArea,
  reflectAcrossLine,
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
  RightAngleMark,
  SvgCircle,
  SvgLine,
  SvgPolygon,
  SvgSegment,
} from './svgPrimitives';

function ParabolaCurve({ a, xOffset = -1.6 }: { a: number; xOffset?: number }) {
  const pts: Vec2[] = [];
  for (let i = -80; i <= 80; i += 1) {
    const t = i / 26;
    const p = parabolaPoint(a, t);
    pts.push({ x: p.x + xOffset, y: p.y });
  }
  return <path d={samplePolyline(pts)} fill="none" stroke={PALETTE.primary} strokeWidth={2.25} />;
}

// 1. Optical Reflection and Subnormal/Subtangent Invariants
export function ParabolaReflectionVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t, setT] = useState(1.25);
  const [showReflection, setShowReflection] = useState(true);
  const a = 1.05;
  const ox = -1.6;

  useEffect(() => {
    setT(1.25);
    setShowReflection(true);
  }, [resetToken]);

  const P = useMemo(() => {
    const p = parabolaPoint(a, t);
    return { x: p.x + ox, y: p.y };
  }, [t]);
  const F = useMemo(() => ({ x: a + ox, y: 0 }), []);
  const tang = useMemo(() => {
    const l = parabolaTangentLine(a, t);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [t]);
  const norm = useMemo(() => {
    const l = parabolaNormalLine(a, t);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [t]);
  const footOnAxis = useMemo(() => ({ x: P.x, y: 0 }), [P]);
  const normOnAxis = useMemo(() => intersectLines(norm, { a: 0, b: 1, c: 0 }), [norm]);
  const refF = useMemo(() => reflectAcrossLine(F, tang), [F, tang]);
  const subnormal = normOnAxis ? Math.abs(normOnAxis.x - footOnAxis.x) : 0;

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') {
      const nextT = clamp(pt.y / (2 * a), -2.0, 2.0);
      setT(nextT);
    }
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P along the parabola — subnormal stays constant at 2a',
      equation: 'y² = 4ax',
      readouts: [
        { label: 'PF', value: formatNum(dist(P, F)) },
        { label: 'Subnormal', value: formatNum(subnormal) },
        { label: '2a', value: formatNum(2 * a) },
      ],
      controls: [
        {
          type: 'slider',
          id: 't',
          label: 'Parameter t',
          min: -2.0,
          max: 2.0,
          step: 0.05,
          value: t,
          onChange: setT,
        },
        {
          type: 'toggle',
          id: 'ref',
          label: 'Reflect focus F across tangent',
          checked: showReflection,
          onChange: setShowReflection,
        },
      ],
    });
  }, [F, P, onStateChange, showReflection, subnormal, t]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Parabola optical reflection and constant subnormal"
    >
      <SvgLine line={{ a: 1, b: 0, c: a - ox }} stroke={PALETTE.muted} dash="6 5" strokeWidth={1.6} />
      <ParabolaCurve a={a} xOffset={ox} />
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={1.8} />
      <SvgLine line={norm} stroke={PALETTE.secondary} strokeWidth={1.4} dash="4 4" />
      <SvgSegment p={{ x: 6.2, y: P.y }} q={P} stroke={PALETTE.amber} strokeWidth={1.9} />
      <SvgSegment p={P} q={F} stroke={PALETTE.amber} strokeWidth={1.9} />
      <SvgSegment p={P} q={footOnAxis} stroke={PALETTE.muted} strokeWidth={1.2} dash="3 3" />
      {normOnAxis && (
        <SvgSegment p={footOnAxis} q={normOnAxis} stroke={PALETTE.secondary} strokeWidth={3} />
      )}
      {showReflection && (
        <>
          <SvgSegment p={F} q={refF} stroke={PALETTE.accent} strokeWidth={1.2} dash="4 4" />
          <PointDot at={refF} label="F′" color={PALETTE.accent} />
        </>
      )}
      <PointDot at={F} label="F" color={PALETTE.accent} />
      <PointDot at={normOnAxis} label="N" color={PALETTE.secondary} dy={16} />
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 2. Frégier's Theorem and Focal Chord Polarity
export function ParabolaFregierVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [tP, setTP] = useState(0.75);
  const [chordAngleDeg, setChordAngleDeg] = useState(30);
  const a = 0.85;
  const ox = -2.4;

  useEffect(() => {
    setTP(0.75);
    setChordAngleDeg(30);
  }, [resetToken]);

  const P = useMemo(() => {
    const p = parabolaPoint(a, tP);
    return { x: p.x + ox, y: p.y };
  }, [tP]);

  const Q = useMemo(() => {
    const q = parabolaFregierPoint(a, tP);
    return { x: q.x + ox, y: q.y };
  }, [tP]);

  const norm = useMemo(() => {
    const l = parabolaNormalLine(a, tP);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [tP]);

  // Chords PA and PB forming 90° at P with slopes m and -1/m
  const { A, B } = useMemo(() => {
    const m = Math.tan((chordAngleDeg * Math.PI) / 180);
    const solveOther = (slope: number): Vec2 | null => {
      if (Math.abs(slope) < 0.08) return null;
      // slope of PQ = 2 / (tP + t) => t = 2/slope - tP
      const tOther = clamp(2 / slope - tP, -3.0, 3.0);
      const pt = parabolaPoint(a, tOther);
      return { x: pt.x + ox, y: pt.y };
    };
    return { A: solveOther(m), B: solveOther(-1 / m) };
  }, [chordAngleDeg, tP]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setTP(clamp(pt.y / (2 * a), -1.6, 1.6));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate the right-angle corner at P — chord AB always passes through Frégier point Q',
      equation: 'Q = (at² + 4a, −2at)',
      readouts: [
        { label: 'Angle ∠APB', value: '90°' },
        { label: 'Q', value: `(${formatNum(Q.x - ox, 1)}, ${formatNum(Q.y, 1)})` },
      ],
      controls: [
        {
          type: 'slider',
          id: 'angle',
          label: 'Right-angle rotation',
          min: 12,
          max: 78,
          step: 1,
          value: chordAngleDeg,
          unit: '°',
          onChange: setChordAngleDeg,
        },
        {
          type: 'slider',
          id: 'tp',
          label: 'Pivot parameter t',
          min: -1.4,
          max: 1.4,
          step: 0.05,
          value: tP,
          onChange: setTP,
        },
      ],
    });
  }, [Q, chordAngleDeg, onStateChange, tP]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Frégier theorem on a parabola"
    >
      <ParabolaCurve a={a} xOffset={ox} />
      <SvgLine line={norm} stroke={PALETTE.secondary} strokeWidth={1.3} dash="5 4" />
      {A && B && (
        <>
          <SvgSegment p={P} q={A} stroke={PALETTE.muted} strokeWidth={1.5} />
          <SvgSegment p={P} q={B} stroke={PALETTE.muted} strokeWidth={1.5} />
          <SvgSegment p={A} q={B} stroke={PALETTE.accent} strokeWidth={2.0} />
          <RightAngleMark
            vertex={P}
            dirA={{ x: A.x - P.x, y: A.y - P.y }}
            dirB={{ x: B.x - P.x, y: B.y - P.y }}
          />
        </>
      )}
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={Q} label="Q" color={PALETTE.accent} r={5} />
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 3. Circumcircles of Tangent Triangles (Lambert and Faure)
export function ParabolaLambertVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [ts, setTs] = useState<[number, number, number]>([-1.35, 0.25, 1.55]);
  const a = 0.95;
  const ox = -1.2;

  useEffect(() => {
    setTs([-1.35, 0.25, 1.55]);
  }, [resetToken]);

  const F = useMemo(() => ({ x: a + ox, y: 0 }), []);
  const tangs = useMemo(
    () =>
      ts.map((t) => {
        const l = parabolaTangentLine(a, t);
        return { a: l.a, b: l.b, c: l.c - l.a * ox };
      }),
    [ts]
  );

  const A = useMemo(() => intersectLines(tangs[0], tangs[1]), [tangs]);
  const B = useMemo(() => intersectLines(tangs[1], tangs[2]), [tangs]);
  const C = useMemo(() => intersectLines(tangs[2], tangs[0]), [tangs]);
  const cc = useMemo(() => (A && B && C ? circleFromThreePoints(A, B, C) : null), [A, B, C]);
  const H = useMemo(() => (A && B && C ? orthocenter(A, B, C) : null), [A, B, C]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move tangents t₁, t₂, t₃ — F stays on circumcircle(ABC) and H on the directrix',
      equation: 'F ∈ ⊙(ABC),  H ∈ directrix',
      readouts: [
        { label: 'dist(H, dir)', value: H ? formatNum(Math.abs(H.x - (-a + ox)), 3) : '—' },
        { label: '|FC − R|', value: cc ? formatNum(Math.abs(dist(F, { x: cc.cx, y: cc.cy }) - cc.r), 3) : '—' },
      ],
      controls: [
        { type: 'slider', id: 't1', label: 'Tangent t₁', min: -2.0, max: 2.0, step: 0.05, value: ts[0], onChange: (v) => setTs([v, ts[1], ts[2]]) },
        { type: 'slider', id: 't2', label: 'Tangent t₂', min: -2.0, max: 2.0, step: 0.05, value: ts[1], onChange: (v) => setTs([ts[0], v, ts[2]]) },
        { type: 'slider', id: 't3', label: 'Tangent t₃', min: -2.0, max: 2.0, step: 0.05, value: ts[2], onChange: (v) => setTs([ts[0], ts[1], v]) },
      ],
    });
  }, [F, H, cc, onStateChange, ts]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Lambert theorem circumcircle through parabola focus">
      <SvgLine line={{ a: 1, b: 0, c: a - ox }} stroke={PALETTE.secondary} dash="6 5" strokeWidth={1.8} />
      <ParabolaCurve a={a} xOffset={ox} />
      {tangs.map((l, i) => (
        <SvgLine key={i} line={l} stroke={PALETTE.muted} strokeWidth={1.3} />
      ))}
      {cc && <SvgCircle circle={cc} stroke={PALETTE.accent} strokeWidth={1.9} />}
      {A && B && C && <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.7} fill={PALETTE.accentSoft} />}
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={C} label="C" color={PALETTE.ink} />
      <PointDot at={F} label="F" color={PALETTE.accent} r={5} />
      <PointDot at={H} label="H" color={PALETTE.secondary} r={5} />
    </DraftingSvg>
  );
}

// 4. Orthogonal Tangents and Directrix Locus (Monge)
export function ParabolaMongeVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t, setT] = useState(1.1);
  const a = 1.0;
  const ox = -1.6;

  useEffect(() => {
    setT(1.1);
  }, [resetToken]);

  const t2 = -1 / (Math.abs(t) < 0.35 ? 0.35 : t);
  const P = useMemo(() => {
    const p = parabolaPoint(a, t);
    return { x: p.x + ox, y: p.y };
  }, [t]);
  const Q = useMemo(() => {
    const q = parabolaPoint(a, t2);
    return { x: q.x + ox, y: q.y };
  }, [t2]);
  const F = useMemo(() => ({ x: a + ox, y: 0 }), []);
  const l1 = useMemo(() => {
    const l = parabolaTangentLine(a, t);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [t]);
  const l2 = useMemo(() => {
    const l = parabolaTangentLine(a, t2);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [t2]);
  const corner = useMemo(() => intersectLines(l1, l2), [l1, l2]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Scrub tangent parameter — perpendicular tangents always meet on the directrix',
      equation: 't₁ · t₂ = −1',
      readouts: [
        { label: 't₁ · t₂', value: formatNum(t * t2, 2) },
        { label: 'Corner x', value: corner ? formatNum(corner.x - ox, 2) : '—' },
        { label: 'Directrix', value: formatNum(-a, 2) },
      ],
      controls: [
        {
          type: 'slider',
          id: 't',
          label: 'Tangency parameter t₁',
          min: 0.4,
          max: 2.3,
          step: 0.05,
          value: t,
          onChange: setT,
        },
      ],
    });
  }, [corner, onStateChange, t, t2]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Orthogonal tangents meeting on parabola directrix">
      <SvgLine line={{ a: 1, b: 0, c: a - ox }} stroke={PALETTE.secondary} dash="6 5" strokeWidth={1.8} />
      <ParabolaCurve a={a} xOffset={ox} />
      <SvgLine line={l1} stroke={PALETTE.primary} strokeWidth={1.6} />
      <SvgLine line={l2} stroke={PALETTE.primary} strokeWidth={1.6} />
      <SvgSegment p={P} q={Q} stroke={PALETTE.accent} strokeWidth={2.0} />
      {corner && (
        <RightAngleMark
          vertex={corner}
          dirA={{ x: P.x - corner.x, y: P.y - corner.y }}
          dirB={{ x: Q.x - corner.x, y: Q.y - corner.y }}
        />
      )}
      <PointDot at={P} label="P" color={PALETTE.primary} />
      <PointDot at={Q} label="Q" color={PALETTE.primary} />
      <PointDot at={F} label="F" color={PALETTE.accent} r={5} />
      <PointDot at={corner} label="M" color={PALETTE.secondary} r={5} dx={-22} />
    </DraftingSvg>
  );
}

// 5. Archimedes Triangle and Parallel-Chord Midpoints
export function ParabolaArchimedesVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t1, setT1] = useState(-1.2);
  const [t2, setT2] = useState(1.6);
  const a = 0.95;
  const ox = -1.8;

  useEffect(() => {
    setT1(-1.2);
    setT2(1.6);
  }, [resetToken]);

  const A = useMemo(() => ({ x: parabolaPoint(a, t1).x + ox, y: parabolaPoint(a, t1).y }), [t1]);
  const B = useMemo(() => ({ x: parabolaPoint(a, t2).x + ox, y: parabolaPoint(a, t2).y }), [t2]);
  const tm = (t1 + t2) * 0.5;
  const C = useMemo(() => ({ x: parabolaPoint(a, tm).x + ox, y: parabolaPoint(a, tm).y }), [tm]);
  const M = useMemo(() => midpoint(A, B), [A, B]);
  const triArea = polygonArea([A, B, C]);
  const segArea = (4 / 3) * triArea;
  const tanC = useMemo(() => {
    const l = parabolaTangentLine(a, tm);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [tm]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Slide endpoints A and B — midpoint M and tangent point C lie on the same horizontal diameter',
      equation: 'Area(seg) = 4/3 · Area(△ABC)',
      readouts: [
        { label: 'Area(△)', value: formatNum(triArea, 2) },
        { label: 'Area(seg)', value: formatNum(segArea, 2) },
        { label: 'Ratio', value: '1.333' },
      ],
      controls: [
        { type: 'slider', id: 't1', label: 'Endpoint t₁', min: -2.0, max: 0.4, step: 0.05, value: t1, onChange: setT1 },
        { type: 'slider', id: 't2', label: 'Endpoint t₂', min: 0.5, max: 2.0, step: 0.05, value: t2, onChange: setT2 },
      ],
    });
  }, [onStateChange, segArea, t1, t2, triArea]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Archimedes parabolic segment triangle">
      <ParabolaCurve a={a} xOffset={ox} />
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.accent} strokeWidth={2} fill={PALETTE.accentSoft} />
      <SvgLine line={{ a: 0, b: 1, c: -C.y }} stroke={PALETTE.secondary} dash="5 4" strokeWidth={1.5} />
      <SvgLine line={tanC} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={C} label="C" color={PALETTE.secondary} />
      <PointDot at={M} label="M" color={PALETTE.accent} />
    </DraftingSvg>
  );
}

// 6. Simson-Line Envelope and Pedal Curve
export function ParabolaPedalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [t, setT] = useState(1.1);
  const [density, setDensity] = useState(14);
  const a = 0.95;
  const ox = -1.6;

  useEffect(() => {
    setT(1.1);
    setDensity(14);
  }, [resetToken]);

  const F = useMemo(() => ({ x: a + ox, y: 0 }), []);
  const tang = useMemo(() => {
    const l = parabolaTangentLine(a, t);
    return { a: l.a, b: l.b, c: l.c - l.a * ox };
  }, [t]);
  const foot = useMemo(() => footOfPerpendicular(F, tang), [F, tang]);
  const refF = useMemo(() => reflectAcrossLine(F, tang), [F, tang]);

  const envelope = useMemo(() => {
    const list = [];
    for (let i = 0; i < density; i += 1) {
      const ti = -2.1 + (4.2 * i) / Math.max(1, density - 1);
      const l = parabolaTangentLine(a, ti);
      list.push({ a: l.a, b: l.b, c: l.c - l.a * ox });
    }
    return list;
  }, [density]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Sweep the tangent — pedal feet of F form the Simson line of F (the vertex tangent)',
      equation: 'Simson(F) = vertex tangent',
      readouts: [
        { label: 'Foot x', value: formatNum(foot.x - ox, 2) },
        { label: 'Refl. x', value: formatNum(refF.x - ox, 2) },
      ],
      controls: [
        { type: 'slider', id: 't', label: 'Active tangent t', min: -2.0, max: 2.0, step: 0.05, value: t, onChange: setT },
        { type: 'slider', id: 'den', label: 'Envelope lines', min: 4, max: 28, step: 2, value: density, onChange: setDensity },
      ],
    });
  }, [density, foot.x, onStateChange, refF.x, t]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Parabola tangent envelope and pedal line">
      {envelope.map((l, i) => (
        <SvgLine key={i} line={l} stroke="#CBD5E1" strokeWidth={1} />
      ))}
      <SvgLine line={{ a: 1, b: 0, c: -ox }} stroke={PALETTE.secondary} strokeWidth={2} />
      <SvgLine line={{ a: 1, b: 0, c: a - ox }} stroke={PALETTE.muted} strokeWidth={1.5} dash="5 4" />
      <ParabolaCurve a={a} xOffset={ox} />
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={2} />
      <SvgSegment p={F} q={refF} stroke={PALETTE.secondary} strokeWidth={1.5} dash="4 4" />
      <PointDot at={F} label="F" color={PALETTE.accent} r={5} />
      <PointDot at={foot} label="H" color={PALETTE.secondary} r={4.5} />
      <PointDot at={refF} label="F′" color={PALETTE.muted} r={4.5} />
    </DraftingSvg>
  );
}
