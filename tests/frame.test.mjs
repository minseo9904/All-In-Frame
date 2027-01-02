import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaults, evaluate, sampleFaces, normalizeFace } from '../lib/frame.ts';
import { parseResults, example, byId, cameras } from '../lib/cameras.ts';
import { getLatest, weekNow } from '../lib/latest.ts';
const photo = { setup: defaults, faces: sampleFaces };
test('four shots in answer order', () => {
  assert.deepEqual(
    example.rows[0].ids.slice(0, 4).map((id) => {
      const r = evaluate(photo, byId(id).mm);
      return [r.count, r.step];
    }),
    [
      [4, 0],
      [2, 1],
      [4, 0],
      [2, 0.5],
    ],
  );
  assert.equal(evaluate(photo, 40, true).count, 4);
  assert.equal(evaluate(photo, 35, true).scale, 0.8);
  assert.equal(evaluate(photo, 40).maximum, 30);
});
test('a wall only 50 cm behind', () => {
  const shot = { ...photo, setup: { ...defaults, wall: true, room: 0.5 } };
  assert.equal(evaluate(shot, 40, true).possible, false);
  assert.equal(evaluate(shot, 40, true).count, 2);
  assert.equal(evaluate(shot, 35, true).possible, true);
  assert.equal(evaluate(shot, 35, true).count, 4);
});
test('vertical cropping / bounds / no detections', () => {
  assert.equal(evaluate({ ...photo, faces: [{ x: 0.4, y: 0.05, w: 0.1, h: 0.2 }] }, 40).count, 0);
  assert.equal(evaluate({ ...photo, faces: [] }, 24).all, false);
  assert.deepEqual(normalizeFace({ x: 0.9, y: -0.2, w: 0.5, h: 0.7 }), {
    x: 0.5,
    y: 0,
    w: 0.5,
    h: 0.7,
  });
});
test('model matching and deduplication', () => {
  const datum = {
    week_start: '2026-12-27',
    models: [{ model_id: 'n', name: '테스트' }],
    responses: [
      {
        model_id: 'n',
        status: 'ok',
        entities: [
          '소니 RX100 VII',
          '리코 GR IIIx',
          '리코 GR4',
          '후지필름 X100VI',
          'Ricoh GR IV',
          'RICOH GR III',
          'GR 시리즈',
          'RX100 VI',
        ].map((name, i) => ({ name, rank: i + 1 })),
      },
    ],
  };
  assert.deepEqual(parseResults(datum).rows[0].ids, [
    'rx100-vii',
    'gr-iiix',
    'gr-iv',
    'x100vi',
    'gr-iii',
    'rx100-vi',
  ]);
  assert.equal(parseResults({ responses: [] }), null);
  for (const r of example.rows) for (const id of r.ids) assert.ok(byId(id));
});
test('all camera fits after requested step without a wall', () => {
  for (let mm = 12; mm < 50; mm += 2)
    for (const camera of cameras)
      for (const distance of [0.6, 1.25, 3, 7.5, 10]) {
        const shot = { ...photo, setup: { ...defaults, distance, mm } };
        assert.equal(evaluate(shot, camera.mm, true).all, true);
      }
});
test('KST week rollover', () => {
  assert.equal(weekNow(Date.parse('2026-12-26T14:59:59Z')), '2026-12-20');
  assert.equal(weekNow(Date.parse('2026-12-26T15:00:00Z')), '2026-12-27');
});
test('fallback without key and simulated authenticated API result cached', async () => {
  assert.equal((await getLatest('')).status, 'sample');
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (url, opts) => {
    calls++;
    assert.equal(opts.headers.Authorization, 'Bearer testlocal');
    assert.match(url, /questions\/electronics-cameras-best-general-2\/results\?language=ko(&week=\d{4}-\d{2}-\d{2})?$/);
    return Response.json({
      week_start: weekNow(Date.now()),
      models: [{ name: '예시', model_id: 'y' }],
      responses: [{ model_id: 'y', status: 'ok', entities: [{ rank: 1, name: 'GR IIIx' }] }],
    });
  };
  try {
    const data = await getLatest('testlocal');
    assert.equal(data.status, 'api');
    assert.deepEqual(data.rows[0].ids, ['gr-iiix']);
    assert.equal(JSON.stringify(data).includes('testlocal'), false);
    await getLatest('testlocal');
    // 이번 주와 지난주를 한 번씩만 요청하고 이후에는 보관한 값을 써요.
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = original;
  }
});
import { compareAlbum } from '../lib/pick.ts';
test('photo fit wins over how often the AI mentions the model', () => {
  const rows = [
    { name: 'A', ids: ['gr-iiix', 'gr-iiix', 'gr-iv'], total: 3 },
    { name: 'B', ids: ['gr-iiix'], total: 1 },
  ];
  const r = compareAlbum(rows, [photo, { ...photo, faces: [] }]);
  assert.equal(r[0].camera.id, 'gr-iv');
  assert.equal(r[0].photos, 1);
  assert.equal(r[1].matches, 0);
  assert.equal(r[1].indices.length, 2);
  assert.deepEqual(compareAlbum(rows, []), []);
  const demos = compareAlbum(example.rows, [photo]);
  assert.equal(demos.length, 13);
  assert.equal(demos[0].camera.id, 'rx100-vii');
  assert.deepEqual(demos[0].indices, [0, 1, 2, 3]);
});
