'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startHarStandin } = require('./harStandinFixture');

test('TC-01 / AC-01: parallel HAR stand-ins isolate ports, handle BOM, redact secrets, reject broken HAR', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-har-'));
  const validHar = path.join(dir, 'sample-bom.har');
  const brokenHar = path.join(dir, 'broken.har');
  try {
    const har = {
      log: {
        version: '1.2',
        entries: [
          {
            request: { method: 'GET', url: 'https://qc.example.test/api/jobs?limit=5' },
            response: {
              status: 200,
              headers: [
                { name: 'content-type', value: 'application/json' },
                { name: 'set-cookie', value: 'sid=SECRET_COOKIE' },
              ],
              content: { text: JSON.stringify({ jobs: [1, 2] }), mimeType: 'application/json' },
            },
          },
        ],
      },
    };
    fs.writeFileSync(validHar, `\uFEFF${JSON.stringify(har)}`, 'utf-8');
    fs.writeFileSync(brokenHar, '{invalid-json', 'utf-8');

    await assert.rejects(() => startHarStandin(brokenHar), /HAR_INVALID_JSON/);

    const [s1, s2] = await Promise.all([startHarStandin(validHar), startHarStandin(validHar)]);
    try {
      assert.match(s1.baseUrl, /^http:\/\/127\.0\.0\.1:\d+$/);
      assert.notEqual(s1.baseUrl, s2.baseUrl, 'parallel workers must bind distinct ephemeral ports');

      const res = await fetch(`${s1.baseUrl}/api/jobs?limit=5`, {
        headers: { Authorization: 'Bearer SECRET_TOKEN', Cookie: 'a=1', 'X-Client': 'e2e' },
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('set-cookie'), null);
      assert.deepEqual(await res.json(), { jobs: [1, 2] });

      const miss = await fetch(`${s1.baseUrl}/api/missing`);
      assert.equal(miss.status, 404);

      const reqs = s1.recordedRequests();
      assert.equal(reqs.length, 2);
      assert.equal(reqs[0].headers.authorization, undefined);
      assert.equal(reqs[0].headers.cookie, undefined);
      assert.equal(reqs[0].headers['x-client'], 'e2e');
      assert.equal(s1.unmatchedRequests().length, 1);
    } finally {
      await Promise.all([s1.close(), s2.close()]);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
