import type { Line, Vec2 } from './geometry';

export interface ViewBoxBounds {
  width: number;
  height: number;
  /** World units visible along the half-width (symmetric around 0,0) */
  worldHalfX: number;
  worldHalfY: number;
}

export const DEFAULT_VIEW: ViewBoxBounds = {
  width: 720,
  height: 520,
  worldHalfX: 6.4,
  worldHalfY: 4.62,
};

export function worldToScreen(p: Vec2, v: ViewBoxBounds = DEFAULT_VIEW): Vec2 {
  const sx = ((p.x + v.worldHalfX) / (2 * v.worldHalfX)) * v.width;
  const sy = ((v.worldHalfY - p.y) / (2 * v.worldHalfY)) * v.height;
  return { x: sx, y: sy };
}

export function screenToWorld(s: Vec2, v: ViewBoxBounds = DEFAULT_VIEW): Vec2 {
  const wx = (s.x / v.width) * (2 * v.worldHalfX) - v.worldHalfX;
  const wy = v.worldHalfY - (s.y / v.height) * (2 * v.worldHalfY);
  return { x: wx, y: wy };
}

export function worldRadiusToScreen(r: number, v: ViewBoxBounds = DEFAULT_VIEW): number {
  return (r / (2 * v.worldHalfX)) * v.width;
}

export function clipLineToWorld(line: Line, v: ViewBoxBounds = DEFAULT_VIEW): [Vec2, Vec2] | null {
  const { worldHalfX: hx, worldHalfY: hy } = v;
  const pts: Vec2[] = [];
  const pushIfInside = (x: number, y: number) => {
    if (x >= -hx - 1e-4 && x <= hx + 1e-4 && y >= -hy - 1e-4 && y <= hy + 1e-4) {
      if (!pts.some((q) => Math.hypot(q.x - x, q.y - y) < 1e-4)) {
        pts.push({ x, y });
      }
    }
  };

  if (Math.abs(line.b) > 1e-9) {
    pushIfInside(-hx, (-line.a * -hx - line.c) / line.b);
    pushIfInside(hx, (-line.a * hx - line.c) / line.b);
  }
  if (Math.abs(line.a) > 1e-9) {
    pushIfInside((-line.b * -hy - line.c) / line.a, -hy);
    pushIfInside((-line.b * hy - line.c) / line.a, hy);
  }

  if (pts.length < 2) return null;
  return [pts[0], pts[1]];
}

export function samplePolyline(points: Vec2[], v: ViewBoxBounds = DEFAULT_VIEW): string {
  return points
    .map((p, idx) => {
      const s = worldToScreen(p, v);
      return `${idx === 0 ? 'M' : 'L'} ${s.x.toFixed(2)} ${s.y.toFixed(2)}`;
    })
    .join(' ');
}
