export type Face = { x: number; y: number; w: number; h: number };
export type Setup = { mm: number; distance: number; wall: boolean; room: number };
export type Scene = { faces: Face[]; setup: Setup };
export const defaults: Setup = { mm: 24, distance: 3, wall: false, room: 0 };
export const sampleFaces: Face[] = [
  [90, 262, 84, 92],
  [314, 224, 84, 94],
  [505, 281, 84, 90],
  [726, 230, 84, 93],
].map(([x, y, w, h]) => ({ x: x / 900, y: y / 600, w: w / 900, h: h / 600 }));
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export function normalizeFace(f: Face) {
  const w = clamp(f.w, 0.008, 1),
    h = clamp(f.h, 0.008, 1);
  return { w, h, x: clamp(f.x, 0, 1 - w), y: clamp(f.y, 0, 1 - h) };
}
export function extent(b: Face) {
  return 2 * Math.max(0.5 - b.x, b.x + b.w - 0.5, 0.5 - b.y, b.y + b.h - 0.5);
}
export function evaluate(scene: Scene, focal: number, moved = false) {
  const { mm, distance, wall, room } = scene.setup;
  const sizes = scene.faces.map(extent);
  // Fixed optical axis, same image aspect ratio and a common subject plane.
  const full = Math.max(0, ...sizes);
  const step = Math.max(0, Math.ceil(distance * ((full * focal) / mm - 1) * 100 - 1e-7) / 100);
  const possible = !wall || step <= room + 1e-7;
  const back = moved && possible ? step : 0;
  const scale = (mm / focal) * (1 + back / distance);
  const included = sizes.map((x) => x <= scale + 1e-7);
  const count = included.filter(Boolean).length;
  return {
    step,
    possible,
    back,
    scale,
    included,
    count,
    all: count === sizes.length && count > 0,
    maximum: full > 0 ? Math.floor((mm * (1 + (wall ? room : 0) / distance)) / full + 1e-6) : null,
  };
}
export function lengthText(n: number) {
  return n > 0 && n < 1 ? Math.round(n * 100) + ' cm' : Number(n.toFixed(2)) + ' m';
}
