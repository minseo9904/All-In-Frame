export const slug = 'electronics-cameras-best-general-2';
export const question = '여행 가서 쓰기 좋은 똑딱이 카메라 추천해 줘';
export const source = 'https://www.genrank.com/ko-kr/q/' + slug;
export const GR = 'https://www.ricoh-imaging.co.jp/english/products/';
const sony = 'https://www.sony.co.kr/electronics/support/compact-cameras-';
const pan =
  'https://www.panasonic.com/uk/consumer/cameras-camcorders/lumix-digital-cameras/superzoom-cameras/';
const fuji = 'https://www.fujifilm-x.com/ko-kr/products/cameras/';
function cam(
  id: string,
  make: string,
  label: string,
  mm: number,
  tele: number,
  url: string,
  re: RegExp,
) {
  return { id, make, label, mm, tele, url, re };
}
export const cameras = [
  cam(
    'rx100-vii',
    '소니',
    'RX100 VII',
    24,
    200,
    sony + 'dsc-rx-series/dsc-rx100m7/specifications',
    /rx100(m7|vii|7)(?!i)/,
  ),
  cam('gr-iiix', '리코', 'GR IIIx', 40, 40, GR + 'gr-3/spec/', /gr(iii|3)x/),
  cam('gr-iv', '리코', 'GR IV', 28, 28, GR + 'gr-4/spec/', /gr(iv|4)(?!x)/),
  cam(
    'x100vi',
    '후지필름',
    'X100VI',
    35,
    35,
    fuji + 'x100vi/specifications/',
    /(?:^|[^r])x100(vi|6)(?!i)/,
  ),
  cam('gr-iii', '리코', 'GR III', 28, 28, GR + 'gr-3/spec/', /gr(iii|3)(?!x|i)/),
  cam('tz300', '파나소닉', 'TZ300', 24, 360, pan + 'dc-tz300.html', /tz300/),
  cam(
    'v1',
    '캐논',
    'PowerShot V1',
    16,
    50,
    'https://asia.canon/en/consumer/powershot-v1/main/brochure#page=7',
    /(powershot|파워샷|캐논|canon)v1$/,
  ),
  cam(
    'g7x-iii',
    '캐논',
    'G7 X III',
    24,
    100,
    'https://www.canon.com.au/-/media/images/canon/products/g7-x-mark-iii/powershot-g7x-mark-iii-tech-sheet.ashx#page=3',
    /g7x(mark|m)?(iii|3)/,
  ),
  cam(
    'rx100-vi',
    '소니',
    'RX100 VI',
    24,
    200,
    sony + 'dsc-rx-series/dsc-rx100m6/specifications',
    /rx100(m6|vi|6)(?!i)/,
  ),
  cam(
    'zv1-ii',
    '소니',
    'ZV-1 II',
    18,
    50,
    sony + 'zv-series/zv-1m2/specifications',
    /zv1(ii|m2|mark2)/,
  ),
  cam('x-half', '후지필름', 'X half', 32, 32, fuji + 'x-hf1/specifications/', /xhalf|x하프|xhf1/),
  cam(
    'fz55',
    '코닥',
    'FZ55',
    28,
    140,
    'https://kodakpixpro.com/AsiaOceania/kr/cameras/friendlyZoom/fz55/',
    /fz55/,
  ),
  cam('tz99', '파나소닉', 'TZ99', 24, 720, pan + 'dc-tz99.html', /tz99/),
];
export type Camera = (typeof cameras)[number];
export const byId = (id: string) => cameras.find((c) => c.id === id)!;
export type Row = {
  name: string;
  ids: string[];
  total: number;
  /** 카메라 id → GenRank 제품 페이지 slug. 응답에 slug가 있을 때만 채워요. */
  links?: Record<string, string>;
};
export type Data = {
  week: string;
  rows: Row[];
  status: 'sample' | 'api' | 'error' | 'empty' | 'stale';
  /** GenRank API에서 받은 시각(ISO). 예시 데이터에는 없어요. */
  fetchedAt?: string;
  /** 답변 원문 중 화각·초점거리를 말한 AI. 원문은 서버 밖으로 보내지 않아요. */
  focal?: { total: number; models: string[] };
  /** 바로 앞 주의 같은 질문 결과 */
  previous?: { week: string; rows: Row[] };
};
const focalWords =
  /화각|초점\s*거리|광각|환산\s*\d|\d{2}\s*[-~–]\s*\d{2,3}\s*mm|focal\s*length|wide[- ]?angle/i;
/** 카메라 id → 그 카메라를 추천한 AI 수 */
export function countByCamera(rows: Row[]) {
  const counts = new Map<string, number>();
  for (const r of rows)
    if (r.name !== '직접 선택')
      for (const id of r.ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
}
export function weeklyChange(data: Data) {
  if (!data.previous) return null;
  const now = countByCamera(data.rows),
    before = countByCamera(data.previous.rows);
  return {
    week: data.previous.week,
    added: [...now.keys()].filter((id) => !before.has(id)),
    removed: [...before.keys()].filter((id) => !now.has(id)),
    before,
  };
}
export const entityUrl = (slug: string) =>
  'https://www.genrank.com/ko-kr/e/' + encodeURIComponent(slug);
export function entitySlug(data: Data, cameraId: string) {
  return data.rows.find((row) => row.links?.[cameraId])?.links?.[cameraId];
}
export const example: Data = {
  week: '2026-12-27',
  status: 'sample',
  rows: [
    {
      name: '네이버 AI 브리핑',
      ids: ['rx100-vii', 'gr-iiix', 'gr-iv', 'x100vi', 'v1', 'tz99'],
      total: 10,
    },
    { name: 'ChatGPT', ids: ['tz300', 'rx100-vii', 'gr-iv'], total: 3 },
    {
      name: 'Claude',
      ids: ['x100vi', 'rx100-vii', 'g7x-iii', 'gr-iv', 'tz99', 'v1', 'zv1-ii'],
      total: 10,
    },
    { name: 'Gemini', ids: ['rx100-vii', 'gr-iii', 'gr-iiix', 'x100vi', 'g7x-iii'], total: 5 },
    {
      name: '구글 AI 개요',
      ids: ['v1', 'rx100-vi', 'g7x-iii', 'gr-iii', 'gr-iiix', 'x100vi', 'x-half'],
      total: 8,
    },
    { name: '네이버 AI탭', ids: ['fz55', 'x-half'], total: 5 },
  ],
};
export function parseResults(data: unknown): Data | null {
  type Payload = {
    week_start?: string;
    models?: { model_id: string; name: string }[];
    responses?: { status: string; model_id: string; response_text?: unknown; entities?: { id?: unknown; name: string; rank: number; slug?: unknown }[] }[];
    entities?: { id?: unknown; slug?: unknown }[];
  };
  const p = data as Payload;
  if (
    !p ||
    typeof p.week_start !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(p.week_start) ||
    !Array.isArray(p.models) ||
    !Array.isArray(p.responses)
  )
    return null;
  const rows: Row[] = [];
  const focal = { total: 0, models: [] as string[] };
  for (const r of p.responses) {
    if (r.status !== 'ok' || typeof r.response_text !== 'string' || !r.response_text) continue;
    focal.total += 1;
    const name = p.models.find((m) => m.model_id === r.model_id)?.name || r.model_id;
    if (focalWords.test(r.response_text) && typeof name === 'string') focal.models.push(name);
  }
  // 답변 항목에 slug가 없으면 응답의 전체 항목 목록에서 같은 id를 찾아요.
  const slugs = new Map<unknown, unknown>(
    Array.isArray(p.entities) ? p.entities.filter((e) => e?.id).map((e) => [e.id, e.slug]) : [],
  );
  for (const r of p.responses) {
    if (r.status !== 'ok' || !Array.isArray(r.entities)) continue;
    const group = p.models.find((m) => m.model_id === r.model_id);
    const name = group?.name || r.model_id;
    const ids: string[] = [];
    const links: Record<string, string> = {};
    for (const item of [...r.entities].sort((a, b) => a.rank - b.rank)) {
      if (typeof item.name !== 'string') continue;
      const cleaned = item.name
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^a-z0-9가-힣]/g, '');
      const id = cameras.find((cam) => cam.re.test(cleaned))?.id;
      if (id && !ids.includes(id)) {
        ids.push(id);
        const slug = item.slug || slugs.get(item.id);
        if (typeof slug === 'string' && slug && slug.length <= 200) links[id] = slug;
      }
    }
    if (ids.length && typeof name === 'string')
      rows.push({
        name,
        ids,
        total: r.entities.length,
        ...(Object.keys(links).length ? { links } : {}),
      });
  }
  rows.sort(
    (a, b) => Number(/브리핑|briefing/i.test(b.name)) - Number(/브리핑|briefing/i.test(a.name)),
  );
  return rows.length
    ? { week: p.week_start, rows, status: 'api', ...(focal.total ? { focal } : {}) }
    : null;
}
