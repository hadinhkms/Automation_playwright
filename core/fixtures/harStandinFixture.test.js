'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startHarStandin, withHarStandin, parseHarFile } = require('./harStandinFixture');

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

test('AC-01 / BR-01: withHarStandin closes server even when spec throws', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-har-wrap-'));
  const validHar = path.join(dir, 'sample.har');
  try {
    fs.writeFileSync(
      validHar,
      JSON.stringify({
        log: {
          version: '1.2',
          entries: [
            {
              request: { method: 'GET', url: 'https://qc.example.test/health' },
              response: { status: 200, headers: [], content: { text: 'ok', mimeType: 'text/plain' } },
            },
          ],
        },
      }),
      'utf-8',
    );
    let capturedBaseUrl = '';
    const fakeBase = {
      extend(fixtures) {
        return fixtures;
      },
    };
    const fixtures = withHarStandin(fakeBase, { harPath: validHar });
    await assert.rejects(
      () =>
        fixtures.harStandin({}, async (handle) => {
          capturedBaseUrl = handle.baseUrl;
          const res = await fetch(`${handle.baseUrl}/health`);
          assert.equal(res.status, 200);
          throw new Error('SPEC_BOOM');
        }),
      /SPEC_BOOM/,
    );
    await assert.rejects(() => fetch(`${capturedBaseUrl}/health`));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BUG-AUTO-01 / P1-1: strips content-encoding and hop-by-hop headers so fetch decodes plaintext HAR JSON', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-har-enc-'));
  const harFile = path.join(dir, 'gzip-header.har');
  try {
    fs.writeFileSync(
      harFile,
      JSON.stringify({
        log: {
          version: '1.2',
          entries: [
            {
              request: { method: 'GET', url: 'https://qc.example.test/api/profile' },
              response: {
                status: 200,
                headers: [
                  { name: 'content-type', value: 'application/json' },
                  { name: 'content-encoding', value: 'gzip' },
                  { name: 'transfer-encoding', value: 'chunked' },
                  { name: 'connection', value: 'keep-alive' },
                  { name: 'keep-alive', value: 'timeout=999' },
                ],
                content: { text: JSON.stringify({ ok: true, items: ['a', 'b'] }), mimeType: 'application/json' },
              },
            },
          ],
        },
      }),
      'utf-8',
    );
    const parsed = parseHarFile(harFile);
    assert.equal(parsed[0].headers['content-encoding'], undefined);
    assert.equal(parsed[0].headers['transfer-encoding'], undefined);
    assert.equal(parsed[0].headers.connection, undefined);
    assert.equal(parsed[0].headers['keep-alive'], undefined);

    const standin = await startHarStandin(harFile);
    try {
      const res = await fetch(`${standin.baseUrl}/api/profile`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('content-encoding'), null);
      assert.notEqual(res.headers.get('keep-alive'), 'timeout=999');
      assert.deepEqual(await res.json(), { ok: true, items: ['a', 'b'] });
    } finally {
      await standin.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
