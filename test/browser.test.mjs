import test from 'node:test';
import assert from 'node:assert/strict';
import { samples } from '../lab/demo.mjs';
import { audit, allowedRequest } from '../lab/runner.mjs';
test('allowlisted media can load directly while top-level navigation stays blocked', () => {
  const origins = new Set(['https://host.example']);
  const req = (navigation, frame, url = 'https://host.example/video.mp4') => ({
    url: () => url,
    frame: () => frame,
    isNavigationRequest: () => navigation,
  });
  assert.equal(allowedRequest(req(false, 1), 1, origins), true);
  assert.equal(allowedRequest(req(true, 1), 1, origins), false);
  assert.equal(allowedRequest(req(true, 2), 1, origins), true);
  assert.equal(allowedRequest(req(false, 1, 'https://other.example/image.png'), 1, origins), false);
});
test('cold and mobile queue evidence separates motion, stills, errors, embedded recordings and network policy', async () => {
  const secret = 'very-private-fixture-title';
  const items = [
    ...samples.items,
    {
      title: secret,
      type: 'generative',
      source:
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="/></svg>',
        ),
    },
    { title: secret, type: 'generative', source: 'https://blocked.invalid/' + secret },
  ];
  const report = await audit(items, { mobile: true, settle: 700, interval: 400, deadline: 17000 });
  assert.equal(report.rows.length, 12);
  assert(!JSON.stringify(report).includes(secret));
  assert.deepEqual(report.repeatedMotion, [0], JSON.stringify(report.rows));
  for (const phase of ['cold', 'sequence']) {
    const rows = report.rows.filter((r) => r.phase === phase);
    assert.deepEqual(
      rows.slice(0, 5).map((r) => r.result),
      ['motion-observed', 'image-loaded', 'inconclusive', 'failed', 'inspect-embedded-media'],
      JSON.stringify(rows),
    );
    assert(rows[5].issues.includes('origin-blocked'));
    if (phase === 'sequence') assert(rows.every((r) => r.advanced));
  }
});
