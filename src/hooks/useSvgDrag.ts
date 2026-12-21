import { useCallback, useRef } from 'react';
import type React from 'react';
import type { Vec2 } from '../lib/geometry';
import { DEFAULT_VIEW, screenToWorld, type ViewBoxBounds } from '../lib/viewport';

export function useSvgDrag(
  onDrag: (id: string, worldPos: Vec2) => void,
  view: ViewBoxBounds = DEFAULT_VIEW
) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const getWorldPoint = useCallback(
    (clientX: number, clientY: number): Vec2 | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const sx = ((clientX - rect.left) / rect.width) * view.width;
      const sy = ((clientY - rect.top) / rect.height) * view.height;
      return screenToWorld({ x: sx, y: sy }, view);
    },
    [view]
  );

  const startDrag = useCallback(
    (id: string) => (event: React.PointerEvent<SVGGElement>) => {
      event.preventDefault();
      event.stopPropagation();
      activeIdRef.current = id;
      (event.currentTarget as SVGGElement).setPointerCapture?.(event.pointerId);
    },
    []
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const id = activeIdRef.current;
      if (!id) return;
      const pt = getWorldPoint(event.clientX, event.clientY);
      if (pt) {
        onDrag(id, pt);
      }
    },
    [getWorldPoint, onDrag]
  );

  const endDrag = useCallback(() => {
    activeIdRef.current = null;
  }, []);

  return {
    svgRef,
    startDrag,
    onPointerMove,
    endDrag,
  };
}
