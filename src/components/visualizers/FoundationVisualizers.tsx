import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clamp,
  crossRatio1D,
  dist,
  ellipsePoint,
  formatNum,
  intersectLines,
  lineFromPoints,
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

// 1. Focus-Directrix-Eccentricity Unification
export function UnifiedFocusDirectrixVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [e, setE] = useState(0.75);
  const [thetaDeg, setThetaDeg] = useState(55);
  const l = 1.65; // fixed semi-latus rectum
  const focusX = 0;

  useEffect(() => {
    setE(0.75);
    setThetaDeg(55);
  }, [resetToken]);

  const directrixX = e > 0.04 ? focusX + l / e : null;

  const { branch1, branch2, P } = useMemo(() => {
    const sampleRange = (startDeg: number, endDeg: number, steps: number) => {
      const pts: Vec2[] = [];
      for (let i = 0; i <= steps; i += 1) {
        const th = ((startDeg + ((endDeg - startDeg) * i) / steps) * Math.PI) / 180;
        const denom = 1 + e * Math.cos(th);
        if (Math.abs(denom) < 0.14) continue;
        const r = l / denom;
        if (r > 0 && r < 14) {
          pts.push({ x: focusX + r * Math.cos(th), y: r * Math.sin(th) });
        }
      }
      return pts;
    };

    const ptsMain = sampleRange(-179, 179, 240);
    // Split near asymptotes if hyperbolic
    let b1: Vec2[] = ptsMain;
    let b2: Vec2[] = [];
    if (e > 1.02) {
      const asym = (Math.acos(-1 / e) * 180) / Math.PI;
      b1 = sampleRange(-asym + 3, asym - 3, 140);
      b2 = [];
      for (let i = 0; i <= 100; i += 1) {
        const th = ((asym + 3 + ((360 - 2 * (asym + 3)) * i) / 100) * Math.PI) / 180;
        const denom = 1 + e * Math.cos(th);
        const r = l / denom;
        if (r < 0 && Math.abs(r) < 12) {
          b2.push({ x: focusX + r * Math.cos(th), y: r * Math.sin(th) });
        }
      }
    }

    const thP = (thetaDeg * Math.PI) / 180;
    const denomP = 1 + e * Math.cos(thP);
    const rP = Math.abs(denomP) > 0.1 ? l / denomP : 0;
    const ptP = rP > 0 && rP < 6.5 ? { x: focusX + rP * Math.cos(thP), y: rP * Math.sin(thP) } : null;

    return { branch1: b1, branch2: b2, P: ptP };
  }, [e, thetaDeg]);

  const conicName = e < 0.03 ? 'Circle' : e < 0.98 ? 'Ellipse' : e <= 1.02 ? 'Parabola' : 'Hyperbola';
  const dF = P ? dist(P, { x: focusX, y: 0 }) : 0;
  const dDir = P && directrixX !== null ? Math.abs(directrixX - P.x) : null;

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Morph eccentricity e to transition smoothly across circle, ellipse, parabola, and hyperbola',
      equation: 'r = l / (1 + e cos θ)',
      readouts: [
        { label: 'Type', value: conicName },
        { label: 'e', value: formatNum(e, 2) },
        { label: 'PF / d(P,dir)', value: dDir && dDir > 0.01 ? formatNum(dF / dDir, 2) : '—' },
      ],
      controls: [
        { type: 'slider', id: 'e', label: 'Eccentricity e', min: 0.0, max: 1.6, step: 0.02, value: e, onChange: setE },
        { type: 'slider', id: 'th', label: 'Point angle θ', min: -135, max: 135, step: 1, value: thetaDeg, unit: '°', onChange: setThetaDeg },
      ],
    });
  }, [conicName, dDir, dF, e, onStateChange, thetaDeg]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Unified focus-directrix-eccentricity conic morph">
      {directrixX !== null && Math.abs(directrixX) < 6.4 && (
        <SvgLine line={{ a: 1, b: 0, c: -directrixX }} stroke={PALETTE.secondary} strokeWidth={1.7} dash="6 5" />
      )}
      {branch1.length > 1 && <path d={samplePolyline(branch1)} fill="none" stroke={PALETTE.primary} strokeWidth={2.25} />}
      {branch2.length > 1 && <path d={samplePolyline(branch2)} fill="none" stroke={PALETTE.primary} strokeWidth={2.25} />}
      {P && <SvgSegment p={{ x: focusX, y: 0 }} q={P} stroke={PALETTE.accent} strokeWidth={1.8} />}
      {P && directrixX !== null && Math.abs(directrixX) < 6.4 && (
        <SvgSegment p={P} q={{ x: directrixX, y: P.y }} stroke={PALETTE.secondary} strokeWidth={1.6} dash="4 3" />
      )}
      <PointDot at={{ x: focusX, y: 0 }} label="F" color={PALETTE.accent} r={4.5} dy={16} />
      {P && <PointDot at={P} label="P" color={PALETTE.primary} r={5} />}
    </DraftingSvg>
  );
}

// 2. Polar-Form Toolkit: T = 0, T = S1, SS1 = T^2
export function PolarToolkitVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [P, setP] = useState<Vec2>({ x: 4.3, y: 1.5 });
  const [mode, setMode] = useState<'polar' | 'midpoint' | 'tangents'>('polar');
  const a = 3.0;
  const b = 1.9;

  useEffect(() => {
    setP({ x: 4.3, y: 1.5 });
    setMode('polar');
  }, [resetToken]);

  const S1 = (P.x * P.x) / (a * a) + (P.y * P.y) / (b * b) - 1;
  const polarLine = useMemo(
    () => ({ a: P.x / (a * a), b: P.y / (b * b), c: -1 }),
    [P.x, P.y]
  );
  const midChordLine = useMemo(
    () => ({ a: P.x / (a * a), b: P.y / (b * b), c: -(S1 + 1) }),
    [P.x, P.y, S1]
  );

  // Tangent points from exterior P satisfy polarLine & ellipse
  const tangPts = useMemo(() => {
    if (S1 <= 0.02) return [];
    const A = polarLine.a * a;
    const B = polarLine.b * b;
    const norm = Math.hypot(A, B);
    if (norm < 1e-6) return [];
    const base = Math.atan2(B, A);
    const ratio = clamp(1 / norm, -1, 1);
    const delta = Math.acos(ratio);
    return [ellipsePoint(a, b, base + delta), ellipsePoint(a, b, base - delta)];
  }, [S1, polarLine]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setP({ x: clamp(pt.x, -5.2, 5.2), y: clamp(pt.y, -3.7, 3.7) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P inside or outside the ellipse and switch between T = 0, T = S₁, and SS₁ = T²',
      equation: mode === 'polar' ? 'T = 0' : mode === 'midpoint' ? 'T = S₁' : 'SS₁ = T²',
      readouts: [
        { label: 'S₁(P)', value: formatNum(S1, 2) },
        { label: 'Position', value: S1 > 0.04 ? 'Outside' : S1 < -0.04 ? 'Inside' : 'On conic' },
      ],
      controls: [
        {
          type: 'choice',
          id: 'mode',
          label: 'Polar form',
          value: mode,
          options: [
            { value: 'polar', label: 'T = 0' },
            { value: 'midpoint', label: 'T = S₁' },
            { value: 'tangents', label: 'SS₁ = T²' },
          ],
          onChange: (v) => setMode(v as 'polar' | 'midpoint' | 'tangents'),
        },
      ],
    });
  }, [S1, mode, onStateChange]);

  const ellipsePath = useMemo(() => {
    const pts: Vec2[] = [];
    for (let i = 0; i <= 100; i += 1) pts.push(ellipsePoint(a, b, (2 * Math.PI * i) / 100));
    return samplePolyline(pts);
  }, []);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Polar form toolkit showing T=0, T=S1, and tangent pair"
    >
      <path d={ellipsePath} fill={PALETTE.primarySoft} stroke={PALETTE.primary} strokeWidth={2.2} />
      {mode === 'polar' && <SvgLine line={polarLine} stroke={PALETTE.accent} strokeWidth={2.1} />}
      {mode === 'midpoint' && S1 < 0 && <SvgLine line={midChordLine} stroke={PALETTE.secondary} strokeWidth={2.1} />}
      {mode === 'tangents' &&
        tangPts.map((tp, idx) => (
          <g key={idx}>
            <SvgSegment p={P} q={tp} stroke={PALETTE.accent} strokeWidth={1.9} />
            <PointDot at={tp} label={`T${idx + 1}`} color={PALETTE.accent} r={4} />
          </g>
        ))}
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 3. Complex-Number Model: Joukowski Map w = z + 1/z
export function JoukowskiComplexVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [r, setR] = useState(1.55);
  const [phiDeg, setPhiDeg] = useState(42);

  useEffect(() => {
    setR(1.55);
    setPhiDeg(42);
  }, [resetToken]);

  const a = r + 1 / r;
  const b = r - 1 / r;
  const phi = (phiDeg * Math.PI) / 180;
  const c = 2;

  const { ellipsePath, hypPath, imagePt, unitCirclePts } = useMemo(() => {
    const ePts: Vec2[] = [];
    for (let i = 0; i <= 100; i += 1) {
      const t = (2 * Math.PI * i) / 100;
      ePts.push({ x: a * Math.cos(t), y: b * Math.sin(t) });
    }
    const hPts: Vec2[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const rad = 1.0 + (2.1 * i) / 60;
      hPts.push({
        x: (rad + 1 / rad) * Math.cos(phi),
        y: (rad - 1 / rad) * Math.sin(phi),
      });
    }
    const pt: Vec2 = { x: a * Math.cos(phi), y: b * Math.sin(phi) };
    return {
      ellipsePath: samplePolyline(ePts),
      hypPath: samplePolyline(hPts),
      imagePt: pt,
      unitCirclePts: r,
    };
  }, [a, b, phi, r]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Circles |z| = r map to confocal ellipses; rays arg z = φ map to orthogonal hyperbolas',
      equation: 'w = z + 1/z',
      readouts: [
        { label: 'a = r + 1/r', value: formatNum(a, 2) },
        { label: 'b = r − 1/r', value: formatNum(b, 2) },
        { label: 'w(z)', value: `(${formatNum(imagePt.x, 1)}, ${formatNum(imagePt.y, 1)})` },
      ],
      controls: [
        { type: 'slider', id: 'r', label: 'Circle radius r', min: 1.05, max: 2.4, step: 0.05, value: unitCirclePts, onChange: setR },
        { type: 'slider', id: 'phi', label: 'Ray angle φ', min: 10, max: 80, step: 1, value: phiDeg, unit: '°', onChange: setPhiDeg },
      ],
    });
  }, [a, b, imagePt, onStateChange, phiDeg, unitCirclePts]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Joukowski conformal map producing confocal ellipse and hyperbola">
      <SvgCircle circle={{ cx: 0, cy: 0, r }} stroke="#CBD5E1" strokeWidth={1.3} dash="4 4" />
      <path d={ellipsePath} fill={PALETTE.primarySoft} stroke={PALETTE.primary} strokeWidth={2.2} />
      <path d={hypPath} fill="none" stroke={PALETTE.secondary} strokeWidth={2.2} />
      <PointDot at={{ x: -c, y: 0 }} label="−2" color={PALETTE.accent} dy={16} />
      <PointDot at={{ x: c, y: 0 }} label="+2" color={PALETTE.accent} dy={16} />
      <PointDot at={imagePt} label="w" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 4. Harmonic Division and the Complete Quadrilateral
export function HarmonicQuadVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [verts, setVerts] = useState<[Vec2, Vec2, Vec2, Vec2]>([
    { x: -2.6, y: -1.5 },
    { x: 2.7, y: -1.8 },
    { x: 1.7, y: 2.1 },
    { x: -1.7, y: 2.2 },
  ]);

  useEffect(() => {
    setVerts([
      { x: -2.6, y: -1.5 },
      { x: 2.7, y: -1.8 },
      { x: 1.7, y: 2.1 },
      { x: -1.7, y: 2.2 },
    ]);
  }, [resetToken]);

  const [A, B, C, D] = verts;
  const { P, Q, R, X, cr } = useMemo(() => {
    const lAB = lineFromPoints(A, B);
    const lCD = lineFromPoints(C, D);
    const lAC = lineFromPoints(A, C);
    const lBD = lineFromPoints(B, D);
    const lAD = lineFromPoints(A, D);
    const lBC = lineFromPoints(B, C);
    const pPt = intersectLines(lAB, lCD);
    const qPt = intersectLines(lAC, lBD);
    const rPt = intersectLines(lAD, lBC);
    const xPt = qPt && rPt ? intersectLines(lineFromPoints(qPt, rPt), lAB) : null;
    const proj = (u: Vec2) => (u.x - A.x) * (B.x - A.x) + (u.y - A.y) * (B.y - A.y);
    const ratio = pPt && xPt ? crossRatio1D(proj(A), proj(B), proj(pPt), proj(xPt)) : null;
    return { P: pPt, Q: qPt, R: rPt, X: xPt, cr: ratio };
  }, [A, B, C, D]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (idx < 0 || idx > 3) return;
    setVerts((prev) => {
      const next = [...prev] as [Vec2, Vec2, Vec2, Vec2];
      next[idx] = { x: clamp(pt.x, -4.5, 4.5), y: clamp(pt.y, -3.5, 3.5) };
      return next;
    });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag quadrangle vertices — (A, B; P, X) stays locked at −1',
      equation: '(A, B; P, X) = −1',
      readouts: [
        { label: '(A, B; P, X)', value: cr !== null ? formatNum(cr, 3) : '∞' },
      ],
      controls: [],
    });
  }, [cr, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Harmonic bundle in a complete quadrilateral"
    >
      <SvgPolygon points={[A, B, C, D]} stroke={PALETTE.ink} strokeWidth={1.7} fill={PALETTE.primarySoft} />
      <SvgSegment p={A} q={C} stroke={PALETTE.muted} dash="4 4" />
      <SvgSegment p={B} q={D} stroke={PALETTE.muted} dash="4 4" />
      {Q && R && <SvgLine line={lineFromPoints(Q, R)} stroke={PALETTE.accent} strokeWidth={1.9} />}
      {P && <SvgLine line={lineFromPoints(A, B)} stroke={PALETTE.secondary} strokeWidth={1.3} dash="3 3" />}
      <PointDot at={P} label="P" color={PALETTE.secondary} r={4.5} />
      <PointDot at={Q} label="Q" color={PALETTE.accent} r={4.5} />
      <PointDot at={R} label="R" color={PALETTE.accent} r={4.5} />
      <PointDot at={X} label="X" color={PALETTE.accent} r={4.5} />
      {verts.map((v, i) => (
        <DraggableHandle key={i} at={v} label={String.fromCharCode(65 + i)} color={PALETTE.primary} onPointerDown={startDrag(String(i))} />
      ))}
    </DraftingSvg>
  );
}

// 5. Concyclicity on Conics (t1 + t2 + t3 + t4 = 0 on parabola)
export function ConcyclicConicsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [cx, setCx] = useState(0.75);
  const [cy, setCy] = useState(0.35);
  const [r, setR] = useState(2.75);
  const a = 0.85;
  const ox = -2.2;

  useEffect(() => {
    setCx(0.75);
    setCy(0.35);
    setR(2.75);
  }, [resetToken]);

  const { roots, pts, path } = useMemo(() => {
    const f = (t: number) => {
      const px = a * t * t + ox;
      const py = 2 * a * t;
      return (px - cx) ** 2 + (py - cy) ** 2 - r * r;
    };
    const foundT: number[] = [];
    let prevT = -3.0;
    let prevF = f(prevT);
    for (let i = 1; i <= 240; i += 1) {
      const t = -3.0 + (6.0 * i) / 240;
      const curF = f(t);
      if (prevF * curF <= 0) {
        let lo = prevT;
        let hi = t;
        for (let k = 0; k < 20; k += 1) {
          const m = (lo + hi) * 0.5;
          if (f(lo) * f(m) <= 0) hi = m;
          else lo = m;
        }
        foundT.push((lo + hi) * 0.5);
      }
      prevT = t;
      prevF = curF;
    }
    const curvePts: Vec2[] = [];
    for (let i = -80; i <= 80; i += 1) {
      const t = i / 28;
      curvePts.push({ x: a * t * t + ox, y: 2 * a * t });
    }
    return {
      roots: foundT,
      pts: foundT.map((t) => ({ x: a * t * t + ox, y: 2 * a * t })),
      path: samplePolyline(curvePts),
    };
  }, [cx, cy, r]);

  const sumT = roots.reduce((acc, v) => acc + v, 0);
  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Move or resize the circle — when 4 intersections exist, t₁ + t₂ + t₃ + t₄ = 0',
      equation: 't₁ + t₂ + t₃ + t₄ = 0',
      readouts: [
        { label: 'Intersections', value: String(roots.length) },
        { label: '∑ tᵢ', value: roots.length === 4 ? formatNum(sumT, 3) : '—' },
      ],
      controls: [
        { type: 'slider', id: 'cx', label: 'Circle center x', min: -1.0, max: 2.6, step: 0.05, value: cx, onChange: setCx },
        { type: 'slider', id: 'cy', label: 'Circle center y', min: -1.5, max: 1.5, step: 0.05, value: cy, onChange: setCy },
        { type: 'slider', id: 'r', label: 'Circle radius r', min: 1.5, max: 3.6, step: 0.05, value: r, onChange: setR },
      ],
    });
  }, [cx, cy, onStateChange, r, roots.length, sumT]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Four concyclic points on a parabola summing to zero">
      <path d={path} fill="none" stroke={PALETTE.primary} strokeWidth={2.25} />
      <SvgCircle circle={{ cx, cy, r }} stroke={PALETTE.secondary} strokeWidth={1.9} />
      {pts.map((p, i) => (
        <PointDot key={i} at={p} label={`t${i + 1}`} color={PALETTE.accent} r={4.5} />
      ))}
    </DraftingSvg>
  );
}

// 6. Circles Tangent to Circles and Paper Folding
export function CircleTangencyLociVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [F, setF] = useState<Vec2>({ x: 1.5, y: 0 });
  const [foldDeg, setFoldDeg] = useState(55);
  const R = 3.0;

  useEffect(() => {
    setF({ x: 1.5, y: 0 });
    setFoldDeg(55);
  }, [resetToken]);

  const dOF = Math.hypot(F.x, F.y);
  const isInside = dOF < R - 0.12;
  const foldRad = (foldDeg * Math.PI) / 180;
  const X = useMemo(() => ({ x: R * Math.cos(foldRad), y: R * Math.sin(foldRad) }), [foldRad]);

  // Perpendicular bisector of F and X
  const crease = useMemo(() => {
    const mid = { x: (F.x + X.x) * 0.5, y: (F.y + X.y) * 0.5 };
    const a = X.x - F.x;
    const b = X.y - F.y;
    return { a, b, c: -(a * mid.x + b * mid.y) };
  }, [F, X]);

  // Envelope sample lines
  const envelopeLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i < 20; i += 1) {
      const ang = (2 * Math.PI * i) / 20;
      const xi = { x: R * Math.cos(ang), y: R * Math.sin(ang) };
      const mid = { x: (F.x + xi.x) * 0.5, y: (F.y + xi.y) * 0.5 };
      const a = xi.x - F.x;
      const b = xi.y - F.y;
      lines.push({ a, b, c: -(a * mid.x + b * mid.y) });
    }
    return lines;
  }, [F]);

  const locusP = useMemo(
    () => intersectLines(crease, lineFromPoints({ x: 0, y: 0 }, X)),
    [crease, X]
  );

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'F') setF({ x: clamp(pt.x, -4.6, 4.6), y: clamp(pt.y, -2.5, 2.5) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag F inside ω for an ellipse envelope, or outside ω for a hyperbola envelope',
      equation: isInside ? 'PO + PF = R' : '|PO − PF| = R',
      readouts: [
        { label: 'OF / R', value: formatNum(dOF / R, 2) },
        { label: 'Locus', value: isInside ? 'Ellipse' : dOF > R + 0.12 ? 'Hyperbola' : 'Degenerate' },
      ],
      controls: [
        { type: 'slider', id: 'fold', label: 'Fold point X angle', min: 0, max: 360, step: 2, value: foldDeg, unit: '°', onChange: setFoldDeg },
      ],
    });
  }, [dOF, foldDeg, isInside, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Paper folding conic envelope with circle and focus"
    >
      {envelopeLines.map((l, i) => (
        <SvgLine key={i} line={l} stroke="#CBD5E1" strokeWidth={1} />
      ))}
      <SvgCircle circle={{ cx: 0, cy: 0, r: R }} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgLine line={crease} stroke={PALETTE.accent} strokeWidth={2} />
      <SvgSegment p={F} q={X} stroke={PALETTE.secondary} strokeWidth={1.3} dash="4 4" />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
      <PointDot at={X} label="X" color={PALETTE.primary} />
      {locusP && <PointDot at={locusP} label="P" color={PALETTE.accent} r={4.5} />}
      <DraggableHandle at={F} label="F" color={PALETTE.accent} onPointerDown={startDrag('F')} />
    </DraftingSvg>
  );
}
