import type { MapRect } from "../services/locations";
/** Pure camera transform. DOM capture and commit/cancel are owned by LocationMap. */
export function transformMap(
  rect: MapRect,
  viewport: { width: number; height: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
  scale = 1,
): MapRect {
  const width = rect.width / scale,
    height = rect.height / scale;
  return {
    x:
      rect.x +
      (start.x / viewport.width) * rect.width -
      (end.x / viewport.width) * width,
    y:
      rect.y +
      (start.y / viewport.height) * rect.height -
      (end.y / viewport.height) * height,
    width,
    height,
  };
}
