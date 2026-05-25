// scripts/global-teardown.js
// Chạy MỘT LẦN sau khi toàn bộ test suite hoàn thành

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

export default async function globalTeardown() {
  const endTime = new Date();
  const startTimePath = join(ROOT, 'test-results', 'start-time.json');

  let duration = 'N/A';
  if (existsSync(startTimePath)) {
    try {
      const { startTime } = JSON.parse(readFileSync(startTimePath, 'utf8'));
      const ms = endTime - new Date(startTime);
      const min = Math.floor(ms / 60000);
      const sec = Math.floor((ms % 60000) / 1000);
      duration = min > 0 ? `${min}m ${sec}s` : `${sec}s`;
    } catch {}
  }

  // Đọc kết quả JSON nếu có
  const resultsPath = join(ROOT, 'test-results', 'results.json');
  let summary = null;
  if (existsSync(resultsPath)) {
    try {
      const data = JSON.parse(readFileSync(resultsPath, 'utf8'));
      const suites = data.suites ?? [];
      let pass = 0, fail = 0, skip = 0, total = 0;

      function countTests(suiteList) {
        for (const suite of suiteList) {
          for (const spec of (suite.specs ?? [])) {
            for (const test of (spec.tests ?? [])) {
              total++;
              const status = test.results?.[0]?.status;
              if (status === 'passed')  pass++;
              else if (status === 'failed')  fail++;
              else skip++;
            }
          }
          countTests(suite.suites ?? []);
        }
      }
      countTests(suites);
      summary = { pass, fail, skip, total };
    } catch {}
  }

  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║            KẾT QUẢ KIỂM THỬ TỔNG HỢP               ║');
  console.log('╠══════════════════════════════════════════════════════╣');

  if (summary) {
    const rate = summary.total > 0
      ? Math.round((summary.pass / summary.total) * 100) : 0;
    const bar = '█'.repeat(Math.floor(rate / 5)) + '░'.repeat(20 - Math.floor(rate / 5));

    console.log(`║   Tổng test  : ${String(summary.total).padEnd(36)}║`);
    console.log(`║   ✅ Pass    : ${String(summary.pass).padEnd(36)}║`);
    console.log(`║   ❌ Fail    : ${String(summary.fail).padEnd(36)}║`);
    console.log(`║   ⏭  Skip   : ${String(summary.skip).padEnd(36)}║`);
    console.log('╠══════════════════════════════════════════════════════╣');
    console.log(`║   Tỉ lệ Pass : ${String(rate + '%').padEnd(36)}║`);
    console.log(`║   [${bar}] ${String(rate + '%').padStart(3)}    ║`);
  }

  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║   Thời gian  : ${duration.padEnd(36)}║`);
  console.log(`║   Báo cáo   : playwright-report/index.html           ║`);
  console.log('╚══════════════════════════════════════════════════════╝');

  if (summary?.fail > 0) {
    console.log('\n  ⚠  Có test FAIL — xem chi tiết: npm run report\n');
  } else if (summary?.pass === summary?.total) {
    console.log('\n  🎉  Tất cả test PASS! Tuyệt vời!\n');
  }
}
