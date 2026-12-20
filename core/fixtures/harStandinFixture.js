'use strict';

const fs = require('node:fs');
const http = require('node:http');

const SENSITIVE_HEADERS = new Set(['authorization', 'cookie', 'set-cookie', 'x-api-key', 'proxy-authorization']);
const STRIP_RESPONSE_HEADERS = new Set([
  'content-length',
  'content-encoding',
  'transfer-encoding',
  'connection',
  'keep-alive',
]);

function redactHeaders(raw) {
  const out = {};
  for (const [k, v] of Object.entries(raw || {})) {
    const low = k.toLowerCase();
    if (SENSITIVE_HEADERS.has(low) || v === undefined) continue;
    out[low] = Array.isArray(v) ? v.join(', ') : String(v);
  }
  return out;
}

function parseHarFile(harPath) {
  const raw = fs.readFileSync(harPath, 'utf-8').replace(/^\uFEFF/, '');
  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    throw new Error(`HAR_INVALID_JSON: ${err.message}`);
  }
  const entries = doc && doc.log && doc.log.entries;
  if (!Array.isArray(entries)) {
    throw new Error('HAR_INVALID_SCHEMA: missing log.entries array');
  }
  return entries.map((entry, idx) => {
    const req = entry && entry.request;
    const res = entry && entry.response;
    const method = String((req && req.method) || '').toUpperCase();
    const rawUrl = String((req && req.url) || '');
    if (!method || !rawUrl) {
      throw new Error(`HAR_INVALID_ENTRY[${idx}]: missing request.method or request.url`);
    }
    const u = new URL(rawUrl, 'http://127.0.0.1');
    const headers = {};
    for (const h of (res && res.headers) || []) {
      const name = String((h && h.name) || '').toLowerCase();
      if (!name || name.startsWith(':') || SENSITIVE_HEADERS.has(name) || STRIP_RESPONSE_HEADERS.has(name)) continue;
      headers[name] = String((h && h.value) || '');
    }
    const content = (res && res.content) || {};
    if (!headers['content-type'] && content.mimeType) headers['content-type'] = content.mimeType;
    const text = content.text || '';
    const body = content.encoding === 'base64' ? Buffer.from(text, 'base64') : Buffer.from(text, 'utf-8');
    return {
      method,
      pathWithQuery: `${u.pathname}${u.search}`,
      pathname: u.pathname,
      status: Number((res && res.status) || 200),
      headers,
      body,
    };
  });
}

/**
 * Start a loopback-only (127.0.0.1:0) HAR replay stand-in server (BR-01, EDGE-02, EDGE-03).
 */
async function startHarStandin(harPath) {
  const routes = parseHarFile(harPath);
  const recorded = [];
  const server = http.createServer((req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    const urlStr = req.url || '/';
    const parsed = new URL(urlStr, 'http://127.0.0.1');
    const hit =
      routes.find((r) => r.method === method && r.pathWithQuery === `${parsed.pathname}${parsed.search}`) ||
      routes.find((r) => r.method === method && r.pathname === parsed.pathname);

    recorded.push({
      method,
      url: urlStr,
      headers: redactHeaders(req.headers),
      matched: Boolean(hit),
    });

    if (!hit) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'HAR_STANDIN_UNMATCHED', method, url: urlStr }));
      return;
    }
    res.writeHead(hit.status, hit.headers);
    res.end(hit.body);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    recordedRequests: () => recorded.slice(),
    unmatchedRequests: () => recorded.filter((r) => !r.matched),
    close: () => new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
      server.closeAllConnections?.();
    }),
  };
}

function withHarStandin(baseTest, options = {}) {
  return baseTest.extend({
    harStandin: async ({}, use) => {
      if (!options.harPath) throw new Error('withHarStandin requires options.harPath');
      const handle = await startHarStandin(options.harPath);
      try {
        await use(handle);
      } finally {
        await handle.close();
      }
    },
  });
}

module.exports = { startHarStandin, withHarStandin, parseHarFile, redactHeaders };
