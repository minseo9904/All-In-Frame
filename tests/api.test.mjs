import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GET } from '../app/api/recommendations/route.ts';
import { weekNow } from '../lib/latest.ts';

test('server route reads only the server key, filters the response and caches it', async () => {
  const previous = process.env.GENRANK_API_KEY;
  const fetchOriginal = globalThis.fetch;
  let calls = 0;
  const token = 'mock-' + Math.random().toString(36).slice(2);
  try {
    delete process.env.GENRANK_API_KEY;
    globalThis.fetch = async (url, opts) => {
      calls += 1;
      const asked = new URL(url).searchParams.get('week');
      assert.equal(new URL(url).hostname, 'www.genrank.com');
      assert.equal(opts.headers.Authorization, 'Bearer ' + token);
      return Response.json({
        week_start: asked ?? weekNow(Date.now()),
        models: [{ model_id: 'example', name: '답변 A' }],
        responses: [{
          model_id: 'example', status: 'ok',
          response_text: 'private raw response 화각 ' + token,
          entities: [{ rank: 1, name: 'Sony RX100 VII' }],
        }],
      });
    };
    const noKey = await GET();
    assert.equal((await noKey.json()).status, 'sample');
    assert.equal(noKey.headers.get('cache-control'), 'no-store');
    assert.equal(calls, 0);
    process.env.GENRANK_API_KEY = token;
    const [a, b] = await Promise.all([GET(), GET()]);
    const result = await a.json();
    assert.equal(result.status, 'api');
    assert.deepEqual(result.rows, [{ name: '답변 A', ids: ['rx100-vii'], total: 1 }]);
    assert.deepEqual(result.focal, { total: 1, models: ['답변 A'] });
    assert.ok(result.previous.week < result.week);
    for (const s of [JSON.stringify(result), await b.text(), JSON.stringify([...a.headers])]) {
      assert.equal(s.includes(token), false);
      assert.equal(s.includes('private raw response'), false);
    }
    // 이번 주와 지난주, 두 번만 요청해요.
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = fetchOriginal;
    if (previous === undefined) delete process.env.GENRANK_API_KEY;
    else process.env.GENRANK_API_KEY = previous;
  }
});

test('bad key and missing models safely return examples', async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    const failed = await import('../lib/latest.ts?failure');
    globalThis.fetch = async () => new Response('not for public display', { status: 401 });
    const err = await failed.getLatest('test-only');
    assert.equal(err.status, 'error');
    assert.ok(err.rows.length);
    assert.equal(JSON.stringify(err).includes('not for public display'), false);
    const empty = await import('../lib/latest.ts?empty');
    globalThis.fetch = async () => Response.json({ models: [], responses: [] });
    assert.equal((await empty.getLatest('test-only')).status, 'empty');
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test('keeps the GenRank page slug and the time the answer was received', async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    const fresh = await import('../lib/latest.ts?links');
    globalThis.fetch = async () => Response.json({
      week_start: weekNow(Date.now()),
      models: [{ model_id: 'example', name: '답변 A' }],
      responses: [{
        model_id: 'example', status: 'ok',
        entities: [
          { rank: 1, name: 'Sony RX100 VII', slug: 'sony-rx100-vii' },
          { rank: 2, name: 'Ricoh GR IV' },
        ],
      }],
    });
    const data = await fresh.getLatest('test-only');
    assert.deepEqual(data.rows[0].links, { 'rx100-vii': 'sony-rx100-vii' });
    assert.ok(!Number.isNaN(Date.parse(data.fetchedAt)));
    const { entitySlug, entityUrl } = await import('../lib/cameras.ts');
    assert.equal(entitySlug(data, 'gr-iv'), undefined);
    assert.equal(entityUrl(entitySlug(data, 'rx100-vii')), 'https://www.genrank.com/ko-kr/e/sony-rx100-vii');
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test('finds the slug in the entity list when an answer only has the id', async () => {
  const { parseResults } = await import('../lib/cameras.ts');
  const data = parseResults({
    week_start: '2026-12-27',
    models: [{ model_id: 'example', name: '답변 A' }],
    entities: [{ id: 'e1', slug: 'ricoh-gr-iv' }],
    responses: [{ model_id: 'example', status: 'ok', entities: [{ id: 'e1', rank: 1, name: 'Ricoh GR IV' }] }],
  });
  assert.deepEqual(data.rows[0].links, { 'gr-iv': 'ricoh-gr-iv' });
});

test('reports cameras that entered or left since last week', async () => {
  const { weeklyChange } = await import('../lib/cameras.ts');
  const change = weeklyChange({
    week: '2026-12-27', status: 'api',
    rows: [{ name: 'A', ids: ['gr-iv', 'v1'], total: 2 }],
    previous: { week: '2026-12-20', rows: [{ name: 'A', ids: ['gr-iv', 'x100vi'], total: 2 }] },
  });
  assert.deepEqual(change.added, ['v1']);
  assert.deepEqual(change.removed, ['x100vi']);
  assert.equal(weeklyChange({ week: '2026-12-27', status: 'sample', rows: [] }), null);
});

test('keeps showing this week when last week cannot be read', async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    const fresh = await import('../lib/latest.ts?noprevious');
    globalThis.fetch = async (url) => new URL(url).searchParams.get('week')
      ? new Response('', { status: 404 })
      : Response.json({
          week_start: weekNow(Date.now()),
          models: [{ model_id: 'example', name: '답변 A' }],
          responses: [{ model_id: 'example', status: 'ok', entities: [{ rank: 1, name: 'Ricoh GR IV' }] }],
        });
    const data = await fresh.getLatest('test-only');
    assert.equal(data.status, 'api');
    assert.equal(data.previous, undefined);
    assert.equal(data.focal, undefined);
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});
