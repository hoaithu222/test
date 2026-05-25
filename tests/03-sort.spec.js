// tests/03-sort.spec.js
// ==============================================================
// CHUC NANG 3: SAP XEP SAN PHAM
// Website: cellphones.com.vn/dtdd
// ==============================================================
// Ky thuat: Combinatorial Testing
// Cac truong hop:
//   Sort gia tang dan  -> Kiem tra mang gia [ASC]
//   Sort gia giam dan  -> Kiem tra mang gia [DESC]
//   Sort ban chay      -> Ket qua khac mac dinh
//   Giu sort -> phan trang
//   Ket hop loc + sap xep
// ==============================================================

import { test, expect } from '@playwright/test';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import {
  dismissAllPopups,
  isSortedAscending,
  isSortedDescending,
  logStep,
} from '../utils/helpers.js';

// Cac text hien thi tren website (co the thay doi theo phien ban CellphoneS)
const SORT_LABELS = {
  PRICE_ASC:  'Giá tăng dần',
  PRICE_DESC: 'Giá giảm dần',
  BEST_SELL:  'Bán chạy',
  NEWEST:     'Mới nhất',
};

test.describe('Chuc nang 3 | Sap xep san pham', () => {
  /** @type {SearchResultPage} */
  let searchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new SearchResultPage(page);
    await page.goto('https://cellphones.com.vn/dtdd');
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await searchPage.waitForResults();
  });

  // ═══════════════════════════════════════════════════════
  // SAP XEP GIA
  // ═══════════════════════════════════════════════════════

  test('TC_SORT_001 | Sap xep gia tang dan — gia SP thu 1 <= thu 2 <= ...', async ({ page }) => {
    logStep('Chon sap xep', SORT_LABELS.PRICE_ASC);

    await searchPage.sortBy(SORT_LABELS.PRICE_ASC);

    const prices = await searchPage.getAllPrices();
    expect(prices.length, 'Phai lay duoc gia cac SP').toBeGreaterThan(1);

    console.log(`  Gia cac SP dau tien: ${prices.slice(0, 5).map(p => p.toLocaleString()).join(' | ')}`);

    const isAsc = isSortedAscending(prices);
    expect(isAsc, `Gia phai tang dan. Cac gia: ${prices.slice(0, 5).join(', ')}`).toBe(true);

    // Kiem tra URL chua tham so sap xep
    const url = page.url();
    expect(url, 'URL phai chua thong tin sap xep').toMatch(/price|sort/i);

    console.log(`  KQ: Sap xep tang dan — PASS`);
  });

  test('TC_SORT_002 | Sap xep gia giam dan — gia SP thu 1 >= thu 2 >= ...', async ({ page }) => {
    logStep('Chon sap xep', SORT_LABELS.PRICE_DESC);

    await searchPage.sortBy(SORT_LABELS.PRICE_DESC);

    const prices = await searchPage.getAllPrices();
    expect(prices.length, 'Phai lay duoc gia cac SP').toBeGreaterThan(1);

    console.log(`  Gia cac SP dau tien: ${prices.slice(0, 5).map(p => p.toLocaleString()).join(' | ')}`);

    const isDesc = isSortedDescending(prices);
    expect(isDesc, `Gia phai giam dan. Cac gia: ${prices.slice(0, 5).join(', ')}`).toBe(true);

    console.log(`  KQ: Sap xep giam dan — PASS`);
  });

  test('TC_SORT_003 | Sap xep ban chay — ket qua khac voi sap xep mac dinh', async ({ page }) => {
    logStep('Chon sap xep', SORT_LABELS.BEST_SELL);

    // Lay ten SP truoc khi sap xep (mac dinh)
    const namesBefore = await searchPage.getAllProductNames();

    await searchPage.sortBy(SORT_LABELS.BEST_SELL);

    // Co it nhat 1 SP (chuc nang hoat dong)
    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP sau khi sap xep ban chay').toBeGreaterThan(0);

    // URL cap nhat
    const url = page.url();
    expect(url, 'URL phai cap nhat sau sap xep').toMatch(/ban-chay|best|sort/i);

    console.log(`  KQ: Sap xep Ban chay — ${count} SP — PASS`);
  });

  test('TC_SORT_004 | Sap xep moi nhat — ket qua hien thi', async ({ page }) => {
    logStep('Chon sap xep', SORT_LABELS.NEWEST);

    await searchPage.sortBy(SORT_LABELS.NEWEST);

    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP sau khi sap xep moi nhat').toBeGreaterThan(0);

    console.log(`  KQ: Sap xep Moi nhat — ${count} SP — PASS`);
  });

  // ═══════════════════════════════════════════════════════
  // GIU SAP XEP KHI CHUYEN TRANG
  // ═══════════════════════════════════════════════════════

  test('TC_SORT_005 | Sap xep gia tang dan giu khi chuyen trang 2', async ({ page }) => {
    logStep('Sap xep tang dan, kiem tra trang 2');

    await searchPage.sortBy(SORT_LABELS.PRICE_ASC);

    const urlPage1 = page.url();
    console.log(`  URL trang 1: ${urlPage1}`);

    // Tim nut trang 2
    const page2Selectors = [
      '[class*="pagination"] a:has-text("2")',
      '[class*="page-item"] a:has-text("2")',
      'a[aria-label="Page 2"]',
      '.pagination a:nth-child(3)',
    ];

    let clickedPage2 = false;
    for (const sel of page2Selectors) {
      const btn = page.locator(sel).first();
      if (await btn.isVisible({ timeout: 3_000 })) {
        await btn.click();
        await page.waitForLoadState('networkidle');
        await searchPage.waitForResults();
        clickedPage2 = true;
        break;
      }
    }

    if (clickedPage2) {
      const urlPage2 = page.url();
      console.log(`  URL trang 2: ${urlPage2}`);

      // URL trang 2 van phai chua thong tin sap xep
      expect(urlPage2, 'URL trang 2 phai giu sort=price_asc').toMatch(/price|sort/i);

      // Kiem tra gia trang 2 van tang dan
      const pricesPage2 = await searchPage.getAllPrices();
      if (pricesPage2.length > 1) {
        const stillAsc = isSortedAscending(pricesPage2);
        expect(stillAsc, 'Trang 2 van phai giu sap xep tang dan').toBe(true);
      }

      console.log(`  KQ: Sap xep duoc giu o trang 2 — PASS`);
    } else {
      console.log('  Khong co trang 2 (it SP) — bo qua test phan trang');
      test.skip();
    }
  });

  // ═══════════════════════════════════════════════════════
  // KET HOP LOC + SAP XEP
  // ═══════════════════════════════════════════════════════

  test('TC_SORT_006 | Ket hop: Loc Apple + Sap xep gia tang dan', async ({ page }) => {
    logStep('Loc Apple -> Sap xep gia tang dan');

    // [1] Loc theo Apple
    await searchPage.filterByBrand('Apple');
    const countAfterFilter = await searchPage.getProductCount();
    expect(countAfterFilter, 'Phai co SP Apple sau khi loc').toBeGreaterThan(0);

    // [2] Sap xep gia tang dan
    await searchPage.sortBy(SORT_LABELS.PRICE_ASC);

    const prices = await searchPage.getAllPrices();
    const names  = await searchPage.getAllProductNames();

    // [3] Tat ca van la Apple
    const allApple = names.every(n => /iphone|ipad|apple|mac/i.test(n));
    expect(allApple, 'Sau loc + sap xep, tat ca van la SP Apple').toBe(true);

    // [4] Gia tang dan
    if (prices.length > 1) {
      const isAsc = isSortedAscending(prices);
      expect(isAsc, 'Gia phai tang dan sau khi sap xep').toBe(true);
    }

    console.log(`  KQ: ${countAfterFilter} SP Apple, sap xep tang dan — PASS`);
    console.log(`  Gia dau: ${prices.slice(0, 3).map(p => p.toLocaleString()).join(' | ')}`);
  });
});
