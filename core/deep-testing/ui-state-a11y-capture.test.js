'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const { captureA11yScreenshotPair, captureInteractiveStates } = require('./index');

const FIXTURE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Deep Capture Test</title></head>
<body>
  <button id="open-tab" type="button">Open Details</button>
  <button id="disabled-cta" type="button" disabled>Disabled CTA</button>
  <div id="details-panel" role="dialog" aria-label="Details" hidden>
    <p>Panel Open</p>
  </div>
  <script>
    const panel = document.getElementById('details-panel');
    document.getElementById('open-tab').addEventListener('click', () => { panel.hidden = false; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.hidden = true; });
  </script>
</body></html>`;

test('TC-03 / AC-03: captures PNG + A11y JSON pair and reports disabled trigger cleanly', async () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'deep-a11y-'));
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.setContent(FIXTURE_HTML);
    await page.locator('#open-tab').focus();

    const pair = await captureA11yScreenshotPair(page, { outDir, name: 'initial' });
    assert.equal(fs.existsSync(pair.screenshotPath), true);
    assert.equal(fs.existsSync(pair.a11yTreePath), true);
    assert.equal(pair.focusInViewport, true);

    const states = await captureInteractiveStates(
      page,
      [
        { label: 'details', triggerSelector: '#open-tab', expectedOpenSelector: '#details-panel', closeKey: 'Escape' },
        { label: 'disabled', triggerSelector: '#disabled-cta' },
      ],
      outDir,
    );
    assert.equal(states.length, 2);
    assert.equal(states[0].status, 'captured');
    assert.equal(fs.existsSync(states[0].pair.screenshotPath), true);
    assert.equal(states[1].status, 'disabled');
  } finally {
    await browser.close();
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});
