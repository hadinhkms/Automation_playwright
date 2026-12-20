'use strict';

const { execFile } = require('node:child_process');

const DEFAULT_HEAD_BYTES = 8192;
const DEFAULT_TAIL_BYTES = 16384;

function trimHeadUtf8(buf) {
  const end = buf.length;
  if (end === 0) return buf;
  let i = end - 1;
  while (i >= 0 && end - i <= 4 && (buf[i] & 0xc0) === 0x80) i -= 1;
  if (i < 0) return Buffer.alloc(0);
  const lead = buf[i];
  let expected = 1;
  if (lead < 0x80) expected = 1;
  else if ((lead & 0xe0) === 0xc0) expected = 2;
  else if ((lead & 0xf0) === 0xe0) expected = 3;
  else if ((lead & 0xf8) === 0xf0) expected = 4;
  else return buf.subarray(0, i);
  return end - i >= expected ? buf : buf.subarray(0, i);
}

function trimTailUtf8(buf) {
  let start = 0;
  const limit = Math.min(buf.length, 4);
  while (start < limit && (buf[start] & 0xc0) === 0x80) start += 1;
  return buf.subarray(start);
}

/**
 * Streaming O(head + tail) output budget matching Hub contract (8 KiB head + 16 KiB tail, UTF-8 safe).
 */
function createOutputBudget({ headBytes = DEFAULT_HEAD_BYTES, tailBytes = DEFAULT_TAIL_BYTES } = {}) {
  if (headBytes < 0 || tailBytes < 0) throw new Error('headBytes and tailBytes must be non-negative');
  let totalBytes = 0;
  let headBuf = Buffer.alloc(0);
  let tailBuf = Buffer.alloc(0);

  function push(chunk) {
    if (chunk === null || chunk === undefined) return;
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf-8');
    if (buf.length === 0) return;
    totalBytes += buf.length;
    if (headBuf.length < headBytes) {
      const need = headBytes - headBuf.length;
      headBuf = Buffer.concat([headBuf, buf.subarray(0, need)]);
    }
    if (tailBytes > 0) {
      const combined = tailBuf.length > 0 ? Buffer.concat([tailBuf, buf]) : buf;
      tailBuf = combined.length > tailBytes ? Buffer.from(combined.subarray(combined.length - tailBytes)) : Buffer.from(combined);
    }
  }

  function finalize() {
    if (totalBytes === 0) return { text: '', truncated: false, omittedBytes: 0, totalBytes: 0 };
    if (totalBytes <= headBytes + tailBytes) {
      const overlap = headBuf.length + tailBuf.length - totalBytes;
      const full = overlap > 0 ? Buffer.concat([headBuf, tailBuf.subarray(overlap)]) : Buffer.concat([headBuf, tailBuf]);
      return { text: full.toString('utf-8'), truncated: false, omittedBytes: 0, totalBytes };
    }
    const headSafe = trimHeadUtf8(headBuf);
    const tailSafe = trimTailUtf8(tailBuf);
    const omittedBytes = Math.max(0, totalBytes - headSafe.length - tailSafe.length);
    const marker = `\n...[output truncated: ${omittedBytes} bytes omitted; kept ${headSafe.length}B head + ${tailSafe.length}B tail]...\n`;
    return {
      text: `${headSafe.toString('utf-8')}${marker}${tailSafe.toString('utf-8')}`,
      truncated: true,
      omittedBytes,
      totalBytes,
    };
  }

  return { push, finalize };
}

function applyOutputBudget(data, opts) {
  const b = createOutputBudget(opts);
  b.push(data);
  return b.finalize();
}

function isPidAlive(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (_) { return false; }
}

function waitForChildExit(child, timeoutMs) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(t);
      child.off('close', onDone);
      child.off('exit', onDone);
      resolve(ok);
    };
    const onDone = () => finish(true);
    const t = setTimeout(() => finish(false), timeoutMs);
    t.unref?.();
    child.once('close', onDone);
    child.once('exit', onDone);
  });
}

/**
 * Terminate a child process tree and wait until its exit is observed (BR-04, AC-04, 0 orphan PID).
 */
async function terminateAndVerifyExit(child, { timeoutMs = 4000 } = {}) {
  if (!child || !child.pid || child.exitCode !== null || child.signalCode !== null) {
    return { exited: true, orphan: false };
  }
  const waitClose = waitForChildExit(child, timeoutMs);
  if (process.platform === 'win32') {
    await new Promise((r) => execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }, () => r()));
  } else {
    try { child.kill('SIGTERM'); } catch (_) {}
  }
  const closed = await waitClose;
  if (!closed && isPidAlive(child.pid)) {
    try { child.kill('SIGKILL'); } catch (_) {}
    await waitForChildExit(child, 1000);
  }
  return { exited: !isPidAlive(child.pid), orphan: isPidAlive(child.pid) };
}

module.exports = {
  DEFAULT_HEAD_BYTES,
  DEFAULT_TAIL_BYTES,
  createOutputBudget,
  applyOutputBudget,
  terminateAndVerifyExit,
  isPidAlive,
};
