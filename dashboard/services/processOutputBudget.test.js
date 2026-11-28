'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const {
  createOutputBudget,
  terminateAndVerifyExit,
  isPidAlive,
} = require('./processOutputBudget');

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
