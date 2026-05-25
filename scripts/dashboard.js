// scripts/dashboard.js
// Tạo dashboard HTML đẹp từ kết quả JSON của Playwright
// Chạy: node scripts/dashboard.js
// Output: playwright-report/dashboard.html → tự mở trình duyệt

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT      = join(__dirname, '..');
const JSON_PATH = join(ROOT, 'test-results', 'results.json');
const OUT_DIR   = join(ROOT, 'playwright-report');
const OUT_PATH  = join(OUT_DIR, 'dashboard.html');

// ── Đọc dữ liệu JSON ──────────────────────────────────────────
if (!existsSync(JSON_PATH)) {
  console.error('\n❌ Chưa có file kết quả. Hãy chạy: npm test trước\n');
  process.exit(1);
}

const raw = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
mkdirSync(OUT_DIR, { recursive: true });

// ── Parse kết quả ─────────────────────────────────────────────
const tests = [];

function parseSuite(suite, featureName = '') {
  const name = suite.title || featureName;
  for (const spec of (suite.specs ?? [])) {
    for (const test of (spec.tests ?? [])) {
      const result  = test.results?.[0] ?? {};
      const status  = result.status ?? 'unknown';
      const dur     = result.duration ?? 0;
      const err     = result.error?.message ?? '';

      tests.push({
        feature: name,
        title:   spec.title,
        status,
        duration: dur,
        error:    err.split('\n')[0].substring(0, 120),
        retry:    test.results?.length > 1,
      });
    }
  }
  for (const child of (suite.suites ?? [])) {
    parseSuite(child, name || featureName);
  }
}

for (const suite of (raw.suites ?? [])) {
  parseSuite(suite);
}

// ── Tổng hợp số liệu ─────────────────────────────────────────
const total   = tests.length;
const pass    = tests.filter(t => t.status === 'passed').length;
const fail    = tests.filter(t => t.status === 'failed').length;
const skip    = tests.filter(t => t.status === 'skipped').length;
const rate    = total > 0 ? Math.round((pass / total) * 100) : 0;
const durTotal = tests.reduce((s, t) => s + t.duration, 0);
const durStr  = durTotal > 60000
  ? `${Math.floor(durTotal/60000)}m ${Math.floor((durTotal%60000)/1000)}s`
  : `${Math.floor(durTotal/1000)}s`;

// Nhóm theo chức năng
const byFeature = {};
for (const t of tests) {
  const key = t.feature || 'Khác';
  if (!byFeature[key]) byFeature[key] = { pass: 0, fail: 0, skip: 0, tests: [] };
  byFeature[key][t.status === 'passed' ? 'pass' : t.status === 'failed' ? 'fail' : 'skip']++;
  byFeature[key].tests.push(t);
}

const runDate = raw.stats?.startTime
  ? new Date(raw.stats.startTime).toLocaleString('vi-VN')
  : new Date().toLocaleString('vi-VN');

// ── Tạo HTML rows cho mỗi test ───────────────────────────────
function badge(status) {
  if (status === 'passed')  return '<span class="badge pass">✅ PASS</span>';
  if (status === 'failed')  return '<span class="badge fail">❌ FAIL</span>';
  return '<span class="badge skip">⏭ SKIP</span>';
}

function featureRows() {
  return Object.entries(byFeature).map(([feat, data]) => {
    const featRate = data.pass + data.fail > 0
      ? Math.round(data.pass / (data.pass + data.fail) * 100) : 100;

    const rows = data.tests.map((t, i) => `
      <tr class="test-row ${t.status}">
        <td class="tc-num">${i + 1}</td>
        <td class="tc-title">${escHtml(t.title)}${t.retry ? ' <span class="retry-tag">retry</span>' : ''}</td>
        <td class="tc-status">${badge(t.status)}</td>
        <td class="tc-dur">${(t.duration/1000).toFixed(1)}s</td>
        <td class="tc-err">${t.error ? `<span class="err-text" title="${escHtml(t.error)}">${escHtml(t.error.substring(0,80))}…</span>` : ''}</td>
      </tr>`).join('');

    return `
    <div class="feature-card" id="${escHtml(feat.replace(/\s+/g,'-'))}">
      <div class="feature-header" onclick="toggleFeature(this)">
        <span class="feat-icon">${feat.includes('Tìm') ? '🔍' : feat.includes('Lọc') ? '🎛️' : feat.includes('Sắp') ? '↕️' : feat.includes('Chi') ? '📦' : feat.includes('Giỏ') ? '🛒' : '🧪'}</span>
        <span class="feat-name">${escHtml(feat)}</span>
        <span class="feat-counts">
          <span class="c-pass">✅ ${data.pass}</span>
          <span class="c-fail">❌ ${data.fail}</span>
          <span class="c-skip">⏭ ${data.skip}</span>
        </span>
        <div class="feat-bar">
          <div class="feat-bar-fill" style="width:${featRate}%"></div>
        </div>
        <span class="feat-rate">${featRate}%</span>
        <span class="toggle-icon">▼</span>
      </div>
      <div class="feature-body">
        <table class="tc-table">
          <thead>
            <tr><th>#</th><th>Tên Test Case</th><th>Kết quả</th><th>Thời gian</th><th>Lỗi</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
  }).join('');
}

function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ── Chart data ────────────────────────────────────────────────
const chartLabels = Object.keys(byFeature).map(k => k.split('|')[0].trim());
const chartPass   = Object.values(byFeature).map(d => d.pass);
const chartFail   = Object.values(byFeature).map(d => d.fail);

// ── Build HTML ────────────────────────────────────────────────
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Test Dashboard — CellphoneS | Nhóm 4 C203</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<style>
  :root {
    --pass:   #22c55e; --pass-bg:  #f0fdf4;
    --fail:   #ef4444; --fail-bg:  #fef2f2;
    --skip:   #f59e0b; --skip-bg:  #fffbeb;
    --primary:#1e40af; --primary-light:#dbeafe;
    --bg:     #f8fafc; --card:     #ffffff;
    --border: #e2e8f0; --text:     #1e293b;
    --text2:  #64748b; --shadow:   0 2px 8px rgba(0,0,0,.08);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); }

  /* ── Header ── */
  .header {
    background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%);
    color: white; padding: 28px 40px;
    display: flex; align-items: center; gap: 20px;
  }
  .header-logo { font-size: 40px; }
  .header h1  { font-size: 24px; font-weight: 700; }
  .header p   { font-size: 14px; opacity: .8; margin-top: 4px; }
  .header-meta { margin-left: auto; text-align: right; font-size: 13px; opacity: .85; }

  /* ── Layout ── */
  .container { max-width: 1200px; margin: 0 auto; padding: 32px 24px; }

  /* ── KPI Cards ── */
  .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 32px; }
  .kpi-card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 12px; padding: 20px; text-align: center;
    box-shadow: var(--shadow); transition: transform .15s;
  }
  .kpi-card:hover { transform: translateY(-2px); }
  .kpi-value { font-size: 36px; font-weight: 800; line-height: 1; }
  .kpi-label { font-size: 13px; color: var(--text2); margin-top: 6px; }
  .kpi-card.total  .kpi-value { color: var(--primary); }
  .kpi-card.pass   .kpi-value { color: var(--pass); }
  .kpi-card.fail   .kpi-value { color: var(--fail); }
  .kpi-card.skip   .kpi-value { color: var(--skip); }
  .kpi-card.rate   .kpi-value { color: ${rate >= 80 ? 'var(--pass)' : rate >= 60 ? 'var(--skip)' : 'var(--fail)'}; }

  /* ── Progress bar ── */
  .progress-wrap { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px 24px; margin-bottom: 32px; box-shadow: var(--shadow); }
  .progress-label { display: flex; justify-content: space-between; margin-bottom: 10px; font-weight: 600; }
  .progress-bar { height: 16px; background: #e2e8f0; border-radius: 8px; overflow: hidden; }
  .progress-fill {
    height: 100%; border-radius: 8px;
    background: linear-gradient(90deg, var(--pass) 0%, #16a34a 100%);
    width: ${rate}%; transition: width 1s ease;
  }
  .progress-segments { display: flex; gap: 20px; margin-top: 12px; font-size: 13px; color: var(--text2); }
  .progress-segments span::before { content: '●'; margin-right: 5px; }
  .seg-pass::before { color: var(--pass) !important; }
  .seg-fail::before { color: var(--fail) !important; }
  .seg-skip::before { color: var(--skip) !important; }

  /* ── Charts ── */
  .charts-grid { display: grid; grid-template-columns: 280px 1fr; gap: 20px; margin-bottom: 32px; }
  .chart-card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 12px; padding: 20px; box-shadow: var(--shadow);
  }
  .chart-card h3 { font-size: 15px; color: var(--text2); margin-bottom: 16px; font-weight: 600; }
  .chart-wrap { position: relative; height: 220px; }

  /* ── Features ── */
  .section-title { font-size: 18px; font-weight: 700; color: var(--primary); margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }

  .feature-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; margin-bottom: 12px; box-shadow: var(--shadow); overflow: hidden; }
  .feature-header {
    display: flex; align-items: center; gap: 12px; padding: 16px 20px;
    cursor: pointer; user-select: none;
    transition: background .15s;
  }
  .feature-header:hover { background: #f8fafc; }
  .feat-icon  { font-size: 20px; }
  .feat-name  { font-weight: 600; font-size: 15px; flex: 1; }
  .feat-counts { display: flex; gap: 12px; font-size: 13px; font-weight: 600; }
  .c-pass { color: var(--pass); }
  .c-fail { color: var(--fail); }
  .c-skip { color: var(--skip); }
  .feat-bar { width: 80px; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
  .feat-bar-fill { height: 100%; background: var(--pass); border-radius: 4px; }
  .feat-rate { font-size: 13px; font-weight: 700; color: var(--text2); min-width: 36px; text-align: right; }
  .toggle-icon { color: var(--text2); font-size: 12px; transition: transform .2s; }
  .feature-card.collapsed .toggle-icon { transform: rotate(-90deg); }

  .feature-body { display: block; border-top: 1px solid var(--border); }
  .feature-card.collapsed .feature-body { display: none; }

  /* ── Table ── */
  .tc-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .tc-table th {
    background: #f1f5f9; color: var(--text2);
    font-weight: 600; padding: 10px 14px; text-align: left;
    border-bottom: 1px solid var(--border);
  }
  .tc-table td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
  .tc-table tr:last-child td { border-bottom: none; }
  .tc-table tr.passed td { background: #fafffe; }
  .tc-table tr.failed td { background: #fff8f8; }
  .tc-table tr.skipped td { background: #fffdf5; }
  .tc-table tr:hover td { background: #f8fafc !important; }
  .tc-num   { width: 40px; color: var(--text2); font-weight: 600; }
  .tc-title { font-weight: 500; }
  .tc-status{ width: 100px; }
  .tc-dur   { width: 80px; color: var(--text2); }
  .tc-err   { color: var(--fail); font-size: 12px; }
  .err-text { cursor: help; }
  .retry-tag { font-size: 10px; background: var(--skip-bg); color: var(--skip); padding: 1px 6px; border-radius: 4px; font-weight: 600; }

  /* ── Badge ── */
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; }
  .badge.pass { background: var(--pass-bg); color: #15803d; }
  .badge.fail { background: var(--fail-bg); color: #b91c1c; }
  .badge.skip { background: var(--skip-bg); color: #b45309; }

  /* ── Filter bar ── */
  .filter-bar { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .filter-btn { padding: 7px 16px; border-radius: 20px; border: 1.5px solid var(--border); background: white; cursor: pointer; font-size: 13px; font-weight: 600; transition: all .15s; }
  .filter-btn:hover { border-color: var(--primary); color: var(--primary); }
  .filter-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
  .filter-btn.pass-btn.active  { background: var(--pass);  border-color: var(--pass); }
  .filter-btn.fail-btn.active  { background: var(--fail);  border-color: var(--fail); }
  .filter-btn.skip-btn.active  { background: var(--skip);  border-color: var(--skip); }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .kpi-grid { grid-template-columns: repeat(3, 1fr); }
    .charts-grid { grid-template-columns: 1fr; }
    .header { padding: 16px 20px; flex-wrap: wrap; }
    .container { padding: 16px; }
    .header-meta { margin-left: 0; }
  }

  /* ── Footer ── */
  .footer { text-align: center; padding: 24px; color: var(--text2); font-size: 13px; border-top: 1px solid var(--border); margin-top: 16px; }
</style>
</head>
<body>

<!-- Header -->
<div class="header">
  <div class="header-logo">📱</div>
  <div>
    <h1>CellphoneS — Automation Test Dashboard</h1>
    <p>Playwright + JavaScript | Page Object Model | Nhóm 4 — Lớp C203</p>
  </div>
  <div class="header-meta">
    <div>🕐 ${runDate}</div>
    <div style="margin-top:4px">⏱ Tổng thời gian: ${durStr}</div>
    <div style="margin-top:4px">🌐 cellphones.com.vn</div>
  </div>
</div>

<div class="container">

  <!-- KPI Cards -->
  <div class="kpi-grid">
    <div class="kpi-card total">
      <div class="kpi-value">${total}</div>
      <div class="kpi-label">Tổng Test Case</div>
    </div>
    <div class="kpi-card pass">
      <div class="kpi-value">${pass}</div>
      <div class="kpi-label">✅ Đạt (Pass)</div>
    </div>
    <div class="kpi-card fail">
      <div class="kpi-value">${fail}</div>
      <div class="kpi-label">❌ Thất bại (Fail)</div>
    </div>
    <div class="kpi-card skip">
      <div class="kpi-value">${skip}</div>
      <div class="kpi-label">⏭ Bỏ qua (Skip)</div>
    </div>
    <div class="kpi-card rate">
      <div class="kpi-value">${rate}%</div>
      <div class="kpi-label">Tỉ lệ Pass</div>
    </div>
  </div>

  <!-- Progress bar -->
  <div class="progress-wrap">
    <div class="progress-label">
      <span>Tiến độ kiểm thử</span>
      <span style="color:${rate >= 80 ? 'var(--pass)' : 'var(--fail)'}">${pass}/${total} Test Case đạt yêu cầu</span>
    </div>
    <div class="progress-bar"><div class="progress-fill"></div></div>
    <div class="progress-segments">
      <span class="seg-pass">Pass: ${pass}</span>
      <span class="seg-fail">Fail: ${fail}</span>
      <span class="seg-skip">Skip: ${skip}</span>
    </div>
  </div>

  <!-- Charts -->
  <div class="charts-grid">
    <div class="chart-card">
      <h3>📊 Phân bố kết quả</h3>
      <div class="chart-wrap">
        <canvas id="pieChart"></canvas>
      </div>
    </div>
    <div class="chart-card">
      <h3>📈 Kết quả theo chức năng</h3>
      <div class="chart-wrap">
        <canvas id="barChart"></canvas>
      </div>
    </div>
  </div>

  <!-- Feature Cards -->
  <div class="section-title">🧪 Chi tiết từng chức năng</div>

  <div class="filter-bar">
    <button class="filter-btn active" onclick="filterTests('all', this)">Tất cả (${total})</button>
    <button class="filter-btn pass-btn" onclick="filterTests('passed', this)">✅ Pass (${pass})</button>
    <button class="filter-btn fail-btn" onclick="filterTests('failed', this)">❌ Fail (${fail})</button>
    <button class="filter-btn skip-btn" onclick="filterTests('skipped', this)">⏭ Skip (${skip})</button>
  </div>

  <div id="features-container">
    ${featureRows()}
  </div>

</div>

<div class="footer">
  Báo cáo tự động tạo bởi <strong>scripts/dashboard.js</strong> |
  Playwright ${raw.config?.version ?? 'v1.44'} + JavaScript |
  Nhóm 4 — C203 — Học viện Kỹ Thuật Mật Mã
</div>

<script>
// ── Charts ──────────────────────────────────────────────────
const pieCtx = document.getElementById('pieChart').getContext('2d');
new Chart(pieCtx, {
  type: 'doughnut',
  data: {
    labels: ['Pass', 'Fail', 'Skip'],
    datasets: [{
      data: [${pass}, ${fail}, ${skip}],
      backgroundColor: ['#22c55e', '#ef4444', '#f59e0b'],
      borderWidth: 3, borderColor: '#fff',
    }],
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { padding: 16, font: { size: 13 } } },
    },
    cutout: '65%',
  },
});

const barCtx = document.getElementById('barChart').getContext('2d');
new Chart(barCtx, {
  type: 'bar',
  data: {
    labels: ${JSON.stringify(chartLabels)},
    datasets: [
      { label: 'Pass', data: ${JSON.stringify(chartPass)}, backgroundColor: '#22c55e', borderRadius: 4 },
      { label: 'Fail', data: ${JSON.stringify(chartFail)}, backgroundColor: '#ef4444', borderRadius: 4 },
    ],
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: {
      x: { stacked: false, grid: { display: false } },
      y: { beginAtZero: true, ticks: { stepSize: 1 } },
    },
  },
});

// ── Toggle feature ──────────────────────────────────────────
function toggleFeature(header) {
  header.closest('.feature-card').classList.toggle('collapsed');
}

// ── Filter tests ────────────────────────────────────────────
function filterTests(status, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.test-row').forEach(row => {
    if (status === 'all') {
      row.style.display = '';
    } else {
      row.style.display = row.classList.contains(status) ? '' : 'none';
    }
  });

  // Expand all feature cards when filtering
  if (status !== 'all') {
    document.querySelectorAll('.feature-card').forEach(c => c.classList.remove('collapsed'));
  }
}

// ── Auto-collapse empty sections ────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Expand all by default
  document.querySelectorAll('.feature-card').forEach(card => {
    card.classList.remove('collapsed');
  });
});
</script>
</body>
</html>`;

writeFileSync(OUT_PATH, html, 'utf8');
console.log(`\n✅ Dashboard đã tạo: ${OUT_PATH}`);
console.log(`   Pass: ${pass} | Fail: ${fail} | Skip: ${skip} | Tỉ lệ: ${rate}%\n`);

// Tự mở trình duyệt
const openCmd = process.platform === 'win32'
  ? `start "" "${OUT_PATH}"`
  : process.platform === 'darwin'
    ? `open "${OUT_PATH}"`
    : `xdg-open "${OUT_PATH}"`;

exec(openCmd, (err) => {
  if (err) console.log(`   Mở thủ công: ${OUT_PATH}`);
});
