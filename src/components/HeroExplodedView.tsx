import { ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildPlaneInsetPaths,
  computeConeIntersection,
  CONE_HALF_ANGLE_DEG,
  CONE_HEIGHT,
  CONE_SLOPE_K,
  getConeRimArcs,
  getConeRimTangentPoints,
  getPlaneFrame,
  getPlaneQuadCorners,
  PARABOLA_TILT_DEG,
  pointsToSvgPath,
  projectConePoint,
  type ConeSliceKind,
} from '../lib/coneSlice';
import type { ConicSection, ConicSectionId } from '../types/conics';
import { MathText } from './MathText';

interface HeroExplodedViewProps {
  sections: ConicSection[];
  totalConcepts: number;
  onSelectSection: (sectionId: ConicSectionId) => void;
  onStartExploring: () => void;
  onOpenContents: () => void;
}

const SLICE_META: ReadonlyArray<{
  kind: ConeSliceKind;
  id: ConicSectionId;
  label: string;
  angle: number;
  eccFormula: string;
  description: string;
}> = [
  {
    kind: 'circle',
    id: 'circles',
    label: 'Circle',
    angle: 0,
    eccFormula: 'e = 0',
    description: 'Plane perpendicular to the axis cuts one closed symmetric loop.',
  },
  {
    kind: 'ellipse',
    id: 'ellipse',
    label: 'Ellipse',
    angle: 30,
    eccFormula: '0 < e < 1',
    description: 'Tilted shallower than a generator, closing inside one nappe.',
  },
  {
    kind: 'parabola',
    id: 'parabola',
    label: 'Parabola',
    angle: PARABOLA_TILT_DEG,
    eccFormula: 'e = 1',
    description: 'Parallel to a slant generator, opening infinitely down one nappe.',
  },
  {
    kind: 'hyperbola',
    id: 'hyperbola',
    label: 'Hyperbola',
    angle: 90,
    eccFormula: 'e > 1',
    description: 'Steeper than a generator, slicing both nappes into two branches.',
  },
];

const DIRECTORY_ECC: Record<ConicSectionId, string> = {
  circles: 'e = 0',
  parabola: 'e = 1',
  ellipse: '0 < e < 1',
  hyperbola: 'e > 1',
  projective: 'Unified theory & proofs',
};

const CONE_CX = 200;
const CONE_CY = 204;
const CONE_SCALE = 158;

export function HeroExplodedView({
  sections,
  totalConcepts,
  onSelectSection,
  onStartExploring,
  onOpenContents,
}: HeroExplodedViewProps) {
  const [tiltDeg, setTiltDeg] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);

  // Smooth continuous sweep back and forth across 0°..90°, honoring prefers-reduced-motion
  useEffect(() => {
    if (!isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsPlaying(false);
      return;
    }

    let frameId = 0;
    let lastTime = performance.now();
    let dir = tiltDeg >= 89.5 ? -1 : 1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setTiltDeg((prev) => {
        let next = prev + dir * dt * 15;
        if (next >= 90) {
          next = 90;
          dir = -1;
        } else if (next <= 0) {
          next = 0;
          dir = 1;
        }
        return next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const scene = useMemo(() => {
    const frame = getPlaneFrame(tiltDeg);
    const branches = computeConeIntersection(frame, 180);
    const quad3D = getPlaneQuadCorners(frame);
    const quad2D = quad3D.map((p) => projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE));
    const quadPath = pointsToSvgPath(quad2D, true);

    const topRim = getConeRimArcs(CONE_HEIGHT, 64);
    const botRim = getConeRimArcs(-CONE_HEIGHT, 64);
    const topFrontPts = topRim.front.map((p) =>
      projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE)
    );
    const topBackPts = topRim.back.map((p) =>
      projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE)
    );
    const botFrontPts = botRim.front.map((p) =>
      projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE)
    );
    const botBackPts = botRim.back.map((p) =>
      projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE)
    );

    const topFront = pointsToSvgPath(topFrontPts);
    const topBack = pointsToSvgPath(topBackPts);
    const botFront = pointsToSvgPath(botFrontPts);
    const botBack = pointsToSvgPath(botBackPts);

    const apex = projectConePoint({ x: 0, y: 0, z: 0 }, CONE_CX, CONE_CY, CONE_SCALE);
    const topTan = getConeRimTangentPoints(CONE_HEIGHT);
    const botTan = getConeRimTangentPoints(-CONE_HEIGHT);
    const topL = projectConePoint(topTan.left, CONE_CX, CONE_CY, CONE_SCALE);
    const topR = projectConePoint(topTan.right, CONE_CX, CONE_CY, CONE_SCALE);
    const botL = projectConePoint(botTan.left, CONE_CX, CONE_CY, CONE_SCALE);
    const botR = projectConePoint(botTan.right, CONE_CX, CONE_CY, CONE_SCALE);

    const axisTop = projectConePoint({ x: 0, y: 1.15, z: 0 }, CONE_CX, CONE_CY, CONE_SCALE);
    const axisBot = projectConePoint({ x: 0, y: -1.19, z: 0 }, CONE_CX, CONE_CY, CONE_SCALE);

    // Subtle green dashed guide line running through the plane's center in z = 0
    const guideLen = frame.kind === 'hyperbola' ? 1.05 : 0.92;
    const guideStart = projectConePoint(
      {
        x: frame.anchor.x - guideLen * frame.u.x,
        y: frame.anchor.y - guideLen * frame.u.y,
        z: 0,
      },
      CONE_CX,
      CONE_CY,
      CONE_SCALE
    );
    const guideEnd = projectConePoint(
      {
        x: frame.anchor.x + guideLen * frame.u.x,
        y: frame.anchor.y + guideLen * frame.u.y,
        z: 0,
      },
      CONE_CX,
      CONE_CY,
      CONE_SCALE
    );

    // For parabola, show parallel slant generator guide (upper-left to lower-right)
    const genStart = projectConePoint(
      { x: -CONE_SLOPE_K * 1.14, y: 1.14, z: 0 },
      CONE_CX,
      CONE_CY,
      CONE_SCALE
    );
    const genEnd = projectConePoint(
      { x: CONE_SLOPE_K * 1.14, y: -1.14, z: 0 },
      CONE_CX,
      CONE_CY,
      CONE_SCALE
    );

    const renderedBranches = branches.map((b) => {
      const projected = b.curvePoints3D.map((p) =>
        projectConePoint(p, CONE_CX, CONE_CY, CONE_SCALE)
      );
      return {
        nappe: b.nappe,
        closed: b.closed,
        fillPath: pointsToSvgPath(projected, true),
        strokePath: pointsToSvgPath(projected, b.closed),
      };
    });

    const insetPaths = buildPlaneInsetPaths(branches, frame, 92, 92, 62);

    // Circle right-angle marker position on the axis
    const rightAngleOrigin = projectConePoint(
      { x: 0, y: frame.anchor.y, z: 0 },
      CONE_CX,
      CONE_CY,
      CONE_SCALE
    );

    // Non-crossing closed fill paths for upper/lower nappes and top rim
    const upperBodyPath = pointsToSvgPath([apex, topR, ...topFrontPts, topL], true);
    const lowerBodyPath = pointsToSvgPath([apex, botR, ...botFrontPts, botL], true);
    const topRimFillPath = pointsToSvgPath([...topFrontPts, ...[...topBackPts].reverse()], true);

    return {
      frame,
      quadPath,
      topFront,
      topBack,
      topRimFillPath,
      botFront,
      botBack,
      upperBodyPath,
      lowerBodyPath,
      topL,
      topR,
      botL,
      botR,
      apex,
      axisTop,
      axisBot,
      guideStart,
      guideEnd,
      genStart,
      genEnd,
      renderedBranches,
      insetPaths,
      rightAngleOrigin,
    };
  }, [tiltDeg]);

  const activeMeta = SLICE_META.find((m) => m.kind === scene.frame.kind) ?? SLICE_META[1];
  const displayTilt = Math.round(tiltDeg);
  const displayEcc = scene.frame.kind === 'parabola' ? '1.00' : scene.frame.eccentricity.toFixed(2);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Calm editorial headline, primary actions, and plane tilt control */}
        <div className="lg:col-span-5">
          <p className="text-xs text-slate-500">
            <span>{totalConcepts} concepts</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Interactive geometry notebook</span>
          </p>

          <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
            Conic sections, in one plane.
          </h1>

          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-slate-600">
            Move a single cutting plane through a double cone to sweep from circle to ellipse, parabola, and hyperbola—and watch the true cross-section update inside the plane beside it.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartExploring}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Start learning</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenContents}
              className="min-h-[44px] cursor-pointer px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
            >
              Browse all {totalConcepts} concepts
            </button>
          </div>

          {/* Interactive slicing plane control */}
          <div className="mt-9 max-w-md space-y-4 border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="hero-plane-tilt" className="text-sm font-medium text-slate-700">
                Plane tilt <MathText mode="equation">theta</MathText>
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-slate-600">
                  {displayTilt}°
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-700">
                  <MathText mode="equation">{`e = ${displayEcc}`}</MathText>
                </span>
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? 'Pause plane sweep' : 'Play plane sweep'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <input
              id="hero-plane-tilt"
              type="range"
              min={0}
              max={90}
              step={0.5}
              value={tiltDeg}
              onChange={(e) => {
                setIsPlaying(false);
                setTiltDeg(Number(e.target.value));
              }}
              className="conic-slider"
            />

            {/* Quick curve presets */}
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
              {SLICE_META.map((preset) => {
                const isActive = scene.frame.kind === preset.kind;
                return (
                  <button
                    key={preset.kind}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setTiltDeg(preset.angle);
                    }}
                    className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                      isActive
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs leading-relaxed text-slate-500">
              <strong className="font-medium text-slate-800">{activeMeta.label}</strong>
              {' — '}
              {activeMeta.description}
              {' '}
              <span className="whitespace-nowrap text-slate-600">
                (<MathText mode="equation">{`alpha = ${CONE_HALF_ANGLE_DEG}°`}</MathText>)
              </span>
            </p>
          </div>
        </div>

        {/* Right: Double-cone moving plane stage + live 2D cross-section inset */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid grid-cols-1 items-center sm:grid-cols-12">
              {/* 3D Double-Cone Slicer SVG */}
              <div className="p-2 sm:col-span-8 sm:p-4">
                <svg
                  viewBox="0 0 400 410"
                  className="h-auto w-full select-none"
                  role="img"
                  aria-label={`Interactive double cone sliced by a moving plane at ${displayTilt} degrees forming a ${activeMeta.label.toLowerCase()}`}
                >
                  <defs>
                    <linearGradient id="mintConeUpper" x1="0" y1="0" x2="1" y2="0.4">
                      <stop offset="0%" stopColor="#E6FFFA" stopOpacity="0.88" />
                      <stop offset="52%" stopColor="#B2F5EA" stopOpacity="0.62" />
                      <stop offset="100%" stopColor="#81E6D9" stopOpacity="0.46" />
                    </linearGradient>
                    <linearGradient id="mintConeLower" x1="0" y1="0" x2="1" y2="0.4">
                      <stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.82" />
                      <stop offset="52%" stopColor="#99F6E4" stopOpacity="0.54" />
                      <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0.38" />
                    </linearGradient>
                    <linearGradient id="mintRimTop" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F0FDFA" stopOpacity="0.78" />
                      <stop offset="100%" stopColor="#99F6E4" stopOpacity="0.55" />
                    </linearGradient>
                    <linearGradient id="peachPlane" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.56" />
                      <stop offset="100%" stopColor="#FB923C" stopOpacity="0.42" />
                    </linearGradient>
                    <linearGradient id="blueCutFill" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.78" />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.88" />
                    </linearGradient>
                    <marker
                      id="axisArrow"
                      viewBox="0 0 10 10"
                      refX="5"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1 L 9 5 L 1 9 z" fill="#DC2626" />
                    </marker>
                    <marker
                      id="genArrow"
                      viewBox="0 0 10 10"
                      refX="5"
                      refY="5"
                      markerWidth="5.5"
                      markerHeight="5.5"
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1 L 9 5 L 1 9 z" fill="#DB2777" />
                    </marker>
                  </defs>

                  {/* Back base rim (dashed, behind plane and front cone) */}
                  <path
                    d={scene.botBack}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    strokeOpacity="0.65"
                  />

                  {/* Upper & lower cone translucent surfaces */}
                  <path d={scene.upperBodyPath} fill="url(#mintConeUpper)" />
                  <path d={scene.lowerBodyPath} fill="url(#mintConeLower)" />

                  {/* Top circular rim fill */}
                  <path
                    d={scene.topRimFillPath}
                    fill="url(#mintRimTop)"
                  />

                  {/* Central dashed red axis of symmetry */}
                  <line
                    x1={scene.axisTop.x}
                    y1={scene.axisTop.y}
                    x2={scene.axisBot.x}
                    y2={scene.axisBot.y}
                    stroke="#DC2626"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                    markerStart="url(#axisArrow)"
                    markerEnd="url(#axisArrow)"
                  />

                  {/* Translucent warm-peach slicing plane */}
                  <path
                    d={scene.quadPath}
                    fill="url(#peachPlane)"
                    stroke="#EA580C"
                    strokeOpacity="0.45"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                  />

                  {/* Subtle dashed guide inside the slicing plane */}
                  {scene.frame.kind !== 'parabola' && (
                    <line
                      x1={scene.guideStart.x}
                      y1={scene.guideStart.y}
                      x2={scene.guideEnd.x}
                      y2={scene.guideEnd.y}
                      stroke="#15803D"
                      strokeWidth="1.35"
                      strokeDasharray="4 4"
                      strokeOpacity="0.8"
                    />
                  )}

                  {/* Parabola parallel generator & slope guides (matching reference image) */}
                  {scene.frame.kind === 'parabola' && (
                    <g>
                      <line
                        x1={scene.genStart.x}
                        y1={scene.genStart.y}
                        x2={scene.genEnd.x}
                        y2={scene.genEnd.y}
                        stroke="#DB2777"
                        strokeWidth="1.35"
                        markerStart="url(#genArrow)"
                        markerEnd="url(#genArrow)"
                      />
                      <line
                        x1={scene.guideStart.x}
                        y1={scene.guideStart.y}
                        x2={scene.guideEnd.x}
                        y2={scene.guideEnd.y}
                        stroke="#DB2777"
                        strokeWidth="1.35"
                        markerStart="url(#genArrow)"
                        markerEnd="url(#genArrow)"
                      />
                      {/* Angle arc at apex between axis and parallel generator */}
                      <path
                        d={`M ${scene.apex.x - 12} ${scene.apex.y - 19} A 22 22 0 0 1 ${scene.apex.x} ${scene.apex.y - 22}`}
                        fill="none"
                        stroke="#DB2777"
                        strokeWidth="1.4"
                      />
                    </g>
                  )}

                  {/* Exact blue conic intersection curve(s) inside the cone */}
                  {scene.renderedBranches.map((branch, idx) => (
                    <g key={`${branch.nappe}-${idx}`}>
                      <path
                        d={branch.fillPath}
                        fill="url(#blueCutFill)"
                      />
                      <path
                        d={branch.strokePath}
                        fill="none"
                        stroke="#1E3A8A"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  ))}

                  {/* Circle right-angle marker on the central axis */}
                  {scene.frame.kind === 'circle' && (
                    <polyline
                      points={`${scene.rightAngleOrigin.x},${scene.rightAngleOrigin.y - 12} ${scene.rightAngleOrigin.x + 12},${scene.rightAngleOrigin.y - 12} ${scene.rightAngleOrigin.x + 12},${scene.rightAngleOrigin.y}`}
                      fill="none"
                      stroke="#DB2777"
                      strokeWidth="1.7"
                    />
                  )}

                  {/* Crisp outer cone generator lines & rims */}
                  <line
                    x1={scene.topL.x}
                    y1={scene.topL.y}
                    x2={scene.botR.x}
                    y2={scene.botR.y}
                    stroke="#334155"
                    strokeWidth="1.25"
                    strokeOpacity="0.88"
                  />
                  <line
                    x1={scene.topR.x}
                    y1={scene.topR.y}
                    x2={scene.botL.x}
                    y2={scene.botL.y}
                    stroke="#334155"
                    strokeWidth="1.25"
                    strokeOpacity="0.88"
                  />
                  <path
                    d={scene.topFront}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.3"
                  />
                  <path
                    d={scene.topBack}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />
                  <path
                    d={scene.botFront}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.3"
                  />
                </svg>
              </div>

              {/* Live 2D Cross-Section Inset: "As seen in the plane" */}
              <div className="flex flex-col items-center justify-center border-t border-slate-100 bg-slate-50/55 px-5 py-6 sm:col-span-4 sm:border-l sm:border-t-0 sm:py-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-slate-400">
                  As seen in the plane
                </p>

                <div className="mt-3 w-full max-w-[192px] rounded-xl border border-slate-200/80 bg-white p-2">
                  <svg
                    viewBox="0 0 184 184"
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label={`2D cross-section showing a ${activeMeta.label.toLowerCase()} in the plane`}
                  >
                    {/* Subtle orthonormal plane axes */}
                    <line
                      x1="14"
                      y1="92"
                      x2="170"
                      y2="92"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <line
                      x1="92"
                      y1="14"
                      x2="92"
                      y2="170"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    {scene.insetPaths.map((seg, i) => (
                      <path
                        key={i}
                        d={seg.path}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </svg>
                </div>

                <p className="mt-3 font-[var(--font-display)] text-xl font-semibold text-slate-900">
                  {activeMeta.label}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  <MathText mode="equation">{activeMeta.eccFormula}</MathText>
                </p>

                <button
                  type="button"
                  onClick={() => onSelectSection(activeMeta.id)}
                  className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-xs font-medium text-blue-700 transition-colors hover:text-blue-800 hover:underline underline-offset-4"
                >
                  <span>Explore {activeMeta.label.toLowerCase()}s</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet hairline section directory strip */}
      <div className="mt-10 border-t border-slate-200 pt-7">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {sections.map((section) => {
            const ecc = DIRECTORY_ECC[section.id];
            const isMath = section.id !== 'projective';
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className="group cursor-pointer text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-[var(--font-display)] text-lg font-semibold text-slate-900 group-hover:text-blue-700">
                    {section.title}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {section.items.length}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {isMath ? <MathText mode="equation">{ecc}</MathText> : ecc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
