'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { evaluateInteractiveA11yInScope } = require('./ui-geometry-dom');

async function isActiveFocusInViewport(page) {
  return page.evaluate(() => {
    const active = document.activeElement;
    if (!active || active === document.body || active === document.documentElement) {
      return { hasFocus: false, inViewport: true, tag: null };
    }
    const r = active.getBoundingClientRect();
    const inViewport =
      r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 &&
      r.bottom <= window.innerHeight && r.right <= window.innerWidth;
    return { hasFocus: true, inViewport, tag: active.tagName.toLowerCase() };
  });
}

async function captureA11yScreenshotPair(page, options = {}) {
  const safeName = String(options.name || '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/\.png$/i, '');
  if (!safeName || !options.outDir) {
    throw new Error('A11Y_PAIR_INVALID_ARGS: outDir and safe name are required');
  }
  fs.mkdirSync(options.outDir, { recursive: true });
  const screenshotPath = path.join(options.outDir, `${safeName}.png`);
  const a11yTreePath = path.join(options.outDir, `${safeName}.a11y.json`);

  await page.screenshot({ path: screenshotPath, fullPage: Boolean(options.fullPage) });
  const interactive = await evaluateInteractiveA11yInScope(page, options.maxElements ?? 200);
  const focus = await isActiveFocusInViewport(page);

  let ariaSnapshot = null;
  try {
    ariaSnapshot = await page.locator('body').ariaSnapshot();
  } catch (_) {
    ariaSnapshot = null;
  }

  fs.writeFileSync(
    a11yTreePath,
    `${JSON.stringify({ schemaVersion: 'a11y-pair/1', name: safeName, url: page.url(), viewport: page.viewportSize(), focus, interactive, ariaSnapshot }, null, 2)}\n`,
    'utf-8',
  );
  return {
    screenshotPath,
    a11yTreePath,
    focusInViewport: focus.inViewport,
    visibleInteractiveCount: interactive.visibleInteractiveCount,
    violations: interactive.violations,
  };
}

async function captureInteractiveStates(page, targets, outDir) {
  const entries = [];
  for (const target of targets || []) {
    const trigger = page.locator(target.triggerSelector).first();
    if ((await trigger.count()) === 0) {
      entries.push({ label: target.label, status: 'missing', reason: `trigger not found: ${target.triggerSelector}` });
      continue;
    }
    if (await trigger.isDisabled()) {
      entries.push({ label: target.label, status: 'disabled', reason: `trigger is disabled: ${target.triggerSelector}` });
      continue;
    }
    await trigger.click();
    if (target.expectedOpenSelector) {
      const visible = await page.locator(target.expectedOpenSelector).first().isVisible().catch(() => false);
      if (!visible) {
        entries.push({ label: target.label, status: 'not_opened', reason: `expected selector not visible: ${target.expectedOpenSelector}` });
        continue;
      }
    }
    const pair = await captureA11yScreenshotPair(page, { outDir, name: `state-${target.label}` });
    entries.push({ label: target.label, status: 'captured', pair });
    if (target.closeKey) await page.keyboard.press(target.closeKey);
  }
  return entries;
}

module.exports = { isActiveFocusInViewport, captureA11yScreenshotPair, captureInteractiveStates };
