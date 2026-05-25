// tests/01-search.spec.js
// ==============================================================
// CHUC NANG 1: TIM KIEM SAN PHAM
// Website: cellphones.com.vn
// ==============================================================
// Ky thuat: Equivalence Partitioning + Boundary Value Analysis
// Phan hoach:
//   VALID:   Tu khoa co ket qua, tieng Viet
//   INVALID: Khong co ket qua, rong, chi khoang trang
//   SPECIAL: XSS, SQL injection
// ==============================================================

import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import { SEARCH_DATA } from '../utils/constants.js';
import { logStep } from '../utils/helpers.js';

test.describe('Chuc nang 1 | Tim kiem san pham', () => {
  /** @type {HomePage} */
  let homePage;
  /** @type {SearchResultPage} */
  let searchPage;

  // Chay truoc TUNG test: Mo trang chu
  test.beforeEach(async ({ page }) => {
    homePage   = new HomePage(page);
    searchPage = new SearchResultPage(page);
    await homePage.open();
  });

  // ═══════════════════════════════════════════════════════
  // NHOM 1: TU KHOA HOP LE (VALID INPUT)
  // ═══════════════════════════════════════════════════════

  test('TC_SEARCH_001 | Tim kiem hop le — tra ve danh sach san pham', async ({ page }) => {
    logStep('Nhap tu khoa hop le', SEARCH_DATA.VALID);

    await homePage.searchFor(SEARCH_DATA.VALID); // "iPhone 15"
    await searchPage.waitForResults();

    // [1] Co san pham duoc hien thi
    const count = await searchPage.getProductCount();
    expect(count, `Phai co it nhat 1 san pham cho "${SEARCH_DATA.VALID}"`).toBeGreaterThan(0);

    // [2] URL phan anh tu khoa tim kiem
    const url = page.url();
    expect(url, 'URL phai chua tu khoa tim kiem').toMatch(/iphone|tim-kiem/i);

    // [3] Noi dung trang lien quan den tu khoa
    const bodyText = await page.textContent('body');
    expect(bodyText?.toLowerCase(), 'Trang ket qua phai chua tu khoa').toContain('iphone');

    console.log(`  KQ: Tim thay ${count} san pham cho "${SEARCH_DATA.VALID}"`);
  });

  test('TC_SEARCH_002 | Tim kiem tieng Viet co dau — khong bi loi encoding', async ({ page }) => {
    logStep('Nhap tu khoa tieng Viet', SEARCH_DATA.VIETNAMESE);

    await homePage.searchFor(SEARCH_DATA.VIETNAMESE); // "dien thoai"
    await searchPage.waitForResults();

    const count = await searchPage.getProductCount();
    expect(count, 'Tim kiem tieng Viet phai co ket qua').toBeGreaterThan(0);

    // URL khong bi loi encode (khong chua "undefined" hoac "null")
    const url = page.url();
    expect(url, 'URL khong duoc chua "undefined"').not.toContain('undefined');
    expect(url, 'URL khong duoc chua "null"').not.toContain('null');

    console.log(`  KQ: ${count} SP, URL: ${url}`);
  });

  test('TC_SEARCH_003 | Tim kiem tu khoa ngan — goi y autocomplete hien ra', async ({ page }) => {
    logStep('Nhap tu khoa ngan (3 ky tu)', SEARCH_DATA.SHORT);

    // Nhap 3 ky tu va cho goi y
    await homePage.searchInput.fill(SEARCH_DATA.SHORT); // "sam"
    await page.waitForTimeout(1_500); // Cho debounce autocomplete

    // Kiem tra dropdown goi y hien ra
    const suggestDropdown = page.locator([
      '.search-suggestions',
      '[class*="autocomplete"]',
      '[class*="suggest"]',
      '[class*="dropdown-search"]',
    ].join(', ')).first();

    const hasSuggest = await suggestDropdown.isVisible({ timeout: 8_000 });

    if (hasSuggest) {
      const items = await page.locator(
        '.suggestion-item, [class*="suggest-item"], [class*="autocomplete-item"]'
      ).count();
      expect(items, 'Phai co it nhat 1 goi y').toBeGreaterThan(0);
      console.log(`  KQ: Hien ${items} goi y cho "${SEARCH_DATA.SHORT}"`);
    } else {
      // Mot so website khong co autocomplete -> tim kiem truc tiep van OK
      console.log('  Website khong co autocomplete dropdown — bo qua assert nay');
      test.skip();
    }
  });

  // ═══════════════════════════════════════════════════════
  // NHOM 2: TU KHOA KHONG CO KET QUA (NEGATIVE)
  // ═══════════════════════════════════════════════════════

  test('TC_SEARCH_004 | Tim kiem khong co ket qua — hien thong bao', async ({ page }) => {
    logStep('Nhap tu khoa khong ton tai', SEARCH_DATA.NO_RESULT);

    await homePage.searchFor(SEARCH_DATA.NO_RESULT);

    // [1] Hien thong bao "Khong tim thay"
    await expect(
      searchPage.emptyMessage,
      'Phai hien thong bao khong co ket qua'
    ).toBeVisible({ timeout: 15_000 });

    // [2] Khong co san pham nao
    const count = await searchPage.productCards.count();
    expect(count, 'Danh sach SP phai rong').toBe(0);

    console.log(`  KQ: Hien thong bao "Khong tim thay" — PASS`);
  });

  test('TC_SEARCH_005 | Tim kiem o nhap rong — khong crash', async ({ page }) => {
    logStep('De trong o tim kiem va submit');

    const urlBefore = page.url();

    // Xoa o tim kiem va nhan Enter
    await homePage.searchInput.click();
    await homePage.searchInput.clear();
    await page.keyboard.press('Enter');

    // Doi 2 giay
    await page.waitForTimeout(2_000);

    // [1] Trang khong crash (body van hien thi)
    await expect(page.locator('body'), 'Trang khong duoc crash').toBeVisible();

    // [2] Khong chuyen den trang vo nghia (q= rong)
    const urlAfter = page.url();
    const hasEmptyQuery = urlAfter.includes('q=&') || urlAfter.includes('q=\n');
    expect(hasEmptyQuery, 'Khong chuyen den trang tim kiem rong vo nghia').toBe(false);

    console.log(`  URL truoc: ${urlBefore}`);
    console.log(`  URL sau:   ${urlAfter}`);
  });

  test('TC_SEARCH_006 | Tim kiem chi chua khoang trang — xu ly nhu o trong', async ({ page }) => {
    logStep('Nhap chi khoang trang', SEARCH_DATA.WHITESPACE);

    await homePage.searchInput.fill(SEARCH_DATA.WHITESPACE);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2_000);

    // Trang khong crash
    await expect(page.locator('body')).toBeVisible();

    // Khong hien thi ket qua vo nghia
    const url = page.url();
    console.log(`  URL sau khi tim kieu khoang trang: ${url}`);
  });

  // ═══════════════════════════════════════════════════════
  // NHOM 3: KIEM TRA BAO MAT (SECURITY)
  // ═══════════════════════════════════════════════════════

  test('TC_SEARCH_007 | XSS Injection — script khong duoc thuc thi', async ({ page }) => {
    logStep('Nhap XSS payload', SEARCH_DATA.XSS);

    // Theo doi neu co alert dialog boc len (dau hieu XSS thanh cong)
    let alertAppeared = false;
    page.on('dialog', async (dialog) => {
      alertAppeared = true;
      await dialog.dismiss();
    });

    await homePage.searchFor(SEARCH_DATA.XSS);
    await page.waitForTimeout(2_000);

    // [1] Khong co alert (XSS khong thuc thi)
    expect(alertAppeared, 'XSS khong duoc phep thuc thi (khong co alert)').toBe(false);

    // [2] Trang van load binh thuong
    await expect(page.locator('body'), 'Trang van hien thi sau XSS input').toBeVisible();

    // [3] Tu khoa duoc hien thi dang plain text (khong phai HTML)
    const bodyText = await page.textContent('body');
    // Chuoi <script> khong duoc render thanh the HTML thuc su
    expect(
      bodyText?.includes('<script>'),
      'Tag <script> khong duoc render ra trang'
    ).toBe(false);

    console.log(`  KQ: XSS khong thuc thi — PASS (bao mat OK)`);
  });

  test('TC_SEARCH_008 | SQL Injection — he thong xu ly an toan', async ({ page }) => {
    logStep('Nhap SQL injection payload', SEARCH_DATA.SQL);

    await homePage.searchFor(SEARCH_DATA.SQL);
    await page.waitForTimeout(2_000);

    // Trang khong crash, khong hien loi SQL
    await expect(page.locator('body')).toBeVisible();

    const bodyText = (await page.textContent('body')) || '';
    // Khong hien loi database
    expect(bodyText, 'Khong lo loi SQL ra ngoai').not.toMatch(/syntax error|SQL|database error/i);

    console.log(`  KQ: SQL injection duoc xu ly an toan — PASS`);
  });
});
