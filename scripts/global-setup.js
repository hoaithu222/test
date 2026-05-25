// scripts/global-setup.js
// Chạy MỘT LẦN trước toàn bộ test suite

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

export default async function globalSetup() {
  const startTime = new Date();

  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   CELLPHONES AUTOMATION TEST — BẮT ĐẦU KIỂM THỬ    ║');
  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║   Website : cellphones.com.vn                        ║`);
  console.log(`║   Nhóm   : 4 — Lớp C203                             ║`);
  console.log(`║   Thời điểm: ${startTime.toLocaleString('vi-VN').padEnd(38)}║`);
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');

  // Tạo thư mục cần thiết
  const dirs = [
    join(ROOT, 'test-results'),
    join(ROOT, 'screenshots'),
    join(ROOT, 'playwright-report'),
  ];
  dirs.forEach(dir => {
    mkdirSync(dir, { recursive: true });
  });

  // Ghi thời gian bắt đầu (global-teardown sẽ đọc lại)
  writeFileSync(
    join(ROOT, 'test-results', 'start-time.json'),
    JSON.stringify({ startTime: startTime.toISOString() })
  );

  console.log('  ✓ Thư mục test-results, screenshots đã sẵn sàng');
  console.log('  ✓ Bắt đầu chạy 39 test cases...\n');
}
