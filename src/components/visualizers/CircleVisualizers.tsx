import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clamp,
  footOfPerpendicular,
  formatNum,
  intersectLines,
  invertCircle,
  invertPoint,
  lineFromPoints,
  midpoint,
  orthocenter,
  polarOfPointCircle,
  powerOfPoint,
  radicalAxis,
  reflectAcrossLine,
  type Circle,
  type Vec2,
} from '../../lib/geometry';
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

function pointOnCircle(r: number, angle: number, cx = 0, cy = 0): Vec2 {
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

// 1. Power of a Point, Radical Axis, and Coaxal Pencils
export function PowerRadicalVisualizer({ showGrid, showPolePolar, resetToken, onStateChange }: VisualizerProps) {
  const [c1, setC1] = useState<Circle>({ cx: -1.7, cy: 0, r: 2.0 });
  const [c2, setC2] = useState<Circle>({ cx: 2.0, cy: 0, r: 1.5 });
  const [probe, setProbe] = useState<Vec2>({ x: 0.3, y: 2.4 });
  const [snapOrthogonal, setSnapOrthogonal] = useState(false);

  useEffect(() => {
    setC1({ cx: -1.7, cy: 0, r: 2.0 });
    setC2({ cx: 2.0, cy: 0, r: 1.5 });
    setProbe({ x: 0.3, y: 2.4 });
    setSnapOrthogonal(false);
  }, [resetToken]);

  const effectiveR2 = useMemo(() => {
    if (!snapOrthogonal) return c2.r;
    const d = Math.hypot(c2.cx - c1.cx, c2.cy - c1.cy);
    if (d > c1.r + 0.1) return Math.sqrt(d * d - c1.r * c1.r);
    return c2.r;
  }, [c1, c2, snapOrthogonal]);

  const circle2 = useMemo(() => ({ ...c2, r: effectiveR2 }), [c2, effectiveR2]);
  const axis = useMemo(() => radicalAxis(c1, circle2), [c1, circle2]);
  const p1 = powerOfPoint(probe, c1);
  const p2 = powerOfPoint(probe, circle2);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const x = clamp(pt.x, -4.8, 4.8);
    const y = clamp(pt.y, -3.6, 3.6);
    if (id === 'c1') setC1((prev) => ({ ...prev, cx: x, cy: y }));
    if (id === 'c2') setC2((prev) => ({ ...prev, cx: x, cy: y }));
    if (id === 'p') setProbe({ x, y });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag circle centers O1, O2 or point P',
      equation: 'PA · PB = d² − r²',
      readouts: [
        { label: 'Pow(P, ω₁)', value: formatNum(p1) },
        { label: 'Pow(P, ω₂)', value: formatNum(p2) },
        { label: 'Δ Power', value: formatNum(p1 - p2) },
      ],
      controls: [
        {
          type: 'slider',
          id: 'r1',
          label: 'Radius r₁',
          min: 0.4,
          max: 3.0,
          step: 0.1,
          value: c1.r,
          onChange: (v) => setC1((prev) => ({ ...prev, r: v })),
        },
        {
          type: 'slider',
          id: 'r2',
          label: 'Radius r₂',
          min: 0.4,
          max: 3.0,
          step: 0.1,
          value: Number(effectiveR2.toFixed(2)),
          onChange: (v) => {
            setSnapOrthogonal(false);
            setC2((prev) => ({ ...prev, r: v }));
          },
        },
        {
          type: 'toggle',
          id: 'ortho',
          label: 'Snap ω₂ orthogonal to ω₁',
          checked: snapOrthogonal,
          onChange: setSnapOrthogonal,
        },
      ],
    });
  }, [c1.r, effectiveR2, onStateChange, p1, p2, snapOrthogonal]);

  const polar1 = showPolePolar ? polarOfPointCircle(probe, c1) : null;
  const polar2 = showPolePolar ? polarOfPointCircle(probe, circle2) : null;

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Power of a point and radical axis of two circles"
    >
      <SvgLine line={axis} stroke={PALETTE.accent} strokeWidth={2.1} />
      <SvgCircle circle={c1} stroke={PALETTE.primary} strokeWidth={2.2} fill={PALETTE.primarySoft} />
      <SvgCircle circle={circle2} stroke={PALETTE.secondary} strokeWidth={2.2} fill={PALETTE.secondarySoft} />
      <SvgSegment p={{ x: c1.cx, y: c1.cy }} q={{ x: circle2.cx, y: circle2.cy }} stroke={PALETTE.muted} dash="5 5" />
      <SvgSegment p={probe} q={{ x: c1.cx, y: c1.cy }} stroke={PALETTE.primary} strokeWidth={1.3} dash="4 4" />
      <SvgSegment p={probe} q={{ x: circle2.cx, y: circle2.cy }} stroke={PALETTE.secondary} strokeWidth={1.3} dash="4 4" />
      {polar1 && <SvgLine line={polar1} stroke={PALETTE.primary} strokeWidth={1.2} dash="4 4" />}
      {polar2 && <SvgLine line={polar2} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 4" />}
      <DraggableHandle at={{ x: c1.cx, y: c1.cy }} label="O₁" color={PALETTE.primary} onPointerDown={startDrag('c1')} />
      <DraggableHandle at={{ x: circle2.cx, y: circle2.cy }} label="O₂" color={PALETTE.secondary} onPointerDown={startDrag('c2')} />
      <DraggableHandle at={probe} label="P" color={PALETTE.accent} onPointerDown={startDrag('p')} />
    </DraftingSvg>
  );
}

// 2. Circle Inversion and Apollonian Circles
export function InversionApolloniusVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [invR, setInvR] = useState(2.2);
  const [target, setTarget] = useState<Circle>({ cx: 2.3, cy: 0.4, r: 1.4 });
  const [showApollonian, setShowApollonian] = useState(false);

  useEffect(() => {
    setInvR(2.2);
    setTarget({ cx: 2.3, cy: 0.4, r: 1.4 });
    setShowApollonian(false);
  }, [resetToken]);

  const invCircle: Circle = useMemo(() => ({ cx: 0, cy: 0, r: invR }), [invR]);
  const inverted = useMemo(() => invertCircle(target, invCircle), [target, invCircle]);
  const distFromOrigin = Math.hypot(target.cx, target.cy);
  const mapsToLine = inverted?.kind === 'line';

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'target') {
      setTarget((prev) => ({
        ...prev,
        cx: clamp(pt.x, -4.5, 4.5),
        cy: clamp(pt.y, -3.5, 3.5),
      }));
    }
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag center C onto the dashed inversion circle to send it to a line',
      equation: 'OP · OP′ = R²',
      readouts: [
        { label: 'OC', value: formatNum(distFromOrigin) },
        { label: 'Image', value: mapsToLine ? 'Line' : 'Circle' },
        { label: 'R²', value: formatNum(invR * invR) },
      ],
      controls: [
        {
          type: 'slider',
          id: 'invR',
          label: 'Inversion radius R',
          min: 1.0,
          max: 3.4,
          step: 0.1,
          value: invR,
          onChange: setInvR,
        },
        {
          type: 'slider',
          id: 'tr',
          label: 'Circle radius r',
          min: 0.6,
          max: 2.6,
          step: 0.1,
          value: target.r,
          onChange: (v) => setTarget((prev) => ({ ...prev, r: v })),
        },
        {
          type: 'toggle',
          id: 'apol',
          label: 'Show Apollonian coaxal pair',
          checked: showApollonian,
          onChange: setShowApollonian,
        },
      ],
    });
  }, [distFromOrigin, invR, mapsToLine, onStateChange, showApollonian, target.r]);

  const samplePt = useMemo(
    () => ({ x: target.cx - target.r, y: target.cy }),
    [target]
  );
  const invSample = useMemo(() => invertPoint(samplePt, { x: 0, y: 0 }, invR), [invR, samplePt]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Circle inversion and generalized circle image"
    >
      <SvgCircle circle={invCircle} stroke={PALETTE.muted} strokeWidth={1.6} dash="6 5" />
      {showApollonian && (
        <>
          <SvgCircle circle={{ cx: -2.0, cy: 0, r: 1.0 }} stroke="#CBD5E1" strokeWidth={1.3} dash="3 3" />
          <SvgCircle circle={{ cx: 2.0, cy: 0, r: 1.0 }} stroke="#CBD5E1" strokeWidth={1.3} dash="3 3" />
          <SvgCircle circle={{ cx: -3.2, cy: 0, r: 2.5 }} stroke="#CBD5E1" strokeWidth={1.2} dash="3 3" />
          <SvgCircle circle={{ cx: 3.2, cy: 0, r: 2.5 }} stroke="#CBD5E1" strokeWidth={1.2} dash="3 3" />
        </>
      )}
      <SvgCircle circle={target} stroke={PALETTE.primary} strokeWidth={2.2} fill={PALETTE.primarySoft} />
      {inverted?.kind === 'circle' && (
        <SvgCircle circle={inverted.circle} stroke={PALETTE.accent} strokeWidth={2.2} fill={PALETTE.accentSoft} />
      )}
      {inverted?.kind === 'line' && (
        <SvgLine line={inverted.line} stroke={PALETTE.accent} strokeWidth={2.4} />
      )}
      <SvgSegment p={{ x: 0, y: 0 }} q={samplePt} stroke={PALETTE.secondary} dash="4 4" strokeWidth={1.3} />
      {invSample && (
        <SvgSegment p={{ x: 0, y: 0 }} q={invSample} stroke={PALETTE.secondary} dash="4 4" strokeWidth={1.3} />
      )}
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
      <PointDot at={samplePt} label="P" color={PALETTE.secondary} />
      {invSample && <PointDot at={invSample} label="P′" color={PALETTE.accent} />}
      <DraggableHandle
        at={{ x: target.cx, y: target.cy }}
        label="C"
        color={PALETTE.primary}
        onPointerDown={startDrag('target')}
      />
    </DraftingSvg>
  );
}

// 3. Steiner's Porism (Tangent Circle Chains)
export function SteinerPorismVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [n, setN] = useState(6);
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [ecc, setEcc] = useState(0.32);
  const [showAnnulus, setShowAnnulus] = useState(false);

  useEffect(() => {
    setN(6);
    setPhaseDeg(0);
    setEcc(0.32);
    setShowAnnulus(false);
  }, [resetToken]);

  const { svgRef } = useSvgDrag(() => undefined);

  const outerR = 3.2;
  // Concentric annulus ratio satisfying Steiner closure for n circles
  const s = Math.sin(Math.PI / n);
  const innerConcentricR = ((1 - s) / (1 + s)) * outerR;
  const ringMidR = (outerR + innerConcentricR) * 0.5;
  const beadR = (outerR - innerConcentricR) * 0.5;

  // Möbius-like inversion center mapping concentric annulus -> eccentric Steiner pair
  const invCenter: Vec2 = useMemo(() => ({ x: 0, y: -ecc * 14 }), [ecc]);
  const invR = 12.2;

  const transformCircle = useCallback(
    (c: Circle): Circle => {
      if (showAnnulus || ecc < 0.01) return c;
      const res = invertCircle(c, { cx: invCenter.x, cy: invCenter.y, r: invR });
      if (res && res.kind === 'circle') {
        return { cx: res.circle.cx, cy: res.circle.cy + 1.0, r: res.circle.r };
      }
      return c;
    },
    [ecc, invCenter, showAnnulus]
  );

  // Recenter cleanly for display
  const rawOuter = useMemo(() => transformCircle({ cx: 0, cy: 0, r: outerR }), [transformCircle]);
  const scaleFactor = outerR / rawOuter.r;
  const recenter = useCallback(
    (c: Circle): Circle => ({
      cx: (c.cx - rawOuter.cx) * scaleFactor,
      cy: (c.cy - rawOuter.cy) * scaleFactor,
      r: c.r * scaleFactor,
    }),
    [rawOuter, scaleFactor]
  );

  const outerDisplay = useMemo(() => recenter(rawOuter), [recenter, rawOuter]);
  const innerDisplay = useMemo(
    () => recenter(transformCircle({ cx: 0, cy: 0, r: innerConcentricR })),
    [innerConcentricR, recenter, transformCircle]
  );

  const beads = useMemo(() => {
    const rad0 = (phaseDeg * Math.PI) / 180;
    return Array.from({ length: n }, (_, k) => {
      const ang = rad0 + (2 * Math.PI * k) / n;
      const c: Circle = { cx: ringMidR * Math.cos(ang), cy: ringMidR * Math.sin(ang), r: beadR };
      return recenter(transformCircle(c));
    });
  }, [beadR, n, phaseDeg, recenter, ringMidR, transformCircle]);

  useEffect(() => {
    onStateChange?.({
      hint: 'Scrub starting angle to see the chain close at every position',
      equation: 'sin(π/n) = (R − r) / (R + r)',
      readouts: [
        { label: 'Chain n', value: String(n) },
        { label: 'Phase', value: `${phaseDeg}°` },
        { label: 'Closed', value: 'Yes' },
      ],
      controls: [
        {
          type: 'slider',
          id: 'n',
          label: 'Chain count n',
          min: 3,
          max: 12,
          step: 1,
          value: n,
          onChange: setN,
        },
        {
          type: 'slider',
          id: 'phase',
          label: 'Start angle',
          min: 0,
          max: 360,
          step: 1,
          value: phaseDeg,
          unit: '°',
          onChange: setPhaseDeg,
        },
        {
          type: 'slider',
          id: 'ecc',
          label: 'Eccentricity',
          min: 0,
          max: 0.55,
          step: 0.02,
          value: ecc,
          onChange: setEcc,
        },
        {
          type: 'toggle',
          id: 'annulus',
          label: 'Concentric annulus preview',
          checked: showAnnulus,
          onChange: setShowAnnulus,
        },
      ],
    });
  }, [ecc, n, onStateChange, phaseDeg, showAnnulus]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Steiner porism tangent circle chain">
      <SvgCircle circle={outerDisplay} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgCircle circle={innerDisplay} stroke={PALETTE.primary} strokeWidth={2.2} />
      {beads.map((b, i) => (
        <SvgCircle
          key={i}
          circle={b}
          stroke={i === 0 ? PALETTE.accent : PALETTE.secondary}
          strokeWidth={i === 0 ? 2.1 : 1.7}
          fill={i === 0 ? PALETTE.accentSoft : PALETTE.secondarySoft}
        />
      ))}
    </DraftingSvg>
  );
}

// 4. Brocard's Theorem and Self-Polar Triangles
export function BrocardVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [angles, setAngles] = useState<[number, number, number, number]>([0.35, 1.85, 3.35, 4.95]);
  const [showLinks, setShowLinks] = useState(true);
  const r = 2.6;

  useEffect(() => {
    setAngles([0.35, 1.85, 3.35, 4.95]);
    setShowLinks(true);
  }, [resetToken]);

  const pts = useMemo(() => angles.map((a) => pointOnCircle(r, a)), [angles]);
  const [A, B, C, D] = pts;
  const P = useMemo(() => intersectLines(lineFromPoints(A, C), lineFromPoints(B, D)), [A, B, C, D]);
  const Q = useMemo(() => intersectLines(lineFromPoints(A, B), lineFromPoints(C, D)), [A, B, C, D]);
  const R = useMemo(() => intersectLines(lineFromPoints(A, D), lineFromPoints(B, C)), [A, B, C, D]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
    const ang = Math.atan2(pt.y, pt.x);
    setAngles((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[idx] = ang;
      return next;
    });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag A, B, C, D around the circumcircle',
      equation: 'O is orthocenter of △PQR',
      readouts: [
        { label: 'P', value: P ? `(${formatNum(P.x, 1)}, ${formatNum(P.y, 1)})` : '∞' },
        { label: 'OP ⊥ QR', value: showLinks ? 'Shown' : 'Hidden' },
      ],
      controls: [
        {
          type: 'toggle',
          id: 'links',
          label: 'Show O-to-diagonal altitude links',
          checked: showLinks,
          onChange: setShowLinks,
        },
      ],
    });
  }, [P, onStateChange, showLinks]);

  const labels = ['A', 'B', 'C', 'D'];

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Brocard theorem and self-polar diagonal triangle"
    >
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgPolygon points={[A, B, C, D]} stroke={PALETTE.ink} strokeWidth={1.6} />
      <SvgSegment p={A} q={C} stroke={PALETTE.muted} dash="4 4" />
      <SvgSegment p={B} q={D} stroke={PALETTE.muted} dash="4 4" />
      {Q && <SvgSegment p={A} q={Q} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />}
      {Q && <SvgSegment p={D} q={Q} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />}
      {R && <SvgSegment p={A} q={R} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />}
      {R && <SvgSegment p={B} q={R} stroke={PALETTE.muted} strokeWidth={1.1} dash="3 3" />}
      {P && Q && R && (
        <SvgPolygon points={[P, Q, R]} stroke={PALETTE.accent} strokeWidth={2} fill={PALETTE.accentSoft} />
      )}
      {showLinks && Q && R && (
        <SvgLine line={lineFromPoints({ x: 0, y: 0 }, P ?? { x: 0, y: 1 })} stroke={PALETTE.secondary} dash="5 4" strokeWidth={1.4} />
      )}
      {showLinks && P && R && (
        <SvgLine line={lineFromPoints({ x: 0, y: 0 }, Q ?? { x: 1, y: 0 })} stroke={PALETTE.secondary} dash="5 4" strokeWidth={1.4} />
      )}
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.secondary} />
      <PointDot at={P} label="P" color={PALETTE.accent} />
      <PointDot at={Q} label="Q" color={PALETTE.accent} />
      <PointDot at={R} label="R" color={PALETTE.accent} />
      {pts.map((pt, i) => (
        <DraggableHandle key={i} at={pt} label={labels[i]} color={PALETTE.primary} onPointerDown={startDrag(String(i))} />
      ))}
    </DraftingSvg>
  );
}

// 5. Pascal and Brianchon on Circles
export function PascalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const defaultAngles = useMemo(() => [0.2, 1.15, 2.0, 2.95, 4.1, 5.2], []);
  const [angles, setAngles] = useState<number[]>(defaultAngles);
  const [perm, setPerm] = useState<'cyclic' | 'star' | 'crossed'>('cyclic');
  const r = 2.65;

  useEffect(() => {
    setAngles(defaultAngles);
    setPerm('cyclic');
  }, [defaultAngles, resetToken]);

  const order = useMemo(
    () => (perm === 'cyclic' ? [0, 1, 2, 3, 4, 5] : perm === 'star' ? [0, 2, 4, 1, 3, 5] : [0, 1, 3, 2, 4, 5]),
    [perm]
  );
  const basePts = useMemo(() => angles.map((a) => pointOnCircle(r, a)), [angles]);
  const hex = useMemo(() => order.map((idx) => basePts[idx]), [basePts, order]);

  const L1 = useMemo(() => intersectLines(lineFromPoints(hex[0], hex[1]), lineFromPoints(hex[3], hex[4])), [hex]);
  const L2 = useMemo(() => intersectLines(lineFromPoints(hex[1], hex[2]), lineFromPoints(hex[4], hex[5])), [hex]);
  const L3 = useMemo(() => intersectLines(lineFromPoints(hex[2], hex[3]), lineFromPoints(hex[5], hex[0])), [hex]);
  const pascalLine = useMemo(() => {
    if (L1 && L2) return lineFromPoints(L1, L2);
    if (L2 && L3) return lineFromPoints(L2, L3);
    if (L1 && L3) return lineFromPoints(L1, L3);
    return null;
  }, [L1, L2, L3]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    const ang = Math.atan2(pt.y, pt.x);
    setAngles((prev) => prev.map((val, i) => (i === idx ? ang : val)));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag any vertex on the circle or switch the hexagon ordering',
      equation: 'X, Y, Z are collinear',
      readouts: [
        { label: 'Order', value: order.map((i) => String.fromCharCode(65 + i)).join('') },
        { label: 'Pascal pts', value: [L1, L2, L3].filter(Boolean).length.toString() + '/3' },
      ],
      controls: [
        {
          type: 'choice',
          id: 'perm',
          label: 'Vertex permutation',
          value: perm,
          options: [
            { value: 'cyclic', label: 'ABCDEF' },
            { value: 'star', label: 'ACEBDF' },
            { value: 'crossed', label: 'ABDCFE' },
          ],
          onChange: (v) => setPerm(v as 'cyclic' | 'star' | 'crossed'),
        },
      ],
    });
  }, [L1, L2, L3, onStateChange, order, perm]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Pascal line of an inscribed hexagon"
    >
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke={PALETTE.primary} strokeWidth={2.1} />
      <SvgPolygon points={hex} stroke={PALETTE.ink} strokeWidth={1.6} />
      <SvgLine line={pascalLine} stroke={PALETTE.accent} strokeWidth={2.2} />
      {L1 && <SvgSegment p={hex[0]} q={L1} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      {L1 && <SvgSegment p={hex[3]} q={L1} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      {L2 && <SvgSegment p={hex[1]} q={L2} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      {L2 && <SvgSegment p={hex[4]} q={L2} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      {L3 && <SvgSegment p={hex[2]} q={L3} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      {L3 && <SvgSegment p={hex[5]} q={L3} stroke={PALETTE.muted} strokeWidth={1} dash="3 3" />}
      <PointDot at={L1} label="X" color={PALETTE.accent} />
      <PointDot at={L2} label="Y" color={PALETTE.accent} />
      <PointDot at={L3} label="Z" color={PALETTE.accent} />
      {basePts.map((pt, i) => (
        <DraggableHandle
          key={i}
          at={pt}
          label={String.fromCharCode(65 + i)}
          color={PALETTE.primary}
          onPointerDown={startDrag(String(i))}
        />
      ))}
    </DraftingSvg>
  );
}

// 6. Simson Line, Steiner Line, and Nine-Point Circle
export function SimsonSteinerVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [pAngle, setPAngle] = useState(0.95);
  const [showSteiner, setShowSteiner] = useState(true);
  const r = 2.65;
  const A = useMemo(() => pointOnCircle(r, 1.85), []);
  const B = useMemo(() => pointOnCircle(r, 3.65), []);
  const C = useMemo(() => pointOnCircle(r, 5.75), []);
  const P = useMemo(() => pointOnCircle(r, pAngle), [pAngle]);

  useEffect(() => {
    setPAngle(0.95);
    setShowSteiner(true);
  }, [resetToken]);

  const lBC = useMemo(() => lineFromPoints(B, C)!, [B, C]);
  const lCA = useMemo(() => lineFromPoints(C, A)!, [C, A]);
  const lAB = useMemo(() => lineFromPoints(A, B)!, [A, B]);

  const fA = footOfPerpendicular(P, lBC);
  const fB = footOfPerpendicular(P, lCA);
  const fC = footOfPerpendicular(P, lAB);
  const rA = reflectAcrossLine(P, lBC);
  const rB = reflectAcrossLine(P, lCA);
  const rC = reflectAcrossLine(P, lAB);
  const H = useMemo(() => orthocenter(A, B, C), [A, B, C]);
  const simson = useMemo(() => lineFromPoints(fA, fB) ?? lineFromPoints(fA, fC), [fA, fB, fC]);
  const steiner = useMemo(() => lineFromPoints(rA, rB) ?? lineFromPoints(rA, rC), [rA, rB, rC]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setPAngle(Math.atan2(pt.y, pt.x));
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P — the Steiner line is the homothety (P, 2) of the Simson line and passes through H',
      equation: 'Simson line bisects PH',
      readouts: [
        { label: 'Arc P', value: `${Math.round(((pAngle * 180) / Math.PI + 360) % 360)}°` },
        { label: 'H', value: H ? `(${formatNum(H.x, 1)}, ${formatNum(H.y, 1)})` : '—' },
      ],
      controls: [
        {
          type: 'toggle',
          id: 'steiner',
          label: 'Show Steiner reflection line through H',
          checked: showSteiner,
          onChange: setShowSteiner,
        },
      ],
    });
  }, [H, onStateChange, pAngle, showSteiner]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Simson line and Steiner reflection line"
    >
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke={PALETTE.primary} strokeWidth={2} />
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.8} />
      <SvgSegment p={P} q={fA} stroke={PALETTE.muted} dash="3 3" strokeWidth={1.2} />
      <SvgSegment p={P} q={fB} stroke={PALETTE.muted} dash="3 3" strokeWidth={1.2} />
      <SvgSegment p={P} q={fC} stroke={PALETTE.muted} dash="3 3" strokeWidth={1.2} />
      <SvgLine line={simson} stroke={PALETTE.accent} strokeWidth={2.2} />
      {showSteiner && <SvgLine line={steiner} stroke={PALETTE.secondary} strokeWidth={1.9} dash="6 4" />}
      {showSteiner && <PointDot at={rA} color={PALETTE.secondary} r={3.5} />}
      {showSteiner && <PointDot at={rB} color={PALETTE.secondary} r={3.5} />}
      {showSteiner && <PointDot at={rC} color={PALETTE.secondary} r={3.5} />}
      <PointDot at={A} label="A" color={PALETTE.ink} />
      <PointDot at={B} label="B" color={PALETTE.ink} />
      <PointDot at={C} label="C" color={PALETTE.ink} />
      <PointDot at={H} label="H" color={PALETTE.secondary} />
      {H && <PointDot at={midpoint(P, H)} color={PALETTE.ink} r={3} />}
      <PointDot at={fA} color={PALETTE.accent} r={3.5} />
      <PointDot at={fB} color={PALETTE.accent} r={3.5} />
      <PointDot at={fC} color={PALETTE.accent} r={3.5} />
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 7. Butterfly Theorem (restored per v2.2 correction)
export function ButterflyCrossRatioVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [mOffset, setMOffset] = useState(0);
  const [angA, setAngA] = useState(1.1);
  const [angC, setAngC] = useState(2.25);
  const r = 2.65;
  const yPQ = -0.85;

  useEffect(() => {
    setMOffset(0);
    setAngA(1.1);
    setAngC(2.25);
  }, [resetToken]);

  const { P, Q, M, A, B, C, D, X, Y, mx, my } = useMemo(() => {
    const xEnd = Math.sqrt(Math.max(0.2, r * r - yPQ * yPQ));
    const pPt: Vec2 = { x: -xEnd, y: yPQ };
    const qPt: Vec2 = { x: xEnd, y: yPQ };
    const mPt: Vec2 = { x: mOffset, y: yPQ };
    const chordOther = (ang: number): { p1: Vec2; p2: Vec2 } => {
      const p1: Vec2 = { x: r * Math.cos(ang), y: r * Math.sin(ang) };
      const dx = p1.x - mPt.x;
      const dy = p1.y - mPt.y;
      const Acoef = dx * dx + dy * dy;
      const Bcoef = 2 * (mPt.x * dx + mPt.y * dy);
      const Ccoef = mPt.x * mPt.x + mPt.y * mPt.y - r * r;
      const disc = Math.max(0, Bcoef * Bcoef - 4 * Acoef * Ccoef);
      const tOther = (-Bcoef - Math.sqrt(disc)) / (2 * Acoef);
      const p2: Vec2 = { x: mPt.x + dx * tOther, y: mPt.y + dy * tOther };
      return { p1, p2 };
    };
    const ch1 = chordOther(angA);
    const ch2 = chordOther(angC);
    const lPQ = lineFromPoints(pPt, qPt)!;
    const xPt = intersectLines(lineFromPoints(ch1.p1, ch2.p2), lPQ);
    const yPt = intersectLines(lineFromPoints(ch1.p2, ch2.p1), lPQ);
    return {
      P: pPt,
      Q: qPt,
      M: mPt,
      A: ch1.p1,
      B: ch1.p2,
      C: ch2.p1,
      D: ch2.p2,
      X: xPt,
      Y: yPt,
      mx: xPt ? Math.hypot(xPt.x - mPt.x, xPt.y - mPt.y) : 0,
      my: yPt ? Math.hypot(yPt.x - mPt.x, yPt.y - mPt.y) : 0,
    };
  }, [angA, angC, mOffset]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'M is the midpoint of PQ — chords AB and CD through M always cut equal segments MX = MY',
      equation: 'MX = MY (Butterfly Theorem)',
      readouts: [
        { label: 'MX', value: formatNum(mx, 3) },
        { label: 'MY', value: formatNum(my, 3) },
        { label: '|MX − MY|', value: formatNum(Math.abs(mx - my), 3) },
      ],
      controls: [
        { type: 'slider', id: 'angA', label: 'Chord AB angle', min: 0.4, max: 1.55, step: 0.02, value: angA, onChange: setAngA },
        { type: 'slider', id: 'angC', label: 'Chord CD angle', min: 1.75, max: 2.8, step: 0.02, value: angC, onChange: setAngC },
        { type: 'slider', id: 'mOff', label: 'Shift midpoint M (test break)', min: -0.6, max: 0.6, step: 0.05, value: mOffset, onChange: setMOffset },
      ],
    });
  }, [angA, angC, mOffset, mx, my, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      ariaLabel="Butterfly theorem showing equal segments MX and MY"
    >
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgSegment p={P} q={Q} stroke={PALETTE.ink} strokeWidth={1.8} />
      <SvgSegment p={A} q={B} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <SvgSegment p={C} q={D} stroke={PALETTE.secondary} strokeWidth={1.6} />
      <SvgSegment p={A} q={D} stroke={PALETTE.accent} strokeWidth={1.8} />
      <SvgSegment p={B} q={C} stroke={PALETTE.accent} strokeWidth={1.8} />
      <PointDot at={P} label="P" color={PALETTE.ink} />
      <PointDot at={Q} label="Q" color={PALETTE.ink} />
      <PointDot at={M} label="M" color={PALETTE.ink} r={4.5} dy={16} />
      <PointDot at={X} label="X" color={PALETTE.accent} r={4.5} dy={16} />
      <PointDot at={Y} label="Y" color={PALETTE.accent} r={4.5} dy={16} />
      <PointDot at={A} label="A" color={PALETTE.primary} />
      <PointDot at={B} label="B" color={PALETTE.primary} />
      <PointDot at={C} label="C" color={PALETTE.primary} />
      <PointDot at={D} label="D" color={PALETTE.primary} />
    </DraftingSvg>
  );
}
