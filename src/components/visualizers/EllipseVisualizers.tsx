import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  centroid,
  clamp,
  dist,
  ellipseBilliardStep,
  ellipsePoint,
  ellipseTangentLine,
  footOfPerpendicular,
  formatNum,
  intersectLines,
  mardenFoci,
  midpoint,
  polygonArea,
  reflectAcrossLine,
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

function EllipseCurve({
  a,
  b,
  stroke = PALETTE.primary,
  strokeWidth = 2.25,
  dash,
  fill = 'none',
}: {
  a: number;
  b: number;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  fill?: string;
}) {
  const c = worldToScreen({ x: 0, y: 0 });
  const rx = worldRadiusToScreen(a);
  const ry = worldRadiusToScreen(b);
  return (
    <ellipse
      cx={c.x}
      cy={c.y}
      rx={Math.max(1, rx)}
      ry={Math.max(1, ry)}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
    />
  );
}

// 1. Focal Reflection and Isogonal Property
export function EllipseReflectionVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [theta, setTheta] = useState(0.85);
  const [ecc, setEcc] = useState(0.68);
  const [showAux, setShowAux] = useState(true);
  const a = 3.4;

  useEffect(() => {
    setTheta(0.85);
    setEcc(0.68);
    setShowAux(true);
  }, [resetToken]);

  const c = a * ecc;
  const b = Math.sqrt(Math.max(0.16, a * a - c * c));
  const F1 = useMemo(() => ({ x: -c, y: 0 }), [c]);
  const F2 = useMemo(() => ({ x: c, y: 0 }), [c]);
  const P = useMemo(() => ellipsePoint(a, b, theta), [b, theta]);
  const tang = useMemo(() => ellipseTangentLine(a, b, theta), [b, theta]);
  const foot1 = useMemo(() => footOfPerpendicular(F1, tang), [F1, tang]);
  const refF1 = useMemo(() => reflectAcrossLine(F1, tang), [F1, tang]);

  const foot2 = useMemo(() => footOfPerpendicular(F2, tang), [F2, tang]);
  const d1d2 = dist(F1, foot1) * dist(F2, foot2);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setTheta(Math.atan2(pt.y / b, pt.x / a));
  }, [b]);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P around the ellipse — tangent is the external bisector of ∠F₁PF₂',
      equation: 'd(F₁, t) · d(F₂, t) = b²',
      readouts: [
        { label: 'PF₁ + PF₂', value: formatNum(dist(P, F1) + dist(P, F2)) },
        { label: 'd₁ · d₂', value: formatNum(d1d2, 2) },
        { label: 'b²', value: formatNum(b * b, 2) },
      ],
      controls: [
        { type: 'slider', id: 'e', label: 'Eccentricity e', min: 0.0, max: 0.92, step: 0.02, value: ecc, onChange: setEcc },
        { type: 'toggle', id: 'aux', label: 'Show auxiliary circle & reflection', checked: showAux, onChange: setShowAux },
      ],
    });
  }, [F1, F2, P, b, d1d2, ecc, onStateChange, showAux]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Ellipse focal reflection and auxiliary circle"
    >
      {showAux && <SvgCircle circle={{ cx: 0, cy: 0, r: a }} stroke="#CBD5E1" strokeWidth={1.5} dash="5 4" />}
      <EllipseCurve a={a} b={b} />
      <SvgLine line={tang} stroke={PALETTE.accent} strokeWidth={1.8} />
      <SvgSegment p={P} q={F1} stroke={PALETTE.amber} strokeWidth={1.9} />
      <SvgSegment p={P} q={F2} stroke={PALETTE.amber} strokeWidth={1.9} />
      {showAux && (
        <>
          <SvgSegment p={F1} q={refF1} stroke={PALETTE.secondary} strokeWidth={1.2} dash="4 4" />
          <PointDot at={foot1} label="H" color={PALETTE.secondary} r={3.5} />
          <PointDot at={refF1} label="F₁′" color={PALETTE.accent} r={4} />
        </>
      )}
      <PointDot at={F1} label="F₁" color={PALETTE.accent} r={4.5} dy={16} />
      <PointDot at={F2} label="F₂" color={PALETTE.accent} r={4.5} dy={16} />
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 2. Elliptic Billiards and Caustic Envelopes
export function EllipseBilliardsVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [launchDeg, setLaunchDeg] = useState(24);
  const [bounces, setBounces] = useState(14);
  const [showCaustic, setShowCaustic] = useState(true);
  const a = 3.8;
  const b = 2.6;
  const c = Math.sqrt(a * a - b * b);

  useEffect(() => {
    setLaunchDeg(24);
    setBounces(14);
    setShowCaustic(true);
  }, [resetToken]);

  const path = useMemo(() => {
    const start = ellipsePoint(a, b, 2.35);
    const rad = (launchDeg * Math.PI) / 180;
    let p = start;
    let dir: Vec2 = { x: Math.cos(rad), y: Math.sin(rad) };
    const pts: Vec2[] = [start];
    for (let i = 0; i < bounces; i += 1) {
      const step = ellipseBilliardStep(p, dir, a, b);
      if (!step) break;
      pts.push(step.next);
      p = step.next;
      dir = step.nextDir;
    }
    return pts;
  }, [bounces, launchDeg]);

  // Estimate confocal caustic parameter from first segment
  const caustic = useMemo(() => {
    if (path.length < 2) return null;
    const p = path[0];
    const q = path[1];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const nx = -dy;
    const ny = dx;
    const d2 = (nx * p.x + ny * p.y) ** 2;
    const norm2 = nx * nx + ny * ny;
    if (norm2 < 1e-6) return null;
    const s = d2 / norm2;
    const A = a * a - c * c;
    // Confocal caustic satisfies x^2/(lambda) + y^2/(lambda - c^2) = 1 tangent to line:
    // nx^2 * lambda + ny^2 * (lambda - c^2) = d2
    const lambda = (d2 + c * c * ny * ny) / norm2;
    if (lambda > c * c + 0.05 && lambda < a * a - 0.05 && A > 0) {
      return { kind: 'ellipse' as const, ca: Math.sqrt(lambda), cb: Math.sqrt(lambda - c * c) };
    }
    if (lambda < c * c - 0.05 && lambda > 0.05) {
      return { kind: 'hyperbola' as const, ca: Math.sqrt(lambda), cb: Math.sqrt(c * c - lambda) };
    }
    return s >= 0 ? null : null;
  }, [c, path]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Adjust launch angle to switch between elliptic and hyperbolic caustics',
      equation: 'Confocal caustic invariant',
      readouts: [
        { label: 'Bounces', value: String(path.length - 1) },
        { label: 'Caustic', value: caustic?.kind === 'ellipse' ? 'Ellipse' : caustic?.kind === 'hyperbola' ? 'Hyperbola' : 'Focal' },
      ],
      controls: [
        { type: 'slider', id: 'ang', label: 'Launch angle', min: -50, max: 48, step: 1, value: launchDeg, unit: '°', onChange: setLaunchDeg },
        { type: 'slider', id: 'bounces', label: 'Bounce count', min: 2, max: 32, step: 1, value: bounces, onChange: setBounces },
        { type: 'toggle', id: 'caustic', label: 'Show confocal caustic', checked: showCaustic, onChange: setShowCaustic },
      ],
    });
  }, [bounces, caustic?.kind, launchDeg, onStateChange, path.length, showCaustic]);

  const hyperbolaPaths = useMemo(() => {
    if (!caustic || caustic.kind !== 'hyperbola') return null;
    const branch = (sign: 1 | -1) => {
      const pts: Vec2[] = [];
      for (let i = -40; i <= 40; i += 1) {
        const u = i / 18;
        pts.push({ x: sign * caustic.ca * Math.cosh(u), y: caustic.cb * Math.sinh(u) });
      }
      return samplePolyline(pts);
    };
    return [branch(1), branch(-1)];
  }, [caustic]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Elliptic billiard trajectory and caustic">
      <EllipseCurve a={a} b={b} />
      {showCaustic && caustic?.kind === 'ellipse' && (
        <EllipseCurve a={caustic.ca} b={caustic.cb} stroke={PALETTE.secondary} strokeWidth={1.6} dash="5 4" />
      )}
      {showCaustic && hyperbolaPaths?.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={PALETTE.secondary} strokeWidth={1.6} strokeDasharray="5 4" />
      ))}
      <path d={samplePolyline(path)} fill="none" stroke={PALETTE.accent} strokeWidth={1.5} opacity={0.88} />
      <PointDot at={{ x: -c, y: 0 }} label="F₁" color={PALETTE.primary} dy={16} />
      <PointDot at={{ x: c, y: 0 }} label="F₂" color={PALETTE.primary} dy={16} />
      <PointDot at={path[0]} color={PALETTE.accent} r={4.5} />
    </DraftingSvg>
  );
}

// 3. Joachimsthal's Theorem and Four-Normal Conic
export function EllipseJoachimsthalVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [P, setP] = useState<Vec2>({ x: 0.7, y: 0.55 });
  const [showHyperbola, setShowHyperbola] = useState(true);
  const [showEvolute, setShowEvolute] = useState(true);
  const a = 3.5;
  const b = 2.15;

  useEffect(() => {
    setP({ x: 0.7, y: 0.55 });
    setShowHyperbola(true);
    setShowEvolute(true);
  }, [resetToken]);

  const c2 = a * a - b * b;

  // Find normal feet on ellipse by finding sign changes of g(theta) = c^2 cos t sin t - a P.x sin t + b P.y cos t
  const feet = useMemo(() => {
    const g = (t: number) => c2 * Math.cos(t) * Math.sin(t) - a * P.x * Math.sin(t) + b * P.y * Math.cos(t);
    const roots: number[] = [];
    const samples = 240;
    let prevT = 0;
    let prevG = g(0);
    for (let i = 1; i <= samples; i += 1) {
      const t = (2 * Math.PI * i) / samples;
      const curG = g(t);
      if (prevG * curG <= 0) {
        let lo = prevT;
        let hi = t;
        for (let k = 0; k < 20; k += 1) {
          const mid = (lo + hi) * 0.5;
          if (g(lo) * g(mid) <= 0) hi = mid;
          else lo = mid;
        }
        roots.push((lo + hi) * 0.5);
      }
      prevT = t;
      prevG = curG;
    }
    return roots.slice(0, 4).map((t) => ellipsePoint(a, b, t));
  }, [P, c2]);

  const evolutePath = useMemo(() => {
    const pts: Vec2[] = [];
    for (let i = 0; i <= 120; i += 1) {
      const t = (2 * Math.PI * i) / 120;
      pts.push({
        x: (c2 / a) * Math.cos(t) ** 3,
        y: -(c2 / b) * Math.sin(t) ** 3,
      });
    }
    return samplePolyline(pts);
  }, [c2]);

  // Apollonian hyperbola: c^2 x y + b^2 P.y x - a^2 P.x y = 0 => y = (-b^2 P.y x) / (c^2 x - a^2 P.x)
  const hyperbolaBranches = useMemo(() => {
    const denomPole = (a * a * P.x) / c2;
    const makeBranch = (xStart: number, xEnd: number) => {
      const pts: Vec2[] = [];
      for (let i = 0; i <= 60; i += 1) {
        const x = xStart + ((xEnd - xStart) * i) / 60;
        const d = c2 * x - a * a * P.x;
        if (Math.abs(d) < 0.15) continue;
        const y = (-b * b * P.y * x) / d;
        if (Math.abs(y) < 5.2) pts.push({ x, y });
      }
      return pts.length > 1 ? samplePolyline(pts) : '';
    };
    return [makeBranch(-6.0, denomPole - 0.12), makeBranch(denomPole + 0.12, 6.0)];
  }, [P, c2]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    if (id === 'P') setP({ x: clamp(pt.x, -4.5, 4.5), y: clamp(pt.y, -3.5, 3.5) });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag P across the astroid evolute to watch the number of real normals switch between 4 and 2',
      equation: 'c²xy + b²y₀x − a²x₀y = 0',
      readouts: [
        { label: 'Real normals', value: String(feet.length) },
        { label: 'P', value: `(${formatNum(P.x, 1)}, ${formatNum(P.y, 1)})` },
      ],
      controls: [
        { type: 'toggle', id: 'hyp', label: 'Show Apollonian hyperbola', checked: showHyperbola, onChange: setShowHyperbola },
        { type: 'toggle', id: 'evo', label: 'Show evolute boundary', checked: showEvolute, onChange: setShowEvolute },
      ],
    });
  }, [P, feet.length, onStateChange, showEvolute, showHyperbola]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Joachimsthal normal feet and Apollonian hyperbola"
    >
      <EllipseCurve a={a} b={b} />
      {showEvolute && <path d={evolutePath} fill="none" stroke={PALETTE.muted} strokeWidth={1.4} strokeDasharray="4 4" />}
      {showHyperbola && hyperbolaBranches.map((d, i) => d && (
        <path key={i} d={d} fill="none" stroke={PALETTE.secondary} strokeWidth={1.5} />
      ))}
      {feet.map((f, i) => (
        <g key={i}>
          <SvgSegment p={P} q={f} stroke={PALETTE.accent} strokeWidth={1.6} />
          <PointDot at={f} color={PALETTE.accent} r={4} />
        </g>
      ))}
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.secondary} />
      <DraggableHandle at={P} label="P" color={PALETTE.primary} onPointerDown={startDrag('P')} />
    </DraftingSvg>
  );
}

// 4. Poncelet's Porism and Graves's Theorem
export function EllipsePonceletVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [angleDeg, setAngleDeg] = useState(25);
  const [n, setN] = useState(3);
  const aOuter = 3.6;
  const bOuter = 2.6;

  useEffect(() => {
    setAngleDeg(25);
    setN(3);
  }, [resetToken]);

  // Scaled concentric ellipse where every inscribed n-gon is tangent to inner ellipse
  const ratio = Math.cos(Math.PI / n);
  const aInner = aOuter * ratio;
  const bInner = bOuter * ratio;

  const poly = useMemo(() => {
    const start = (angleDeg * Math.PI) / 180;
    return Array.from({ length: n }, (_, k) => ellipsePoint(aOuter, bOuter, start + (2 * Math.PI * k) / n));
  }, [angleDeg, n]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    const perimeter = poly.reduce((sum, p, i) => sum + dist(p, poly[(i + 1) % poly.length]), 0);
    onStateChange?.({
      hint: 'Scrub starting vertex to rotate the closed Poncelet n-gon around the inner conic',
      equation: 'cos(π/n) = a′/a = b′/b',
      readouts: [
        { label: 'Polygon', value: `${n}-gon` },
        { label: 'Perimeter', value: formatNum(perimeter, 2) },
      ],
      controls: [
        { type: 'slider', id: 'n', label: 'Sides n', min: 3, max: 7, step: 1, value: n, onChange: setN },
        { type: 'slider', id: 'ang', label: 'Start vertex angle', min: 0, max: 360, step: 1, value: angleDeg, unit: '°', onChange: setAngleDeg },
      ],
    });
  }, [angleDeg, n, onStateChange, poly]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Poncelet porism inscribed-circumscribed polygon">
      <EllipseCurve a={aOuter} b={bOuter} stroke={PALETTE.primary} strokeWidth={2.2} />
      <EllipseCurve a={aInner} b={bInner} stroke={PALETTE.secondary} strokeWidth={2} />
      <SvgPolygon points={poly} stroke={PALETTE.accent} strokeWidth={1.9} fill={PALETTE.accentSoft} />
      {poly.map((p, i) => (
        <PointDot key={i} at={p} color={i === 0 ? PALETTE.accent : PALETTE.primary} r={i === 0 ? 5 : 3.5} />
      ))}
    </DraftingSvg>
  );
}

// 5. Monge (Director) Circle
export function EllipseDirectorVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [phiDeg, setPhiDeg] = useState(38);
  const [a, setA] = useState(3.1);
  const [b, setB] = useState(1.9);

  useEffect(() => {
    setPhiDeg(38);
    setA(3.1);
    setB(1.9);
  }, [resetToken]);

  const R = Math.sqrt(a * a + b * b);
  const phi = (phiDeg * Math.PI) / 180;
  // Normal direction of first tangent is (cos phi, sin phi), second is (-sin phi, cos phi)
  const support = (nx: number, ny: number) => Math.sqrt(a * a * nx * nx + b * b * ny * ny);
  const d1 = support(Math.cos(phi), Math.sin(phi));
  const d2 = support(-Math.sin(phi), Math.cos(phi));
  const { l1, l2, corner, T1, T2 } = useMemo(() => {
    const line1 = { a: Math.cos(phi), b: Math.sin(phi), c: -d1 };
    const line2 = { a: -Math.sin(phi), b: Math.cos(phi), c: -d2 };
    return {
      l1: line1,
      l2: line2,
      corner: intersectLines(line1, line2),
      T1: { x: (a * a * Math.cos(phi)) / d1, y: (b * b * Math.sin(phi)) / d1 } as Vec2,
      T2: { x: (-a * a * Math.sin(phi)) / d2, y: (b * b * Math.cos(phi)) / d2 } as Vec2,
    };
  }, [a, b, d1, d2, phi]);

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate the orthogonal tangent frame — corner M stays on x² + y² = a² + b²',
      equation: 'x² + y² = a² + b²',
      readouts: [
        { label: 'OM', value: corner ? formatNum(Math.hypot(corner.x, corner.y), 2) : '—' },
        { label: '√(a²+b²)', value: formatNum(R, 2) },
      ],
      controls: [
        { type: 'slider', id: 'phi', label: 'Tangent angle φ', min: 0, max: 360, step: 1, value: phiDeg, unit: '°', onChange: setPhiDeg },
        { type: 'slider', id: 'a', label: 'Semi-major a', min: 1.8, max: 3.6, step: 0.1, value: a, onChange: setA },
        { type: 'slider', id: 'b', label: 'Semi-minor b', min: 1.0, max: 2.8, step: 0.1, value: b, onChange: setB },
      ],
    });
  }, [R, a, b, corner, onStateChange, phiDeg]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Monge director circle of an ellipse">
      <SvgCircle circle={{ cx: 0, cy: 0, r: R }} stroke={PALETTE.secondary} strokeWidth={1.8} dash="6 5" />
      <EllipseCurve a={a} b={b} />
      <SvgLine line={l1} stroke={PALETTE.accent} strokeWidth={1.7} />
      <SvgLine line={l2} stroke={PALETTE.accent} strokeWidth={1.7} />
      {corner && (
        <RightAngleMark
          vertex={corner}
          dirA={{ x: T1.x - corner.x, y: T1.y - corner.y }}
          dirB={{ x: T2.x - corner.x, y: T2.y - corner.y }}
        />
      )}
      <PointDot at={T1} label="T₁" color={PALETTE.primary} />
      <PointDot at={T2} label="T₂" color={PALETTE.primary} />
      <PointDot at={corner} label="M" color={PALETTE.accent} r={5} />
    </DraftingSvg>
  );
}

// 6. Apollonius and Conjugate Diameters
export function EllipseConjugateVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [thetaDeg, setThetaDeg] = useState(32);
  const a = 3.4;
  const b = 2.0;

  useEffect(() => {
    setThetaDeg(32);
  }, [resetToken]);

  const th = (thetaDeg * Math.PI) / 180;
  const P = ellipsePoint(a, b, th);
  const P2 = { x: -P.x, y: -P.y };
  const Q = ellipsePoint(a, b, th + Math.PI / 2);
  const Q2 = { x: -Q.x, y: -Q.y };

  const aPrime = Math.hypot(P.x, P.y);
  const bPrime = Math.hypot(Q.x, Q.y);
  const corners = useMemo<Vec2[]>(
    () => [
      { x: P.x + Q.x, y: P.y + Q.y },
      { x: P.x - Q.x, y: P.y - Q.y },
      { x: -P.x - Q.x, y: -P.y - Q.y },
      { x: -P.x + Q.x, y: -P.y + Q.y },
    ],
    [P.x, P.y, Q.x, Q.y]
  );

  const { svgRef } = useSvgDrag(() => undefined);

  useEffect(() => {
    onStateChange?.({
      hint: 'Rotate conjugate diameters — both a′² + b′² and bounding area 4ab remain constant',
      equation: 'a′² + b′² = a² + b²',
      readouts: [
        { label: 'a′² + b′²', value: formatNum(aPrime * aPrime + bPrime * bPrime, 2) },
        { label: 'Area', value: formatNum(polygonArea(corners), 2) },
        { label: '4ab', value: formatNum(4 * a * b, 2) },
      ],
      controls: [
        { type: 'slider', id: 'th', label: 'Diameter angle θ', min: 0, max: 180, step: 1, value: thetaDeg, unit: '°', onChange: setThetaDeg },
      ],
    });
  }, [aPrime, bPrime, corners, onStateChange, thetaDeg]);

  return (
    <DraftingSvg svgRef={svgRef} showGrid={showGrid} ariaLabel="Apollonius conjugate diameters of an ellipse">
      <SvgPolygon points={corners} stroke={PALETTE.secondary} strokeWidth={1.6} fill={PALETTE.secondarySoft} />
      <EllipseCurve a={a} b={b} />
      <SvgSegment p={P} q={P2} stroke={PALETTE.primary} strokeWidth={2.2} />
      <SvgSegment p={Q} q={Q2} stroke={PALETTE.accent} strokeWidth={2.2} />
      <PointDot at={P} label="P" color={PALETTE.primary} />
      <PointDot at={Q} label="Q" color={PALETTE.accent} />
      <PointDot at={{ x: 0, y: 0 }} label="O" color={PALETTE.ink} />
    </DraftingSvg>
  );
}

// 7. Steiner Inellipse, Circumellipse, and Marden's Theorem
export function EllipseSteinerMardenVisualizer({ showGrid, resetToken, onStateChange }: VisualizerProps) {
  const [verts, setVerts] = useState<[Vec2, Vec2, Vec2]>([
    { x: -3.1, y: -1.8 },
    { x: 3.4, y: -1.2 },
    { x: -0.3, y: 2.8 },
  ]);

  useEffect(() => {
    setVerts([
      { x: -3.1, y: -1.8 },
      { x: 3.4, y: -1.2 },
      { x: -0.3, y: 2.8 },
    ]);
  }, [resetToken]);

  const [A, B, C] = verts;
  const G = useMemo(() => centroid(A, B, C), [A, B, C]);
  const [F1, F2] = useMemo(() => mardenFoci(A, B, C), [A, B, C]);

  // Parametric Steiner inellipse from midpoints mAB, mBC, mCA
  const inellipsePath = useMemo(() => {
    const mC = midpoint(A, B);
    const u = { x: mC.x - G.x, y: mC.y - G.y };
    const v = { x: (B.x - A.x) / (2 * Math.sqrt(3)), y: (B.y - A.y) / (2 * Math.sqrt(3)) };
    const pts: Vec2[] = [];
    for (let i = 0; i <= 90; i += 1) {
      const t = (2 * Math.PI * i) / 90;
      pts.push({
        x: G.x + u.x * Math.cos(t) + v.x * Math.sin(t),
        y: G.y + u.y * Math.cos(t) + v.y * Math.sin(t),
      });
    }
    return samplePolyline(pts);
  }, [A, B, G]);

  const onDrag = useCallback((id: string, pt: Vec2) => {
    const idx = Number(id);
    if (idx < 0 || idx > 2) return;
    setVerts((prev) => {
      const next = [...prev] as [Vec2, Vec2, Vec2];
      next[idx] = { x: clamp(pt.x, -5.2, 5.2), y: clamp(pt.y, -3.6, 3.6) };
      return next;
    });
  }, []);

  const { svgRef, startDrag, onPointerMove, endDrag } = useSvgDrag(onDrag);

  useEffect(() => {
    onStateChange?.({
      hint: 'Drag triangle vertices A, B, C to move the Steiner inellipse and Marden foci',
      equation: 'p′(z) = 0 gives foci F₁, F₂',
      readouts: [
        { label: 'Centroid G', value: `(${formatNum(G.x, 1)}, ${formatNum(G.y, 1)})` },
        { label: 'F₁F₂', value: formatNum(dist(F1, F2), 2) },
      ],
      controls: [],
    });
  }, [F1, F2, G, onStateChange]);

  return (
    <DraftingSvg
      svgRef={svgRef}
      showGrid={showGrid}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      ariaLabel="Steiner inellipse and Marden foci"
    >
      <SvgPolygon points={[A, B, C]} stroke={PALETTE.ink} strokeWidth={1.8} />
      <path d={inellipsePath} fill={PALETTE.primarySoft} stroke={PALETTE.primary} strokeWidth={2.1} />
      <PointDot at={midpoint(A, B)} color={PALETTE.secondary} r={3.5} />
      <PointDot at={midpoint(B, C)} color={PALETTE.secondary} r={3.5} />
      <PointDot at={midpoint(C, A)} color={PALETTE.secondary} r={3.5} />
      <PointDot at={G} label="G" color={PALETTE.ink} r={4} dy={15} />
      <PointDot at={F1} label="F₁" color={PALETTE.accent} r={4.5} />
      <PointDot at={F2} label="F₂" color={PALETTE.accent} r={4.5} />
      <DraggableHandle at={A} label="A" color={PALETTE.primary} onPointerDown={startDrag('0')} />
      <DraggableHandle at={B} label="B" color={PALETTE.primary} onPointerDown={startDrag('1')} />
      <DraggableHandle at={C} label="C" color={PALETTE.primary} onPointerDown={startDrag('2')} />
    </DraftingSvg>
  );
}
