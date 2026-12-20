'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  createOutputBudget,
  applyOutputBudget,
  terminateAndVerifyExit,
  isPidAlive,
} = require('./processOutputBudget');
const { ensureLocalAppium } = require('./mobileAppiumClient');
const { startMobileRun, stopMobileRun, getActiveMobileRun, getMobileState } = require('./mobileRunnerService');
const { createInspectorService } = require('./mobileInspectorService');

test('TC-02 / AC-02: 2 MiB stderr preserves 8 KiB head + 16 KiB tail UTF-8 safely with APPIUM-FATAL', () => {
  const budget = createOutputBudget();
  budget.push('START-APPIUM-SESSION\n');
  const filler = 'tiếng Việt kiểm thử 1234567890\n'.repeat(1000);
  for (let i = 0; i < 65; i += 1) {
    budget.push(filler);
  }
  budget.push(`\nFINAL-LONG-${'z'.repeat(20000)}APPIUM-FATAL`);
  const out = budget.finalize();

  assert.equal(out.truncated, true);
  assert.ok(out.totalBytes > 2 * 1024 * 1024);
  assert.ok(out.omittedBytes > 0);
  assert.ok(out.text.startsWith('START-APPIUM-SESSION\n'));
  assert.ok(out.text.endsWith('APPIUM-FATAL'));
  assert.ok(!out.text.includes('\ufffd'), 'must not corrupt UTF-8 multibyte boundary');
  assert.match(out.text, /bytes omitted/);
});

test('TC-04 / AC-04: terminateAndVerifyExit cleans up child process with 0 orphan PIDs', async () => {
  const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
    stdio: 'ignore',
    windowsHide: true,
  });
  const pid = child.pid;
  assert.ok(pid && isPidAlive(pid), 'spawned child process must be running before cleanup');

  const cleanup = await terminateAndVerifyExit(child, { timeoutMs: 4000 });
  assert.equal(cleanup.exited, true);
  assert.equal(cleanup.orphan, false);
  assert.equal(isPidAlive(pid), false, 'child PID must not remain alive as an orphan');
});

test('AC-02 boundary: applyOutputBudget handles zero head/tail and rejects negative bounds', () => {
  assert.throws(() => createOutputBudget({ headBytes: -1 }), /non-negative/);
  const tailOnly = applyOutputBudget('abcdef', { headBytes: 0, tailBytes: 3 });
  assert.equal(tailOnly.truncated, true);
  assert.equal(tailOnly.omittedBytes, 3);
  assert.ok(tailOnly.text.endsWith('def'));
});

test('AC-04 integration: ensureLocalAppium stop() terminates spawned process with 0 orphan PIDs', async () => {
  let checks = 0;
  const fetchImpl = async () => {
    checks += 1;
    if (checks === 1) throw new Error('not up yet');
    return { ok: true, json: async () => ({ value: { ready: true } }) };
  };
  const spawned = [];
  const handle = await ensureLocalAppium(
    { hostname: '127.0.0.1', port: 4723, useExternalServer: false },
    {
      fetchImpl,
      spawnImpl: () => {
        const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
          stdio: 'ignore',
          windowsHide: true,
        });
        spawned.push(child);
        return child;
      },
      startTimeoutMs: 5000,
    },
  );
  assert.equal(handle.owned, true);
  assert.ok(isPidAlive(spawned[0].pid));
  const res = await handle.stop();
  assert.equal(res.exited, true);
  assert.equal(res.orphan, false);
  assert.equal(isPidAlive(spawned[0].pid), false);
});

function writeFakeWdio(root, scriptBody) {
  const wdioPath = path.join(root, 'node_modules', '@wdio', 'cli', 'bin', 'wdio.js');
  fs.mkdirSync(path.dirname(wdioPath), { recursive: true });
  fs.writeFileSync(wdioPath, scriptBody, 'utf-8');
}

function waitForMobileClose(child, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) {
      setImmediate(() => resolve(getMobileState().lastRun));
      return;
    }
    const timer = setTimeout(() => reject(new Error('Timed out waiting for mobileRunnerService to become idle')), timeoutMs);
    timer.unref?.();
    child.once('close', () => {
      clearTimeout(timer);
      setImmediate(() => resolve(getMobileState().lastRun));
    });
  });
}

test('AC-02 integration: mobileRunnerService preserves 8 KiB head + 16 KiB tail on >2 MiB stderr with APPIUM-FATAL', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-mob-budget-'));
  try {
    writeFakeWdio(
      root,
      `
        process.stdout.write('WDIO-STDOUT-OK\\n');
        process.stderr.write('START-WDIO-RUN\\n');
        const chunk = 'tiếng Việt lỗi mobile 1234567890\\n'.repeat(1000);
        for (let i = 0; i < 65; i += 1) process.stderr.write(chunk);
        process.stderr.write('\\nTAIL-' + 'z'.repeat(20000) + 'APPIUM-FATAL', () => process.exit(1));
      `,
    );
    startMobileRun(
      { platform: 'android', specs: ['tests/mobile/smoke.e2e.js'], app: { type: 'installed', appPackage: 'com.demo.app', appActivity: '.Main' }, udid: '' },
      root,
    );
    const done = await waitForMobileClose(getActiveMobileRun()?.child, 10000);
    assert.equal(done.status, 'failed');
    assert.ok(done.stdoutSummary.text.includes('WDIO-STDOUT-OK'));
    assert.equal(done.stderrSummary.truncated, true);
    assert.ok(done.stderrSummary.totalBytes > 2 * 1024 * 1024);
    assert.ok(done.stderrSummary.text.startsWith('START-WDIO-RUN\n'));
    assert.ok(done.stderrSummary.text.endsWith('APPIUM-FATAL'));
    assert.ok(!done.stderrSummary.text.includes('\ufffd'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Merge parity (B-2 + outputBudget): mobileRunnerService masks secrets in live logs and summaries and strips internal fields', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-mob-mask-'));
  try {
    writeFakeWdio(
      root,
      `
        process.stdout.write('MOBLEAK https://admin:Pa55w0rdXYZ@host.example/x api_key=sk_' + 'live_abcdef123456\\n');
        process.stderr.write('ERRLEAK token=zzz999yyy\\n');
        process.exit(0);
      `,
    );
    startMobileRun(
      { platform: 'android', specs: ['tests/mobile/mask.e2e.js'], app: { type: 'installed', appPackage: 'com.demo.app', appActivity: '.Main' }, udid: '' },
      root,
    );
    const done = await waitForMobileClose(getActiveMobileRun()?.child, 10000);
    const state = getMobileState();
    const liveLogs = state.logs.map((l) => l.text).join('');
    for (const secret of ['Pa55w0rdXYZ', `sk_${'live_abcdef123456'}`, 'zzz999yyy']) {
      assert.ok(!liveLogs.includes(secret), `"${secret}" leaked in mobile live logs`);
      assert.ok(!done.stdoutSummary.text.includes(secret), `"${secret}" leaked in stdoutSummary`);
      assert.ok(!done.stderrSummary.text.includes(secret), `"${secret}" leaked in stderrSummary`);
    }
    assert.match(liveLogs, /MOBLEAK https:\/\/\*\*\*@host\.example\/x api_key=\*\*\*/);
    assert.match(done.stderrSummary.text, /ERRLEAK token=\*\*\*/);
    assert.ok(!('mask' in done) && !('flushLogs' in done) && !('outputBudget' in done), 'no internal fields exposed');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('AC-04 integration: mobileRunnerService stopMobileRun() terminates hanging child with 0 orphan PIDs', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-mob-stop-'));
  try {
    writeFakeWdio(root, 'setInterval(() => {}, 1000);');
    startMobileRun(
      { platform: 'android', specs: ['tests/mobile/hang.e2e.js'], app: { type: 'installed', appPackage: 'com.demo.app', appActivity: '.Main' }, udid: '' },
      root,
    );
    const active = getActiveMobileRun();
    const pid = active?.child?.pid;
    assert.ok(pid && isPidAlive(pid), 'mobile runner child must be alive before stop');
    const closed = waitForMobileClose(active.child, 10000);
    assert.equal(stopMobileRun(), true);
    const done = await closed;
    assert.equal(done.status, 'stopped');
    assert.equal(isPidAlive(pid), false, 'mobile runner child PID must not remain alive');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('AC-04 integration: mobileInspectorService stop() cleans up owned Appium child with 0 orphan PIDs', async () => {
  const spawned = [];
  const fetchImpl = async (url, init = {}) => {
    if (url.endsWith('/status')) return { ok: true, json: async () => ({ value: { ready: true } }) };
    if (init.method === 'POST' && url.endsWith('/session')) {
      return { ok: true, json: async () => ({ value: { sessionId: 'sess-1' } }) };
    }
    return { ok: true, json: async () => ({ value: null }) };
  };
  const inspector = createInspectorService({
    fetchImpl,
    ensureAppium: async () => {
      const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
        stdio: 'ignore',
        windowsHide: true,
      });
      spawned.push(child);
      return { url: 'http://127.0.0.1:4723', owned: true, child, stop: () => terminateAndVerifyExit(child) };
    },
  });
  await inspector.start(
    { key: 'tab-cleanup-1', platform: 'android', udid: 'emulator-5554', app: { type: 'installed', appPackage: 'com.demo.app', appActivity: '.Main' } },
    process.cwd(),
  );
  assert.ok(isPidAlive(spawned[0].pid));
  const stopped = await inspector.stop('tab-cleanup-1');
  assert.equal(stopped.stopped, true);
  assert.equal(isPidAlive(spawned[0].pid), false);
});

test('BUG-AUTO-02: ensureLocalAppium timeout preserves timeout message and cleans up child with 0 orphan PIDs', async () => {
  const spawned = [];
  await assert.rejects(
    () =>
      ensureLocalAppium(
        { hostname: '127.0.0.1', port: 4724, useExternalServer: false },
        {
          fetchImpl: async () => {
            throw new Error('ECONNREFUSED');
          },
          spawnImpl: () => {
            const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
              stdio: 'ignore',
              windowsHide: true,
            });
            spawned.push(child);
            return child;
          },
          startTimeoutMs: 600,
        },
      ),
    (err) => err && err.status === 503 && /Appium chưa sẵn sàng sau/.test(err.message),
  );
  assert.equal(spawned.length, 1);
  assert.equal(isPidAlive(spawned[0].pid), false, 'timed-out Appium child PID must not remain alive');
});
