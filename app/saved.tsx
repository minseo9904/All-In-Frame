import { useEffect, useState } from 'react';
import { byId, countByCamera, entitySlug, entityUrl, source, type Data } from '../lib/cameras';
import { evaluate, lengthText, type Scene } from '../lib/frame';

export type Pick = { id: string; count: number; live: boolean };
type Store = { picks: Pick[]; trip: string };
const key = 'uri-frame:picks';

/** 후보와 출발일은 이 기기에만 저장해요. */
export function usePicks() {
  const [store, setStore] = useState<Store>({ picks: [], trip: '' });
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null') as Store | null;
      if (raw && Array.isArray(raw.picks))
        setStore({
          picks: raw.picks.filter((p) => byId(p?.id) && typeof p.count === 'number'),
          trip: typeof raw.trip === 'string' ? raw.trip : '',
        });
    } catch {
      // 저장소를 쓸 수 없으면 이번 방문 동안만 기억해요.
    }
  }, []);
  function update(next: Store) {
    setStore(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // 위와 같아요.
    }
  }
  return {
    ...store,
    has: (id: string) => store.picks.some((p) => p.id === id),
    toggle: (id: string, data: Data) =>
      update({
        ...store,
        picks: store.picks.some((p) => p.id === id)
          ? store.picks.filter((p) => p.id !== id)
          : [
              ...store.picks,
              { id, count: countByCamera(data.rows).get(id) ?? 0, live: Boolean(data.fetchedAt) },
            ],
      }),
    setTrip: (trip: string) => update({ ...store, trip }),
  };
}

function daysLeft(trip: string) {
  const today = new Date();
  const [y, m, d] = trip.split('-').map(Number);
  return Math.round(
    (Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) /
      86400000,
  );
}

export function SavedPicks({
  picks,
  data,
  scene,
  onShow,
}: {
  picks: ReturnType<typeof usePicks>;
  data: Data;
  scene: Scene;
  onShow: (id: string) => void;
}) {
  if (!picks.picks.length) return null;
  const counts = countByCamera(data.rows);
  const dropped = picks.picks.filter((p) => p.live && data.fetchedAt && p.count > 0 && !counts.get(p.id));
  const left = picks.trip ? daysLeft(picks.trip) : null;
  return (
    <section className="savedPicks" aria-labelledby="savedTitle">
      <h2 id="savedTitle">
        {left !== null && left > 0 ? `출발 ${left}일 전 · ` : left === 0 ? '오늘 출발 · ' : ''}
        내 후보 {picks.picks.length}대
      </h2>
      {dropped.length > 0 && (
        <p>
          <b>저장한 뒤 추천에서 {dropped.length}대가 빠졌어요.</b>
        </p>
      )}
      <ul>
        {picks.picks.map((p) => {
          const camera = byId(p.id);
          const shot = evaluate(scene, camera.mm);
          const count = counts.get(p.id) ?? 0;
          const slug = entitySlug(data, p.id);
          return (
            <li key={p.id}>
              <button onClick={() => onShow(p.id)}>{camera.label}</button>
              <span>
                {!scene.faces.length
                  ? ''
                  : shot.all
                    ? '모두 담겨요'
                    : lengthText(shot.step) + ' 뒤로'}
                {' · AI '}
                {count}곳 추천
                {p.live && data.fetchedAt && p.count !== count && ` (저장할 때 ${p.count}곳)`}
              </span>
              <a href={slug ? entityUrl(slug) : source} target="_blank" rel="noreferrer">
                GenRank
              </a>
              <button className="remove" onClick={() => picks.toggle(p.id, data)}>
                빼기
              </button>
            </li>
          );
        })}
      </ul>
      <label>
        출발일
        <input type="date" value={picks.trip} onChange={(e) => picks.setTrip(e.target.value)} />
      </label>
      <small>후보와 출발일은 이 기기에만 저장해요.</small>
    </section>
  );
}
