/**
 * VakyaCast LT — Live Async Bridge (:8765) Concurrency & Contract Suite (Tier 3)
 * Verifies ADR-003 against the running Bridge daemon (http://127.0.0.1:8765).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:8765';

test('Bridge /health returns async v2 + pna + no-store', async () => {
  const res = await fetch(`${BASE}/health`, { cache: 'no-store' });
  assert.equal(res.status, 200);
  const cc = res.headers.get('cache-control') || '';
  assert.match(cc, /no-store/i);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.async, true);
  assert.equal(data.pna, true);
});

test('Bridge OPTIONS /sync exposes Private Network Access header', async () => {
  const res = await fetch(`${BASE}/sync`, {
    method: 'OPTIONS',
    headers: { 'Access-Control-Request-Private-Network': 'true' }
  });
  assert.ok(res.status === 200 || res.status === 204, `Unexpected OPTIONS status ${res.status}`);
  assert.equal(res.headers.get('access-control-allow-private-network'), 'true');
});

test('Bridge /sync -> /state round-trip preserves payload and restores prior state cleanly', async () => {
  const origRes = await fetch(`${BASE}/state`, { cache: 'no-store' });
  const origBody = await origRes.text();

  const probeTs = Date.now() + 50000;
  const probePayload = {
    isLive: false,
    lyricsIsLive: false,
    mediaIsLive: false,
    bookId: 43,
    chapter: 15,
    verseStart: 4,
    timestamp: probeTs,
    _contractProbe: true
  };

  try {
    const postRes = await fetch(`${BASE}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(probePayload)
    });
    assert.equal(postRes.status, 200);

    const getRes = await fetch(`${BASE}/state`, { cache: 'no-store' });
    assert.equal(getRes.status, 200);
    assert.match(getRes.headers.get('cache-control') || '', /no-store/i);
    const synced = await getRes.json();
    assert.equal(synced.timestamp, probeTs);
    assert.equal(synced.bookId, 43);
    assert.equal(synced._contractProbe, true);
  } finally {
    // Restore original bridge state cleanly so live studio/OBS isn't disturbed
    await fetch(`${BASE}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: origBody || '{"isLive":false}'
    });
  }
});

test('Bridge /prefs returns valid JSON with no-store header', async () => {
  const res = await fetch(`${BASE}/prefs`, { cache: 'no-store' });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control') || '', /no-store/i);
  const prefs = await res.json();
  assert.equal(typeof prefs, 'object');
});

test('Bridge serves offline studio HTML & vendor GSAP + handles 12 concurrent requests < 1000ms', async () => {
  const t0 = Date.now();
  const reqs = [
    fetch(`${BASE}/bible_lower_third_studio.html`),
    fetch(`${BASE}/vendor/gsap-3.12.5.min.js`),
    ...Array.from({ length: 10 }, () => fetch(`${BASE}/health`, { cache: 'no-store' }))
  ];
  const responses = await Promise.all(reqs);
  const elapsed = Date.now() - t0;

  assert.equal(responses[0].status, 200);
  assert.match(responses[0].headers.get('content-type') || '', /text\/html/i);
  assert.equal(responses[1].status, 200);
  for (let i = 2; i < responses.length; i++) {
    assert.equal(responses[i].status, 200);
  }
  assert.ok(elapsed < 1000, `12 concurrent Bridge requests took ${elapsed}ms (expected < 1000ms)`);
});

test('Task 5: Bridge GET /events streams SSE state push immediately upon POST /sync', async () => {
  const origRes = await fetch(`${BASE}/state`, { cache: 'no-store' });
  const origBody = await origRes.text();
  const controller = new AbortController();
  try {
    const res = await fetch(`${BASE}/events`, { signal: controller.signal });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/event-stream/i);
    const reader = res.body.getReader();
    const markerTs = Date.now() + 60000;
    await fetch(`${BASE}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isLive: false, lyricsIsLive: false, mediaIsLive: false, titlePhase: 'idle', timestamp: markerTs })
    });
    let buf = '';
    const deadline = Date.now() + 2500;
    while (Date.now() < deadline && !buf.includes(String(markerTs))) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += new TextDecoder().decode(value);
    }
    assert.ok(buf.includes(String(markerTs)), 'SSE stream must push POST /sync payload immediately');
  } finally {
    controller.abort();
    await fetch(`${BASE}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: origBody || '{"isLive":false}'
    });
  }
});
