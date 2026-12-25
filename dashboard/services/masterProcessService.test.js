const { test } = require('node:test');
const assert = require('assert');
const path = require('path');
const {
  detectMasterRoot,
  validateProjectPath,
  getProjectStatus,
  runMasterAction,
  syncProject,
} = require('./masterProcessService');
const { runCommand } = require('./masterProcessUtils');

const projectRoot = path.resolve(__dirname, '../..');
const hubRoot = detectMasterRoot(projectRoot);
const needsHub = { skip: hubRoot ? false : 'Máy này không có Master Process Hub; đặt MASTER_PROCESS_ROOT để chạy.' };

test('validateProjectPath: whitelist, đường dẫn lạ bị từ chối 403', () => {
  assert.strictEqual(path.resolve(validateProjectPath(projectRoot)), path.resolve(projectRoot));
  assert.throws(() => {
    validateProjectPath('C:\\Windows\\System32');
  }, (err) => err.statusCode === 403, 'Should reject non-whitelisted path with 403');
});

test('runCommand: tiến trình con quá hạn bị dừng', async () => {
  const start = Date.now();
  const res = await runCommand(process.execPath, ['-e', 'setTimeout(() => {}, 5000)'], projectRoot, { timeout: 300 });
  const elapsed = Date.now() - start;
  assert(elapsed < 4000, `Process should be terminated promptly, took ${elapsed}ms`);
  assert(res.timedOut === true || res.code === 124, 'Result should indicate timeout');
});

test('getProjectStatus: có trạng thái drift và số liệu chất lượng', needsHub, async () => {
  const status = await getProjectStatus(projectRoot);
  assert(status.available, 'Status should be available');
  assert(status.drift_status, 'Status should have drift_status');
  assert(typeof status.quality?.candidates_lines === 'number', 'Status should contain quality metrics');
});

test('runMasterAction: chạy song song bị từ chối 409', needsHub, async () => {
  const first = runMasterAction(projectRoot, 'doctor');
  const second = await runMasterAction(projectRoot, 'doctor');
  assert.strictEqual(second.code, 409, 'Parallel execution should return conflict 409');
  assert.strictEqual(second.ok, false, 'Parallel execution should not succeed');
  await first;
});

test('syncProject: dryRun chạy và trả exit code', needsHub, async () => {
  const res = await syncProject(projectRoot, { dryRun: true });
  assert(typeof res.code === 'number', 'sync dryRun should execute and return exit code');
});
