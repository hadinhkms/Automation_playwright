'use strict';

/**
 * dashboard/services/qaSafePath.js
 * Phân giải vị trí `where` của finding thành đường dẫn an toàn trong dự án. Tách riêng khỏi
 * qaFindingFixerService để qaConflictService không phải nạp file đó (tránh vòng require qua qaService).
 */

const path = require('node:path');

/**
 * Phân giải đường dẫn an toàn trong phạm vi thư mục dự án (Chống Path Traversal).
 */
function resolveSafePath(root, rawWhere) {
  if (!rawWhere || typeof rawWhere !== 'string') return null;
  let trimmed = rawWhere.trim();

  // Nếu chuỗi chứa nhiều file/vị trí cách nhau bởi dấu phẩy, lấy vị trí đầu tiên
  if (trimmed.includes(',')) {
    trimmed = trimmed.split(',')[0].trim();
  }
  // Bỏ phần chú thích trong ngoặc đơn nếu có: ví dụ "test-cases/REQ-002...md (REQ-002/AC-005)" -> "test-cases/REQ-002...md"
  trimmed = trimmed.replace(/\s*\([^)]*\)\s*$/, '').trim();

  // Nhận diện số dòng ở cuối chuỗi dạng :<number>
  const match = trimmed.match(/^(.*?)(?::(\d+))?$/);
  const rawPath = match ? match[1].trim() : trimmed;
  const lineStr = match ? match[2] : null;
  const cleanPath = rawPath.replace(/\\/g, '/');

  // Chặn đường dẫn tuyệt đối, ổ đĩa Windows (C:), và Path Traversal (..)
  if (path.isAbsolute(cleanPath) || cleanPath.includes('..') || /^[a-zA-Z]:/i.test(cleanPath)) {
    return null;
  }

  const absPath = path.resolve(root, cleanPath);
  const normalizedRoot = path.resolve(root);

  if (!absPath.startsWith(normalizedRoot + path.sep) && absPath !== normalizedRoot) {
    return null;
  }

  const lineNumber = lineStr ? parseInt(lineStr, 10) : null;
  return {
    relPath: cleanPath,
    absPath,
    lineNumber: Number.isInteger(lineNumber) && lineNumber > 0 ? lineNumber : null,
  };
}

module.exports = { resolveSafePath };
