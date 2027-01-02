import { slug, example, parseResults, type Data } from './cameras.ts';

const endpoint = 'https://www.genrank.com/api/v2/questions/' + slug + '/results?language=ko';
type Entry = { until: number; data: Data };
let memory: Entry | undefined;
let inflight: Promise<Data> | undefined;

export function weekNow(time: number) {
  const seoul = new Date(time + 9 * 3600000);
  seoul.setUTCDate(seoul.getUTCDate() - seoul.getUTCDay());
  return seoul.toISOString().slice(0, 10);
}

// Called only from the server and the local connection check.
// Never return the upstream body, authentication headers or raw error messages.
export async function requestRecommendations(key: string, week?: string) {
  const response = await fetch(week ? endpoint + '&week=' + week : endpoint, {
    headers: { Authorization: 'Bearer ' + key.trim() },
    // 지난주 결과는 덤이라 오래 기다리지 않아요.
    signal: AbortSignal.timeout(week ? 2000 : 6500),
    cache: 'no-store',
    redirect: 'error',
  });
  return {
    httpStatus: response.status,
    data: response.ok ? parseResults(await response.json()) : null,
  };
}

const weekBefore = (week: string) =>
  new Date(Date.parse(week + 'T00:00:00Z') - 7 * 86400000).toISOString().slice(0, 10);

export async function getLatest(key: string | undefined): Promise<Data> {
  if (!key?.trim()) return example;
  const now = Date.now();
  if (memory && memory.until > now) return memory.data;
  if (inflight) return inflight;

  const load = async (): Promise<Data> => {
    let status: Data['status'] = 'error';
    try {
      const guess = weekBefore(weekNow(now));
      const early = requestRecommendations(key!, guess).catch(() => null);
      const { data, httpStatus } = await requestRecommendations(key!);
      if (data) {
        const wanted = weekBefore(data.week);
        const old = (
          wanted === guess ? await early : await requestRecommendations(key!, wanted).catch(() => null)
        )?.data;
        const before = old && old.week < data.week ? { week: old.week, rows: old.rows } : undefined;
        const week = weekNow(now);
        const until = before && data.week === week
          ? Date.parse(week + 'T00:00:00+09:00') + 7 * 86400000
          : now + 3600000;
        const stamped: Data = {
          ...data,
          fetchedAt: new Date(now).toISOString(),
          ...(before ? { previous: before } : {}),
        };
        memory = { data: stamped, until };
        return stamped;
      }
      if (httpStatus === 200) status = 'empty';
    } catch {
      // A temporary network or parsing failure should not block the simulator.
    }
    const previous = memory?.data;
    const data: Data = previous && (previous.status === 'api' || previous.status === 'stale')
      ? { ...previous, status: 'stale' }
      : { ...example, status };
    memory = { until: now + 600000, data };
    return data;
  };
  inflight = load().finally(() => { inflight = undefined; });
  return inflight;
}
