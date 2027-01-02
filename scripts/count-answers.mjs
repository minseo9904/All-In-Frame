// 일회성 확인: 추천 질문의 AI 답변이 사용자에게 필요한 말을 얼마나 하는지 셉니다.
// 공개 저장소이므로 답변 전문은 남기지 않고, 개수와 짧은 조각만 출력합니다. Source: GenRank.com
const key = process.env.GENRANK_API_KEY?.trim();
const base = 'https://www.genrank.com/api/v2';
if (!key) {
  console.error('::error::GENRANK_API_KEY 비밀값이 없어요.');
  process.exit(1);
}

// 결과를 보기 전에 정한 주제와 셀 말. 답의 절반 미만만 말하면 빈틈 후보입니다.
const topics = [
  { name: '전기장판·난방매트', search: ['전기장판', '전기매트', '온수매트'], question: /전기\s*(장판|매트|요)|난방\s*매트|온수\s*매트|탄소\s*매트/,
    terms: { 'KC·안전인증': /\bKC|전기\s*용품\s*안전|안전\s*인증|적합성\s*평가/i, '리콜': /리콜/, '저온화상': /저온\s*화상/ } },
  { name: '전기히터', search: ['히터', '난방기', '온풍기'], question: /히터|난방기|난로|온풍기/,
    terms: { '소비전력': /소비\s*전력|\d\s*(W\b|와트|kW)/i, '전기요금': /전기\s*(요금|세|료)|누진/ } },
  { name: '가습기', search: ['가습기'], question: /가습기/,
    terms: { '세척': /세척|청소|씻/, '살균제': /살균제/ } },
  { name: '화재감지기·소화기', search: ['감지기', '소화기'], question: /감지기|소화기(?!내과)/,
    terms: { '작동 시험': /(시험|점검|테스트)\s*(버튼|단추|스위치)|작동\s*(시험|점검|확인|테스트)/, '교체 연한': /10\s*년|내용\s*연수|(교체|사용)\s*(주기|시기|연한|기한)/ } },
  { name: '실내 식물', search: ['식물', '화분'], question: /식물|화분/,
    terms: { '반려동물': /반려|고양이|강아지/, '독성': /독성|유독|중독/ } },
  { name: '카시트', search: ['카시트'], question: /카시트/,
    terms: { '리콜': /리콜/, '안전인증': /\bKC|안전\s*인증|ECE|R129|R44|i-?size|아이\s*사이즈/i } },
  { name: '멀티탭', search: ['멀티탭'], question: /멀티탭/,
    terms: { '허용 전력': /허용\s*(전력|용량|전류)|정격|과부하|\d\s*(W\b|와트)/i, '교체 시기': /교체\s*(주기|시기)|\d\s*년\s*(마다|주기)|오래\s*(된|쓴)/ } },
  { name: '어린이 자전거·킥보드', search: ['자전거', '킥보드'], question: /(어린이|아이|유아|아동|주니어|키즈|밸런스).*(자전거|바이크)|(자전거|바이크).*(어린이|아이|유아|아동)|킥보드/,
    terms: { '헬멧·보호장비': /헬멧|안전모|보호\s*(장비|대)/ } },
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
let calls = 0;
async function get(path, params, retried) {
  await sleep(2500);
  calls++;
  const url = base + path + '?' + new URLSearchParams({ language: 'ko', ...params });
  const res = await fetch(url, { headers: { Authorization: 'Bearer ' + key }, redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (res.status === 429 && !retried) { await sleep(65000); return get(path, params, true); }
  if (!res.ok) {
    console.log(`요청 실패 HTTP ${res.status} · ${path}`);
    if ([401, 403, 429].includes(res.status)) { process.exitCode = 1; throw new Error('HTTP ' + res.status); }
    return null;
  }
  return res.json();
}

const lists = new Map();
const summary = [];
try {
  for (const t of topics) {
    const questions = new Map();
    for (const q of t.search) {
      const found = await get('/categories', { q });
      for (const c of (found?.categories ?? []).slice(0, 6)) {
        const k = c.key ?? c.category?.key;
        if (!k) continue;
        if (!lists.has(k)) lists.set(k, (await get(`/categories/${encodeURIComponent(k)}/questions`, { limit: '200' }))?.questions ?? []);
        for (const item of lists.get(k)) if (t.question.test(item.text)) questions.set(item.slug, item.text);
      }
    }
    console.log(`\n=== ${t.name}: 질문 ${questions.size}개 ===`);
    if (!questions.size) continue;
    const slugs = [...questions.keys()].slice(0, 8);
    const data = await get('/questions/results', { slugs: slugs.join(',') });
    const total = { answers: 0, hits: Object.fromEntries(Object.keys(t.terms).map(n => [n, 0])) };
    const shown = Object.fromEntries(Object.keys(t.terms).map(n => [n, 0]));
    for (const r of data?.results ?? []) {
      const answers = (r.responses ?? []).filter(a => a.status === 'ok' && a.response_text);
      if (!answers.length) continue;
      total.answers += answers.length;
      const names = new Map();
      for (const a of answers) for (const n of new Set((a.entities ?? []).map(e => e.name))) names.set(n, (names.get(n) ?? 0) + 1);
      const counts = [];
      const snippets = [];
      for (const [term, re] of Object.entries(t.terms)) {
        const hits = answers.filter(a => re.test(a.response_text));
        total.hits[term] += hits.length;
        counts.push(`${term} ${hits.length}/${answers.length}`);
        for (const a of hits) {
          if (shown[term] >= 2) break;
          shown[term]++;
          const m = a.response_text.match(re);
          snippets.push(`  > [${term}] …${a.response_text.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25).replace(/\s+/g, ' ')}…`);
        }
      }
      console.log(`- ${questions.get(r.question?.slug) ?? r.question?.slug} (${r.week_start}) | ${counts.join(' · ')}`);
      console.log(`  추천: ${[...names].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, c]) => `${n} ${c}`).join(' · ')}`);
      for (const s of snippets) console.log(s);
    }
    if (total.answers) summary.push(`${t.name} | 답 ${total.answers} | ` + Object.entries(total.hits).map(([n, c]) => `${n} ${c} (${Math.round(c / total.answers * 100)}%)`).join(' · '));
    await sleep(15000);
  }
} catch (e) {
  console.log('중간에 멈춤: ' + e.message);
}
console.log('\n=== 요약 (Source: GenRank.com) ===');
for (const line of summary) console.log(line);
console.log(`API 요청 ${calls}번`);
if (!summary.length) { console.error('::error::읽은 답변이 없어요.'); process.exit(1); }
