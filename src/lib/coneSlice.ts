export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export type ConeSliceKind = 'circle' | 'ellipse' | 'parabola' | 'hyperbola';

export const CONE_HALF_ANGLE_DEG = 32;
export const CONE_HALF_ANGLE_RAD = (CONE_HALF_ANGLE_DEG * Math.PI) / 180;
export const CONE_SLOPE_K = Math.tan(CONE_HALF_ANGLE_RAD); // ≈ 0.62487
export const PARABOLA_TILT_DEG = 90 - CONE_HALF_ANGLE_DEG; // 58°
export const CONE_HEIGHT = 1;
export const CONE_RADIUS = CONE_SLOPE_K * CONE_HEIGHT;

const PARABOLA_SNAP_EPS = 0.6;

export interface PlaneFrame {
  tiltDeg: number;
  tiltRad: number;
  anchor: Vec3;
  normal: Vec3;
  u: Vec3; // In-plane slope direction
  v: Vec3; // In-plane depth direction (0, 0, 1)
  eccentricity: number;
  kind: ConeSliceKind;
}

/**
 * Classifies a slicing plane by its tilt angle theta (in degrees from horizontal).
 */
export function classifyConeSlice(tiltDeg: number): ConeSliceKind {
  if (tiltDeg <= 0.5) return 'circle';
  if (Math.abs(tiltDeg - PARABOLA_TILT_DEG) <= PARABOLA_SNAP_EPS) return 'parabola';
  if (tiltDeg < PARABOLA_TILT_DEG) return 'ellipse';
  return 'hyperbola';
}

/**
 * Computes the eccentricity e = sin(theta) / cos(alpha) for a plane tilted
 * by theta degrees from the horizontal slicing a cone with half-angle alpha.
 */
export function sliceEccentricity(tiltDeg: number): number {
  const rad = (Math.max(0, Math.min(90, tiltDeg)) * Math.PI) / 180;
  return Math.sin(rad) / Math.cos(CONE_HALF_ANGLE_RAD);
}

/**
 * Builds the orthonormal frame and anchor point for the moving slicing plane.
 * Keeps the section cleanly visible inside the lower nappe for circle/ellipse/parabola
 * and cleanly across both nappes (offset left of the axis) for hyperbola.
 */
export function getPlaneFrame(tiltDeg: number): PlaneFrame {
  const clamped = Math.max(0, Math.min(90, tiltDeg));
  const rad = (clamped * Math.PI) / 180;
  const sinT = Math.sin(rad);
  const cosT = Math.cos(rad);

  const anchor: Vec3 = {
    x: -0.19 * Math.pow(sinT, 1.3),
    y: -0.48 * cosT,
    z: 0,
  };

  return {
    tiltDeg: clamped,
    tiltRad: rad,
    anchor,
    normal: { x: sinT, y: cosT, z: 0 },
    u: { x: cosT, y: -sinT, z: 0 },
    v: { x: 0, y: 0, z: 1 },
    eccentricity: sliceEccentricity(clamped),
    kind: classifyConeSlice(clamped),
  };
}

/**
 * Projects a 3D point on the double cone into 2D SVG coordinates.
 * Slight oblique tilt produces clean elliptical rims with exact alignment.
 */
export function projectConePoint(
  p: Vec3,
  cx = 215,
  cy = 205,
  scale = 165
): Vec2 {
  return {
    x: cx + scale * (p.x + p.z * 0.22),
    y: cy - scale * (p.y - p.z * 0.24),
  };
}

/**
 * Evaluates a point on the slicing plane from its orthonormal (s, t) coordinates.
 */
export function planePointTo3D(frame: PlaneFrame, s: number, t: number): Vec3 {
  return {
    x: frame.anchor.x + s * frame.u.x,
    y: frame.anchor.y + s * frame.u.y,
    z: t,
  };
}

/**
 * Computes t² = k²·y(s)² - x(s)² on the cone surface for plane coordinate s.
 */
function coneQuadT2(frame: PlaneFrame, s: number): number {
  const x = frame.anchor.x + s * frame.u.x;
  const y = frame.anchor.y + s * frame.u.y;
  return CONE_SLOPE_K * CONE_SLOPE_K * y * y - x * x;
}

export interface SliceCurveBranch {
  /** Closed polygon points in 3D for shading the cut face inside the cone */
  fillPoints3D: Vec3[];
  /** Pure curve points in 3D along the conic arc (no straight rim cap chord) */
  curvePoints3D: Vec3[];
  /** Pure curve points in orthonormal (s, t) plane coordinates */
  curvePoints2D: Vec2[];
  /** Whether the branch forms a closed loop (circle/ellipse) */
  closed: boolean;
  /** Which nappe this branch belongs to */
  nappe: 'lower' | 'upper';
}

/**
 * Computes the exact intersection branch(es) between the slicing plane and the
 * bounded double cone (|y| <= CONE_HEIGHT).
 */
export function computeConeIntersection(
  frame: PlaneFrame,
  samples = 180
): SliceCurveBranch[] {
  const sinT = Math.sin(frame.tiltRad);
  const cosT = Math.cos(frame.tiltRad);
  const k = CONE_SLOPE_K;

  // Determine the valid s-interval(s) where |y(s)| <= CONE_HEIGHT
  let sMinBound = -2.2;
  let sMaxBound = 2.2;
  if (sinT > 1e-4) {
    const sTop = (frame.anchor.y - CONE_HEIGHT) / sinT;
    const sBot = (frame.anchor.y + CONE_HEIGHT) / sinT;
    sMinBound = Math.min(sTop, sBot);
    sMaxBound = Math.max(sTop, sBot);
  } else {
    // Near-horizontal plane: clip cleanly by cone radius at anchor y
    const r = Math.abs(frame.anchor.y) * k;
    sMinBound = -r * 1.05;
    sMaxBound = r * 1.05;
  }

  // Also keep |x(s)| bounded for gentle/moderate tilts
  if (cosT > 1e-4) {
    const xLimit = CONE_RADIUS * 1.08;
    const sa = (-xLimit - frame.anchor.x) / cosT;
    const sb = (xLimit - frame.anchor.x) / cosT;
    sMinBound = Math.max(sMinBound, Math.min(sa, sb));
    sMaxBound = Math.min(sMaxBound, Math.max(sa, sb));
  }

  const gridN = samples * 2;
  const step = (sMaxBound - sMinBound) / gridN;

  const runs: Array<Array<{ s: number; t: number; y: number }>> = [];
  let current: Array<{ s: number; t: number; y: number }> | null = null;

  for (let i = 0; i <= gridN; i++) {
    const s = sMinBound + i * step;
    const t2 = coneQuadT2(frame, s);
    const y = frame.anchor.y + s * frame.u.y;
    if (t2 >= 0 && Math.abs(y) <= CONE_HEIGHT + 1e-4) {
      if (!current) {
        current = [];
        if (i > 0) {
          let lo = s - step;
          let hi = s;
          for (let b = 0; b < 14; b++) {
            const mid = (lo + hi) * 0.5;
            if (coneQuadT2(frame, mid) >= 0) hi = mid;
            else lo = mid;
          }
          const yLo = frame.anchor.y + hi * frame.u.y;
          current.push({ s: hi, t: 0, y: yLo });
        }
      }
      current.push({ s, t: Math.sqrt(t2), y });
    } else if (current) {
      let lo = s - step;
      let hi = s;
      for (let b = 0; b < 14; b++) {
        const mid = (lo + hi) * 0.5;
        if (coneQuadT2(frame, mid) >= 0) lo = mid;
        else hi = mid;
      }
      const yHi = frame.anchor.y + lo * frame.u.y;
      current.push({ s: lo, t: 0, y: yHi });
      runs.push(current);
      current = null;
    }
  }
  if (current && current.length >= 2) {
    runs.push(current);
  }

  return runs
    .filter((run) => run.length >= 3)
    .map((run) => {
      const start = run[0];
      const end = run[run.length - 1];
      const startTouchesZero = start.t < 1e-2;
      const endTouchesZero = end.t < 1e-2;
      const closed = startTouchesZero && endTouchesZero;
      const avgY = run.reduce((acc, p) => acc + p.y, 0) / run.length;
      const nappe: 'lower' | 'upper' = avgY >= 0 ? 'upper' : 'lower';

      // Build pure continuous curve order in (s, t)
      const curve2D: Vec2[] = [];
      if (closed) {
        // Full loop: upper (+t) left-to-right, then lower (-t) right-to-left
        for (let i = 0; i < run.length; i++) {
          curve2D.push({ x: run[i].s, y: run[i].t });
        }
        for (let i = run.length - 2; i >= 1; i--) {
          curve2D.push({ x: run[i].s, y: -run[i].t });
        }
      } else if (startTouchesZero) {
        // Vertex at start (e.g. parabola or lower hyperbola): (-t rim) -> vertex -> (+t rim)
        for (let i = run.length - 1; i >= 1; i--) {
          curve2D.push({ x: run[i].s, y: -run[i].t });
        }
        for (let i = 0; i < run.length; i++) {
          curve2D.push({ x: run[i].s, y: run[i].t });
        }
      } else if (endTouchesZero) {
        // Vertex at end (e.g. upper hyperbola): (+t rim) -> vertex -> (-t rim)
        for (let i = 0; i < run.length; i++) {
          curve2D.push({ x: run[i].s, y: run[i].t });
        }
        for (let i = run.length - 2; i >= 0; i--) {
          curve2D.push({ x: run[i].s, y: -run[i].t });
        }
      } else {
        for (let i = 0; i < run.length; i++) {
          curve2D.push({ x: run[i].s, y: run[i].t });
        }
        for (let i = run.length - 1; i >= 0; i--) {
          curve2D.push({ x: run[i].s, y: -run[i].t });
        }
      }

      const curvePoints3D = curve2D.map((pt) => planePointTo3D(frame, pt.x, pt.y));

      return {
        fillPoints3D: curvePoints3D,
        curvePoints3D,
        curvePoints2D: curve2D,
        closed,
        nappe,
      };
    });
}

/**
 * Computes the four corner vertices of the rectangular translucent cutting plane
 * in 3D space so it frames the intersection cleanly inside/around the cone.
 */
export function getPlaneQuadCorners(frame: PlaneFrame): Vec3[] {
  const sinT = Math.sin(frame.tiltRad);
  const sHalf = frame.kind === 'hyperbola' || frame.tiltDeg > 64 ? 0.96 : 0.68;
  // For hyperbola, center the vertical sheet around y = 0 so both nappes sit inside it
  const sCenter = sinT > 0.72 ? frame.anchor.y / sinT : 0;
  const sMin = sCenter - sHalf;
  const sMax = sCenter + sHalf;
  const tHalf = 0.72;

  return [
    planePointTo3D(frame, sMin, -tHalf),
    planePointTo3D(frame, sMax, -tHalf),
    planePointTo3D(frame, sMax, tHalf),
    planePointTo3D(frame, sMin, tHalf),
  ];
}

/**
 * Returns the canonical points of the front and back silhouette edges of a cone rim.
 */
export function getConeRimArcs(y: number, segments = 64): {
  front: Vec3[];
  back: Vec3[];
} {
  const r = Math.abs(y) * CONE_SLOPE_K;
  const front: Vec3[] = [];
  const back: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI;
    // z >= 0 is front (toward viewer), z <= 0 is back (away from viewer)
    front.push({ x: r * Math.cos(a), y, z: r * Math.sin(a) });
    back.push({ x: r * Math.cos(a), y, z: -r * Math.sin(a) });
  }
  return { front, back };
}

/**
 * Converts a polyline of 2D points into an SVG path string.
 */
export function pointsToSvgPath(pts: Vec2[], closed = false): string {
  if (pts.length === 0) return '';
  const head = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const rest = pts
    .slice(1)
    .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  return closed ? `${head} ${rest} Z` : `${head} ${rest}`;
}

/**
 * Maps plane (s, t) curves into a clean centered 2D cross-section inset box
 * ("as seen in the plane"). Uses a true orthonormal aspect ratio so circles
 * always look circular and ellipses show their genuine eccentricity.
 */
export function buildPlaneInsetPaths(
  branches: SliceCurveBranch[],
  _frame: PlaneFrame,
  cx = 92,
  cy = 92,
  halfBox = 66
): { path: string; closed: boolean }[] {
  if (branches.length === 0) return [];

  const allPts = branches.flatMap((b) => b.curvePoints2D);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of allPts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const spanX = Math.max(0.2, maxX - minX);
  const spanY = Math.max(0.2, maxY - minY);
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;

  // True 1:1 isotropic scaling so circles remain circular and ellipses stretch honestly.
  const baseScale = Math.min((halfBox * 1.66) / spanX, (halfBox * 1.66) / spanY);
  const scale = Math.min(baseScale, halfBox * 2.15);

  return branches.map((b) => {
    const pts = b.curvePoints2D.map((p) => ({
      x: cx + (p.x - midX) * scale,
      y: cy - (p.y - midY) * scale,
    }));
    return {
      path: pointsToSvgPath(pts, b.closed),
      closed: b.closed,
    };
  });
}

/**
 * Returns the exact 3D points on the circular rim where the silhouette
 * generator lines appear tangent under the oblique projection.
 */
export function getConeRimTangentPoints(y: number): { left: Vec3; right: Vec3 } {
  const r = Math.abs(y) * CONE_SLOPE_K;
  // Projection x = x0 + 0.22 * z attains extrema when (cos a, sin a) || (1, 0.22)
  const norm = Math.hypot(1, 0.22);
  const cx = 1 / norm;
  const cz = 0.22 / norm;
  return {
    left: { x: -r * cx, y, z: -r * cz },
    right: { x: r * cx, y, z: r * cz },
  };
}
