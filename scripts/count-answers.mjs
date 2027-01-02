// 일회성 확인: AI 답변 가운데 "인터넷 없이 쓸 수 있다"는 말이 몇 번 나오는지 셉니다.
// 공개 저장소이므로 답변 전문은 남기지 않고, 개수와 짧은 조각만 출력합니다. Source: GenRank.com
const key = process.env.GENRANK_API_KEY?.trim();
const base = 'https://www.genrank.com/api/v2';
if (!key) {
  console.error('::error::GENRANK_API_KEY 비밀값이 없어요. Settings → Secrets and variables → Actions에 등록한 뒤 다시 실행해 주세요.');
  process.exit(1);
}

const OFFLINE = /오프라인|offline|인터넷(이|에)?\s*(연결\s*)?(없|안\s*[되돼]|끊)|(데이터|와이파이)(를|가)?\s*(연결\s*)?(없|안\s*[되돼]|끄|꺼)|비행기\s*모드|지도(를|팩)?\s*(미리\s*)?(다운|내려받|저장)|언어\s*(팩|파일)/i;
const WANTED = /지도|내비|네비|길\s*찾|번역|통역|여행|오프라인/;
const pause = () => new Promise(r => setTimeout(r, 2500));
let calls = 0;

async function get(path, params) {
  await pause();
  calls++;
  const url = base + path + '?' + new URLSearchParams({ language: 'ko', ...params });
  const res = await fetch(url, { headers: { Authorization: 'Bearer ' + key }, redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    console.log(`요청 실패 HTTP ${res.status} · ${path}`);
    if ([401, 403, 429].includes(res.status)) process.exit(1);
    return null;
  }
  return res.json();
}

// 1) 질문 찾기
const categories = new Set(['software-lifestyle-navigation']);
for (const q of ['번역', '통역', '지도', '내비', '여행', '오프라인']) {
  const found = await get('/categories', { q });
  const list = found?.categories ?? found?.results ?? (Array.isArray(found) ? found : []);
  for (const c of list) {
    const k = c.key ?? c.category?.key;
    if (k && WANTED.test(JSON.stringify(c))) categories.add(k);
  }
  if (found && !list.length) console.log(`검색 "${q}": 결과 없음 (응답 항목: ${Object.keys(found).join(', ')})`);
}

const questions = new Map();
for (const k of [...categories].slice(0, 12)) {
  const data = await get(`/categories/${encodeURIComponent(k)}/questions`, { limit: '200' });
  for (const q of data?.questions ?? []) {
    if (k === 'software-lifestyle-navigation' || WANTED.test(q.text)) questions.set(q.slug, { text: q.text, category: k });
  }
}
console.log(`살펴본 분류 ${categories.size}개: ${[...categories].join(', ')}`);
console.log(`관련 질문 ${questions.size}개`);
for (const [slug, q] of questions) console.log(`  - ${q.text} [${slug}] (${q.category})`);

// 2) 답변 세기. 일괄 조회도 질문 하나당 한도 1을 씁니다.
const slugs = [...questions.keys()].slice(0, 40);
const total = { answers: 0, offline: 0 };
const rows = [];
for (let i = 0; i < slugs.length; i += 10) {
  const data = await get('/questions/results', { slugs: slugs.slice(i, i + 10).join(',') });
  for (const r of data?.results ?? []) {
    const slug = r.question?.slug;
    const answers = (r.responses ?? []).filter(a => a.status === 'ok' && a.response_text);
    if (!answers.length) continue;
    const hits = answers.filter(a => OFFLINE.test(a.response_text));
    const names = new Map();
    for (const a of answers) {
      for (const name of new Set((a.entities ?? []).map(e => e.name))) names.set(name, (names.get(name) ?? 0) + 1);
    }
    const snippets = hits.slice(0, 5).map(a => {
      const m = a.response_text.match(OFFLINE);
      const cut = a.response_text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30);
      return `${a.model_id}: …${cut.replace(/\s+/g, ' ')}…`;
    });
    total.answers += answers.length;
    total.offline += hits.length;
    rows.push({ slug, text: questions.get(slug)?.text ?? slug, week: r.week_start, answers: answers.length, offline: hits.length,
      top: [...names].sort((a, b) => b[1] - a[1]).slice(0, 8), snippets });
  }
}

console.log('\n=== 결과 (Source: GenRank.com) ===');
for (const r of rows.sort((a, b) => a.text.localeCompare(b.text, 'ko'))) {
  console.log(`\n## ${r.text} [${r.slug}] ${r.week} 측정`);
  console.log(`오프라인 언급: 답 ${r.answers}개 중 ${r.offline}개`);
  console.log(`많이 추천: ${r.top.map(([n, c]) => `${n} ${c}`).join(' · ')}`);
  for (const s of r.snippets) console.log(`  > ${s}`);
}
console.log(`\n합계: 질문 ${rows.length}개 · 답 ${total.answers}개 중 오프라인 언급 ${total.offline}개 · API 요청 ${calls}번`);
if (!rows.length) { console.error('::error::읽은 답변이 없어요.'); process.exit(1); }
