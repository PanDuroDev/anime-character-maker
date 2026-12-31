export const POINTER_SELECTION_TOLERANCE_PX = 4;

export interface PointerPosition {
  x: number;
  y: number;
}

export function isPointerClick(
  start: PointerPosition,
  end: PointerPosition,
  tolerance = POINTER_SELECTION_TOLERANCE_PX,
): boolean {
  return Math.hypot(end.x - start.x, end.y - start.y) <= tolerance;
}
