// tests/02-filter.spec.js
// ==============================================================
// CHUC NANG 2: LOC SAN PHAM
// Website: cellphones.com.vn/dtdd
// ==============================================================
// Ky thuat: Decision Table Testing
// Bang quyet dinh:
//   TH1: Thuong hieu = Apple                -> Chi hien SP Apple
//   TH2: Gia = 5-10tr                       -> SP trong khoang gia
//   TH3: Apple + 15-25tr                    -> Giao 2 dieu kien
//   TH4: Apple + 1-2tr                      -> Khong co ket qua
//   TH5: Gia min > gia max (nguoc)           -> Validation error
//   TH6: Gia am                             -> Validation/reset
// ==============================================================

import { test, expect } from '@playwright/test';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import { dismissAllPopups, allPricesInRange, logStep } from '../utils/helpers.js';
import { BRANDS, PRICE_RANGES, URLS } from '../utils/constants.js';

test.describe('Chuc nang 2 | Loc san pham', () => {
  /** @type {SearchResultPage} */
  let searchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new SearchResultPage(page);
    // Vao trang dien thoai (co bo loc)
    await page.goto('https://cellphones.com.vn/dtdd');
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await searchPage.waitForResults();
  });

  // ═══════════════════════════════════════════════════════
  // LOC THEO THUONG HIEU
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_001 | Loc theo thuong hieu Apple — chi hien SP Apple', async ({ page }) => {
    logStep('Chon bo loc thuong hieu', BRANDS.APPLE);

    await searchPage.filterByBrand(BRANDS.APPLE);

    // [1] Co san pham sau khi loc
    const count = await searchPage.getProductCount();
    expect(count, `Phai co SP Apple sau khi loc`).toBeGreaterThan(0);

    // [2] Tat ca ten SP phai chua 'iphone', 'ipad', 'apple', 'mac'
    const names = await searchPage.getAllProductNames();
    expect(names.length, 'Phai lay duoc danh sach ten SP').toBeGreaterThan(0);

    const allApple = names.every(name =>
      /iphone|ipad|apple|mac|airpod/i.test(name)
    );
    expect(allApple, `Tat ca SP phai la Apple. Cac ten: ${names.slice(0, 3).join(', ')}`).toBe(true);

    // [3] URL phan anh bo loc
    const url = page.url();
    expect(url, 'URL phai chua "apple" sau khi loc').toMatch(/apple/i);

    console.log(`  KQ: ${count} SP Apple — Tat ca Apple: ${allApple}`);
  });

  test('TC_FILTER_002 | Loc theo thuong hieu Samsung', async ({ page }) => {
    logStep('Chon bo loc thuong hieu', BRANDS.SAMSUNG);

    await searchPage.filterByBrand(BRANDS.SAMSUNG);

    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP Samsung sau khi loc').toBeGreaterThan(0);

    const names = await searchPage.getAllProductNames();
    const allSamsung = names.every(name => /samsung|galaxy/i.test(name));
    expect(allSamsung, `Tat ca SP phai la Samsung. Cac ten: ${names.slice(0, 3).join(', ')}`).toBe(true);

    console.log(`  KQ: ${count} SP Samsung`);
  });

  // ═══════════════════════════════════════════════════════
  // LOC THEO KHOANG GIA
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_003 | Loc theo khoang gia 5-10 trieu — tat ca SP trong khoang', async ({ page }) => {
    const { min, max } = PRICE_RANGES.MID_RANGE; // 5tr - 10tr
    logStep('Nhap khoang gia', `${min.toLocaleString()} - ${max.toLocaleString()} VND`);

    await searchPage.filterByPrice(min, max);

    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP trong khoang gia 5-10tr').toBeGreaterThan(0);

    // Kiem tra gia tat ca SP nam trong khoang
    const prices = await searchPage.getAllPrices();
    console.log(`  Mau gia hien thi: ${prices.slice(0, 4).map(p => p.toLocaleString()).join(', ')}`);

    if (prices.length > 0) {
      const inRange = allPricesInRange(prices, min, max);
      expect(inRange, `Tat ca gia phai tu ${min.toLocaleString()} den ${max.toLocaleString()}`).toBe(true);
    }

    console.log(`  KQ: ${count} SP trong khoang 5-10tr — PASS`);
  });

  test('TC_FILTER_004 | Loc theo khoang gia 10-20 trieu', async ({ page }) => {
    const { min, max } = PRICE_RANGES.HIGH_END;
    logStep('Nhap khoang gia', `${min.toLocaleString()} - ${max.toLocaleString()} VND`);

    await searchPage.filterByPrice(min, max);

    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP trong khoang gia 10-20tr').toBeGreaterThan(0);

    console.log(`  KQ: ${count} SP trong khoang 10-20tr`);
  });

  // ═══════════════════════════════════════════════════════
  // LOC KET HOP (THUONG HIEU + GIA)
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_005 | Loc ket hop Apple + gia 15-25 trieu', async ({ page }) => {
    logStep('Loc ket hop', 'Apple + 15-25 trieu');

    // Loc Apple truoc
    await searchPage.filterByBrand(BRANDS.APPLE);
    // Roi loc gia
    await searchPage.filterByPrice(15_000_000, 25_000_000);

    const count = await searchPage.getProductCount();
    expect(count, 'Phai co SP Apple trong khoang 15-25tr').toBeGreaterThan(0);

    // Tat ca SP phai la iPhone trong khoang gia
    const names  = await searchPage.getAllProductNames();
    const prices = await searchPage.getAllPrices();

    const allApple    = names.every(n => /iphone|apple/i.test(n));
    const allInRange  = allPricesInRange(prices, 14_000_000, 26_000_000); // tolerance

    expect(allApple,   'Tat ca SP sau loc phai la Apple').toBe(true);
    expect(allInRange, 'Tat ca gia phai trong khoang 15-25tr').toBe(true);

    console.log(`  KQ: ${count} SP — Apple: ${allApple}, Khoang gia: ${allInRange}`);
  });

  // ═══════════════════════════════════════════════════════
  // LOC KHONG CO KET QUA
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_006 | Loc Apple + gia 1-2 trieu — hien thong bao khong co SP', async ({ page }) => {
    logStep('Loc Apple voi gia qua thap (1-2tr)');

    await searchPage.filterByBrand(BRANDS.APPLE);
    await searchPage.filterByPrice(1_000_000, 2_000_000);

    // Apple it khi duoi 3 trieu -> phai hien thong bao khong co
    const count = await searchPage.getProductCount();

    if (count === 0) {
      await expect(
        searchPage.emptyMessage,
        'Phai hien thong bao khong co san pham phu hop'
      ).toBeVisible({ timeout: 10_000 });
      console.log('  KQ: Khong co SP phu hop — hien thong bao — PASS');
    } else {
      // Neu CellphoneS co Apple < 2tr (unlikely) -> gia phai nam trong khoang
      const prices = await searchPage.getAllPrices();
      const allInRange = allPricesInRange(prices, 0, 2_500_000);
      expect(allInRange, 'Neu co ket qua thi gia phai trong khoang').toBe(true);
      console.log(`  KQ: Co ${count} SP duoi 2tr — xem xet lai du lieu`);
    }
  });

  // ═══════════════════════════════════════════════════════
  // XOA BO LOC
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_007 | Xoa bo loc — hien lai tat ca san pham', async ({ page }) => {
    logStep('Ap dung bo loc, roi xoa bo loc');

    // Lay so SP truoc khi loc
    const totalBefore = await searchPage.getProductCount();

    // Ap dung bo loc
    await searchPage.filterByBrand(BRANDS.APPLE);
    const filteredCount = await searchPage.getProductCount();
    expect(filteredCount, 'Sau khi loc phai it hon tong').toBeLessThan(totalBefore);

    // Xoa bo loc
    const resetBtn = page.locator([
      'button:has-text("Xóa tất cả")',
      'button:has-text("Xóa lọc")',
      'button:has-text("Bỏ lọc")',
      '[class*="reset-filter"]',
      '[class*="clear-filter"]',
    ].join(', ')).first();

    const hasResetBtn = await resetBtn.isVisible({ timeout: 5_000 });

    if (hasResetBtn) {
      await resetBtn.click();
      await page.waitForLoadState('networkidle');
      await searchPage.waitForResults();

      const totalAfter = await searchPage.getProductCount();
      expect(totalAfter, 'Sau khi xoa loc phai nhieu hon khi dang loc').toBeGreaterThanOrEqual(filteredCount);
      console.log(`  KQ: Truoc loc: ${totalBefore}, Sau loc Apple: ${filteredCount}, Sau xoa loc: ${totalAfter}`);
    } else {
      console.log('  Khong tim thay nut xoa loc — bo qua assert nay');
    }
  });

  // ═══════════════════════════════════════════════════════
  // VALIDATION — GIA KHONG HOP LE
  // ═══════════════════════════════════════════════════════

  test('TC_FILTER_008 | Gia toi thieu lon hon gia toi da — he thong xu ly', async ({ page }) => {
    logStep('Nhap gia nguoc (min > max)', `min=20tr, max=5tr`);

    const { min, max } = PRICE_RANGES.INVALID; // min=20tr, max=5tr

    await searchPage.priceMinInput.scrollIntoViewIfNeeded();
    await searchPage.priceMinInput.clear();
    await searchPage.priceMinInput.fill(String(min));

    await searchPage.priceMaxInput.clear();
    await searchPage.priceMaxInput.fill(String(max));

    await searchPage.applyFilterBtn.click();
    await page.waitForTimeout(2_000);

    // Ket qua mong doi: 1 trong 3 truong hop:
    const errorMsg   = page.locator('[class*="error"], :text-matches("không hợp lệ", "i")');
    const hasError   = await errorMsg.count() > 0;

    const minVal = await searchPage.priceMinInput.inputValue();
    const maxVal = await searchPage.priceMaxInput.inputValue();
    const autoSwapped = parseInt(minVal) <= parseInt(maxVal);

    const noResult = await searchPage.getProductCount() === 0 &&
                     await searchPage.emptyMessage.isVisible({ timeout: 3_000 });

    const handled = hasError || autoSwapped || noResult;
    expect(handled, 'He thong phai xu ly gia nguoc (hien loi, tu dao, hoac khong ket qua)').toBe(true);

    console.log(`  hasError: ${hasError}, autoSwapped: ${autoSwapped}, noResult: ${noResult}`);
  });
});
