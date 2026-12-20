/**
 * dashboard/services/mobileRunStream.js
 * Parses WDIO spec reporter output, masks secrets per line (B-2 / Z-3), and
 * tracks bounded stdout/stderr summaries (8 KiB head + 16 KiB tail).
 */
const { createLogMasker } = require('./logMasker');

const RESULT_PATTERN = /(✓|✖)\s+(.+?)\s*$/;
const ANSI_PATTERN = /\x1b\[[0-9;]*m/g;

function consumeLine(run, rawLine, onChange) {
  const line = rawLine.replace(ANSI_PATTERN, '');
  if (run.phase === 'starting' && /RUNNING in/i.test(line)) {
    run.phase = 'testing';
    onChange?.();
  }
  const match = RESULT_PATTERN.exec(line);
  if (!match) return;
  const title = match[2].replace(/\s*\(\d+(\.\d+)?m?s\)$/, '');
  if (run.results.some((r) => r.title === title)) return;
  run.results.push({ title, status: match[1] === '✓' ? 'passed' : 'failed' });
  onChange?.();
}

function finalizeMaskedSummary(budget, mask) {
  const summary = budget.finalize();
  return { ...summary, text: mask(summary.text) };
}

function pipeMobileStream(run, stream, name, { logTail, maxLog, publish, onStatus }) {
  // B-2: log đã che bí mật (theo dòng) trước khi vào bộ đệm /api/state và trước SSE; phân tích kết quả dùng văn bản gốc.
  const masker = createLogMasker(run.mask, (text) => {
    logTail.push({ stream: name, text });
    if (logTail.length > maxLog) logTail.shift();
    publish('mobile_log', { runId: run.id, stream: name, text });
  });
  run.flushLogs.push(masker.flush);
  stream.setEncoding('utf8'); // Z-3: không làm vỡ ký tự đa byte giữa hai chunk
  stream.on('data', (chunk) => {
    const text = String(chunk);
    run.outputBudget?.[name]?.push(text);
    masker.push(text);
    const lines = (run.lineBuffer[name] + text).split(/\r?\n/);
    run.lineBuffer[name] = lines.pop();
    lines.forEach((l) => consumeLine(run, l, onStatus));
  });
}

module.exports = { consumeLine, finalizeMaskedSummary, pipeMobileStream };
