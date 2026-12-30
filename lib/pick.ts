import { byId, type Row } from './cameras.ts';
import { evaluate, type Scene } from './frame.ts';

// Each answer gets one vote per model. Votes break ties only after the actual photos.
export function compareAlbum(rows: Row[], shots: Scene[]) {
  const sources = new Map<string, number[]>();
  for (const [n, row] of rows.entries()) {
    if (row.name === '직접 선택') continue;
    for (const id of new Set(row.ids)) sources.set(id, [...(sources.get(id) || []), n]);
  }
  const scenes = shots.filter((p) => p.faces.length);
  if (!scenes.length) return [];
  return Array.from(sources, ([id, indices]) => {
    const camera = byId(id);
    const results = scenes.map((p) => evaluate(p, camera.mm));
    const matches = results.filter((r) => r.all).length;
    return { camera, indices, matches, photos: scenes.length };
  }).sort((a, b) => b.matches - a.matches || b.indices.length - a.indices.length);
}
