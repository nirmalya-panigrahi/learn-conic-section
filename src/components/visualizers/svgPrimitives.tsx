import type React from 'react';
import type { Circle, Line, Vec2 } from '../../lib/geometry';
import { sampleConicBranches, type ImplicitConic } from '../../lib/implicitConic';
import {
  clipLineToWorld,
  DEFAULT_VIEW,
  worldRadiusToScreen,
  worldToScreen,
  type ViewBoxBounds,
} from '../../lib/viewport';

export const PALETTE = {
  ink: '#0F172A',
  primary: '#1D4ED8',
  primarySoft: 'rgba(29, 78, 216, 0.12)',
  accent: '#B91C1C',
  accentSoft: 'rgba(185, 28, 28, 0.12)',
  secondary: '#047857',
  secondarySoft: 'rgba(4, 120, 87, 0.12)',
  muted: '#64748B',
  grid: '#E2E8F0',
  axis: '#94A3B8',
  amber: '#B45309',
};

interface DraftingSvgProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  view?: ViewBoxBounds;
  showGrid: boolean;
  onPointerMove?: (event: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp?: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}

export function DraftingSvg({
  svgRef,
  view = DEFAULT_VIEW,
  showGrid,
  onPointerMove,
  onPointerUp,
  ariaLabel,
  children,
}: DraftingSvgProps) {
  const origin = worldToScreen({ x: 0, y: 0 }, view);
  const gridLines: React.ReactNode[] = [];

  if (showGrid) {
    const maxX = Math.floor(view.worldHalfX);
    for (let x = -maxX; x <= maxX; x += 1) {
      if (x === 0) continue;
      const sx = worldToScreen({ x, y: 0 }, view).x;
      gridLines.push(
        <line
          key={`gx-${x}`}
          x1={sx}
          y1={0}
          x2={sx}
          y2={view.height}
          stroke={PALETTE.grid}
          strokeWidth={1}
        />
      );
    }
    const maxY = Math.floor(view.worldHalfY);
    for (let y = -maxY; y <= maxY; y += 1) {
      if (y === 0) continue;
      const sy = worldToScreen({ x: 0, y }, view).y;
      gridLines.push(
        <line
          key={`gy-${y}`}
          x1={0}
          y1={sy}
          x2={view.width}
          y2={sy}
          stroke={PALETTE.grid}
          strokeWidth={1}
        />
      );
    }
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${view.width} ${view.height}`}
      className="h-full w-full select-none touch-none bg-white"
      role="img"
      aria-label={ariaLabel}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {gridLines}
      {showGrid && (
        <g aria-hidden="true">
          <line
            x1={0}
            y1={origin.y}
            x2={view.width}
            y2={origin.y}
            stroke={PALETTE.axis}
            strokeWidth={1.1}
          />
          <line
            x1={origin.x}
            y1={0}
            x2={origin.x}
            y2={view.height}
            stroke={PALETTE.axis}
            strokeWidth={1.1}
          />
        </g>
      )}
      {children}
    </svg>
  );
}

export function SvgCircle({
  circle,
  stroke = PALETTE.primary,
  strokeWidth = 2,
  dash,
  fill = 'none',
  view = DEFAULT_VIEW,
}: {
  circle: Circle;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  fill?: string;
  view?: ViewBoxBounds;
}) {
  if (!Number.isFinite(circle.cx) || !Number.isFinite(circle.cy) || !Number.isFinite(circle.r)) {
    return null;
  }
  const c = worldToScreen({ x: circle.cx, y: circle.cy }, view);
  const r = worldRadiusToScreen(Math.abs(circle.r), view);
  if (r > 6000) return null;
  return (
    <circle
      cx={c.x}
      cy={c.y}
      r={Math.max(0.5, r)}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
    />
  );
}

export function SvgLine({
  line,
  stroke = PALETTE.muted,
  strokeWidth = 1.5,
  dash,
  view = DEFAULT_VIEW,
}: {
  line: Line | null;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  view?: ViewBoxBounds;
}) {
  if (!line) return null;
  const seg = clipLineToWorld(line, view);
  if (!seg) return null;
  const a = worldToScreen(seg[0], view);
  const b = worldToScreen(seg[1], view);
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      strokeLinecap="round"
    />
  );
}

export function SvgSegment({
  p,
  q,
  stroke = PALETTE.ink,
  strokeWidth = 1.5,
  dash,
  opacity = 1,
  view = DEFAULT_VIEW,
}: {
  p: Vec2 | null;
  q: Vec2 | null;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  opacity?: number;
  view?: ViewBoxBounds;
}) {
  if (!p || !q || !Number.isFinite(p.x) || !Number.isFinite(q.x)) return null;
  const a = worldToScreen(p, view);
  const b = worldToScreen(q, view);
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      opacity={opacity}
      strokeLinecap="round"
    />
  );
}

export function SvgPolygon({
  points,
  stroke = PALETTE.ink,
  strokeWidth = 1.6,
  fill = 'none',
  dash,
  view = DEFAULT_VIEW,
}: {
  points: Vec2[];
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  dash?: string;
  view?: ViewBoxBounds;
}) {
  if (points.length < 3) return null;
  const d = points
    .map((pt, i) => {
      const s = worldToScreen(pt, view);
      return `${i === 0 ? 'M' : 'L'} ${s.x.toFixed(2)} ${s.y.toFixed(2)}`;
    })
    .join(' ');
  return (
    <path
      d={`${d} Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      strokeLinejoin="round"
    />
  );
}

export function SvgLabel({
  at,
  text,
  dx = 10,
  dy = -8,
  color = PALETTE.ink,
  size = 12.5,
  view = DEFAULT_VIEW,
}: {
  at: Vec2 | null;
  text: string;
  dx?: number;
  dy?: number;
  color?: string;
  size?: number;
  view?: ViewBoxBounds;
}) {
  if (!at || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return null;
  const s = worldToScreen(at, view);
  return (
    <text
      x={s.x + dx}
      y={s.y + dy}
      fill={color}
      fontSize={size}
      fontFamily="IBM Plex Mono, monospace"
      fontWeight={500}
      style={{
        paintOrder: 'stroke',
        stroke: '#FFFFFF',
        strokeWidth: 4,
        strokeLinejoin: 'round',
      }}
    >
      {text}
    </text>
  );
}

export function PointDot({
  at,
  label,
  color = PALETTE.ink,
  r = 4,
  dx = 9,
  dy = -8,
  view = DEFAULT_VIEW,
}: {
  at: Vec2 | null;
  label?: string;
  color?: string;
  r?: number;
  dx?: number;
  dy?: number;
  view?: ViewBoxBounds;
}) {
  if (!at || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return null;
  const s = worldToScreen(at, view);
  return (
    <g>
      <circle cx={s.x} cy={s.y} r={r} fill={color} stroke="#FFFFFF" strokeWidth={1.5} />
      {label && <SvgLabel at={at} text={label} dx={dx} dy={dy} color={color} view={view} />}
    </g>
  );
}

export function DraggableHandle({
  at,
  label,
  color = PALETTE.primary,
  onPointerDown,
  dx = 10,
  dy = -10,
  view = DEFAULT_VIEW,
}: {
  at: Vec2;
  label?: string;
  color?: string;
  onPointerDown: (event: React.PointerEvent<SVGGElement>) => void;
  dx?: number;
  dy?: number;
  view?: ViewBoxBounds;
}) {
  const s = worldToScreen(at, view);
  return (
    <g
      onPointerDown={onPointerDown}
      className="cursor-grab active:cursor-grabbing"
      aria-label={label ? `Drag ${label}` : 'Draggable point'}
    >
      <circle cx={s.x} cy={s.y} r={22} fill="transparent" />
      <circle cx={s.x} cy={s.y} r={7.5} fill="#FFFFFF" stroke={color} strokeWidth={2.25} />
      <circle cx={s.x} cy={s.y} r={2.4} fill={color} />
      {label && <SvgLabel at={at} text={label} dx={dx} dy={dy} color={color} view={view} />}
    </g>
  );
}

export function RightAngleMark({
  vertex,
  dirA,
  dirB,
  size = 0.28,
  color = PALETTE.accent,
  view = DEFAULT_VIEW,
}: {
  vertex: Vec2 | null;
  dirA: Vec2;
  dirB: Vec2;
  size?: number;
  color?: string;
  view?: ViewBoxBounds;
}) {
  if (!vertex || !Number.isFinite(vertex.x) || !Number.isFinite(vertex.y)) return null;
  const lA = Math.hypot(dirA.x, dirA.y);
  const lB = Math.hypot(dirB.x, dirB.y);
  if (lA < 1e-6 || lB < 1e-6) return null;
  const u = { x: (dirA.x / lA) * size, y: (dirA.y / lA) * size };
  const v = { x: (dirB.x / lB) * size, y: (dirB.y / lB) * size };
  const p1 = worldToScreen({ x: vertex.x + u.x, y: vertex.y + u.y }, view);
  const p2 = worldToScreen({ x: vertex.x + u.x + v.x, y: vertex.y + u.y + v.y }, view);
  const p3 = worldToScreen({ x: vertex.x + v.x, y: vertex.y + v.y }, view);
  return (
    <path
      d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
      fill="none"
      stroke={color}
      strokeWidth={1.3}
    />
  );
}

export function SvgConic({
  conic,
  stroke = PALETTE.primary,
  strokeWidth = 2,
  dash,
  opacity = 1,
  view = DEFAULT_VIEW,
  steps = 160,
}: {
  conic: ImplicitConic | null;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  opacity?: number;
  view?: ViewBoxBounds;
  steps?: number;
}) {
  if (!conic) return null;
  const branches = sampleConicBranches(
    conic,
    {
      minX: -view.worldHalfX,
      maxX: view.worldHalfX,
      minY: -view.worldHalfY,
      maxY: view.worldHalfY,
    },
    steps
  );
  if (branches.length === 0) return null;
  return (
    <g>
      {branches.map((branch, idx) => {
        if (branch.points.length < 2) return null;
        const d = branch.points
          .map((pt, i) => {
            const s = worldToScreen(pt, view);
            return `${i === 0 ? 'M' : 'L'} ${s.x.toFixed(2)} ${s.y.toFixed(2)}`;
          })
          .join(' ');
        return (
          <path
            key={idx}
            d={branch.closed ? `${d} Z` : d}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
            opacity={opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
}
