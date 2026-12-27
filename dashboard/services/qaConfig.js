'use strict';

/**
 * dashboard/services/qaConfig.js
 * Đọc cấu hình QA của repo đang mở. Tách khỏi qaService để qaConflictService dùng được mà không
 * phải nạp qaService (qaService nạp qaConflictService, nên nạp ngược là một vòng require).
 */

const fs = require('fs');
const path = require('path');
const { normalizeDashboardConfig, DEFAULT_CONFIG } = require('../../core/config/dashboardConfig');

const FALLBACK_DIRS = { requirements: 'requirements', testCases: 'test-cases', specs: 'tests' };
const FALLBACK_DECISIONS_FILE = 'decisions.json';

/**
 * Đọc cấu hình QA của CHÍNH repo đang mở, không phải của Hub.
 * dashboardConfig.json nằm trong excludes của sync nên mỗi repo tự giữ giá trị riêng.
 */
function readQaConfig(root) {
  const configPath = path.join(root, 'core', 'config', 'dashboardConfig.json');
  let raw = {};
  try {
    if (fs.existsSync(configPath)) raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (_) {
    raw = {};
  }
  const declaresQa = Boolean(raw && typeof raw.qa === 'object' && raw.qa && Object.keys(raw.qa).length);
  try {
    const qa = normalizeDashboardConfig(raw).qa || {};
    return {
      dirs: {
        requirements: qa.requirements || FALLBACK_DIRS.requirements,
        testCases: qa.testCases || FALLBACK_DIRS.testCases,
        specs: qa.specs || FALLBACK_DIRS.specs,
      },
      decisionsFile: qa.decisionsFile || FALLBACK_DECISIONS_FILE,
      configPath: fs.existsSync(configPath) ? 'core/config/dashboardConfig.json' : null,
      // Sync có thể giao dashboard/ mà giữ lại core/ (khi repo này còn code riêng trong core/).
      // Khi đó normalizeDashboardConfig bản cũ không biết khóa `qa` và âm thầm bỏ nó đi: cấu hình
      // nằm sờng sờng trong file nhưng không có tác dụng. Đọc sai thư mục cho ra "0 vấn đề"
      // trông y hệt "đã sạch", nên phải nói ra thay vì lặng lẽ dùng mặc định.
      staleCore: declaresQa && !Object.keys(qa).length,
    };
  } catch (_) {
    // Config hỏng không được làm chết mục QA — dùng mặc định và vẫn chạy.
    const base = DEFAULT_CONFIG.qa || {};
    return {
      dirs: { ...FALLBACK_DIRS },
      decisionsFile: base.decisionsFile || FALLBACK_DECISIONS_FILE,
      configPath: null,
      staleCore: false,
    };
  }
}

module.exports = { readQaConfig, FALLBACK_DIRS, FALLBACK_DECISIONS_FILE };
