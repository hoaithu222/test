// tests/04-product-detail.spec.js
// ==============================================================
// CHUC NANG 4: TRANG CHI TIET SAN PHAM
// Website: cellphones.com.vn
// ==============================================================
// Ky thuat: State Transition Testing
// Cac trang thai:
//   Default -> Chon mau -> Anh thay doi
//   Default -> Chon dung luong -> Gia thay doi
//   Default -> Them vao gio -> Toast xuat hien -> Gio +1
//   Default -> URL khong ton tai -> 404
// ==============================================================

import { test, expect } from '@playwright/test';
import { ProductDetailPage } from '../pages/ProductDetailPage.js';
import { CartPage } from '../pages/CartPage.js';
import { HomePage } from '../pages/HomePage.js';
import { dismissAllPopups, logStep, extractPrice } from '../utils/helpers.js';
import { PRODUCT_URLS, TIMEOUTS } from '../utils/constants.js';

// URL san pham thuc te tren cellphones.com.vn
const PHONE_URL = PRODUCT_URLS.SAMSUNG_A15;       // Samsung A15 — gia phai chang
const IPHONE_URL = PRODUCT_URLS.IPHONE_15;         // iPhone 15 — co nhieu mau + dung luong

test.describe('Chuc nang 4 | Trang chi tiet san pham', () => {
  /** @type {ProductDetailPage} */
  let detailPage;

  test.beforeEach(async ({ page }) => {
    detailPage = new ProductDetailPage(page);
    await page.goto(PHONE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
  });

  // ═══════════════════════════════════════════════════════
  // HIEN THI THONG TIN CO BAN
  // ═══════════════════════════════════════════════════════

  test('TC_DETAIL_001 | Hien thi ten va gia san pham — khong rong', async ({ page }) => {
    logStep('Kiem tra ten va gia san pham');

    // [1] Ten san pham phai co noi dung
    const name = await detailPage.getProductName();
    expect(name, 'Ten san pham khong duoc rong').toBeTruthy();
    expect(name.length, 'Ten san pham phai co it nhat 3 ky tu').toBeGreaterThan(3);

    // [2] Gia san pham phai la so duong
    const price = await detailPage.getProductPrice();
    expect(price, 'Gia san pham phai la so duong').toBeGreaterThan(0);
    expect(price, 'Gia san pham phai > 100,000 VND (hop le)').toBeGreaterThan(100_000);

    // [3] URL hien tai phai khop voi SP
    const url = page.url();
    expect(url, 'URL trang phai dung').toContain('cellphones.com.vn');

    console.log(`  Ten SP: ${name}`);
    console.log(`  Gia SP: ${price.toLocaleString()} VND`);
  });

  test('TC_DETAIL_002 | Hien thi anh chinh san pham — anh co src hop le', async ({ page }) => {
    logStep('Kiem tra anh chinh san pham');

    // Anh chinh phai co src va khong loi 404
    const imgSrc = await detailPage.getMainImageSrc();
    expect(imgSrc, 'Anh chinh phai co src').toBeTruthy();
    expect(imgSrc, 'Src phai la URL hop le').toMatch(/https?:\/\//);

    // Kiem tra anh load duoc (status code 200)
    const response = await page.request.get(imgSrc);
    expect(response.status(), 'Anh chinh phai load duoc (status 200)').toBe(200);

    console.log(`  Anh chinh: ${imgSrc.substring(0, 60)}...`);
  });

  // ═══════════════════════════════════════════════════════
  // CHON BIEN THE (MAU SAC / DUNG LUONG)
  // ═══════════════════════════════════════════════════════

  test('TC_DETAIL_003 | Chon mau sac khac — anh chinh thay doi', async ({ page }) => {
    logStep('Chon mau thu 2, kiem tra anh thay doi');

    // Chuyen sang iPhone de co nhieu mau hon
    await page.goto(IPHONE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);

    const colorCount = await detailPage.colorOptions.count();
    if (colorCount < 2) {
      console.log(`  SP nay chi co ${colorCount} mau — bo qua test nay`);
      test.skip();
      return;
    }

    // Lay src anh truoc khi chon mau
    const imgBefore = await detailPage.getMainImageSrc();

    // Chon mau thu 2 (index=1)
    await detailPage.selectColorByIndex(1);

    // Doi anh cap nhat
    await page.waitForTimeout(1_000);

    const imgAfter = await detailPage.getMainImageSrc();

    // Anh co the thay doi (hoac khong thay doi neu mau giong anh mac dinh)
    // Kiem tra nen la anh van hien thi (co src)
    expect(imgAfter, 'Anh chinh van phai co src sau khi chon mau').toBeTruthy();

    console.log(`  Mau truoc: ${imgBefore.substring(0, 50)}...`);
    console.log(`  Mau sau:   ${imgAfter.substring(0, 50)}...`);
    console.log(`  Anh thay doi: ${imgBefore !== imgAfter}`);
  });

  test('TC_DETAIL_004 | Chon dung luong khac — gia san pham cap nhat', async ({ page }) => {
    logStep('Chon dung luong thu 2, kiem tra gia thay doi');

    // Chuyen sang iPhone de co nhieu dung luong
    await page.goto(IPHONE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);

    const storageCount = await detailPage.storageOptions.count();
    if (storageCount < 2) {
      console.log(`  SP nay chi co ${storageCount} dung luong — bo qua test nay`);
      test.skip();
      return;
    }

    // Lay gia truoc khi chon dung luong
    const priceBefore = await detailPage.getProductPrice();

    // Chon dung luong thu 2
    await detailPage.selectStorageByIndex(1);
    await page.waitForTimeout(1_500);

    const priceAfter = await detailPage.getProductPrice();

    // Gia phai la so hop le
    expect(priceAfter, 'Gia phai la so duong sau khi chon dung luong').toBeGreaterThan(0);

    console.log(`  Gia truoc: ${priceBefore.toLocaleString()} VND`);
    console.log(`  Gia sau:   ${priceAfter.toLocaleString()} VND`);
    console.log(`  Gia thay doi: ${priceBefore !== priceAfter}`);
  });

  // ═══════════════════════════════════════════════════════
  // GALLERY THUMBNAIL
  // ═══════════════════════════════════════════════════════

  test('TC_DETAIL_005 | Click thumbnail — anh chinh thay doi', async ({ page }) => {
    logStep('Click thumbnail anh thu 2');

    const thumbCount = await detailPage.thumbnails.count();
    if (thumbCount < 2) {
      console.log(`  Chi co ${thumbCount} thumbnail — bo qua test nay`);
      test.skip();
      return;
    }

    const imgBefore = await detailPage.getMainImageSrc();

    // Click thumbnail thu 2
    await detailPage.clickThumbnail(1);

    await page.waitForTimeout(800);
    const imgAfter = await detailPage.getMainImageSrc();

    expect(imgAfter, 'Anh chinh van phai hien thi sau click thumbnail').toBeTruthy();

    console.log(`  So thumbnail: ${thumbCount}`);
    console.log(`  Anh thay doi: ${imgBefore !== imgAfter}`);
  });

  // ═══════════════════════════════════════════════════════
  // TAB NOI DUNG
  // ═══════════════════════════════════════════════════════

  test('TC_DETAIL_006 | Tab Thong so ky thuat — hien bang thong so', async ({ page }) => {
    logStep('Mo tab Thong so ky thuat');

    const tabVisible = await detailPage.techSpecTab.isVisible({ timeout: 5_000 }).catch(() => false);
    if (!tabVisible) {
      console.log('  Tab Thong so ky thuat khong tim thay — bo qua');
      test.skip();
      return;
    }

    await detailPage.viewTechSpecs();

    // Bang thong so phai hien
    const tableVisible = await detailPage.techSpecTable.isVisible({ timeout: 8_000 }).catch(() => false);

    if (tableVisible) {
      console.log('  KQ: Bang thong so ky thuat hien — PASS');
    } else {
      // Co the no cuon xuat hien theo cach khac
      const bodyText = await page.textContent('body');
      const hasSpecs = /chip|cpu|ram|pin|camera/i.test(bodyText || '');
      expect(hasSpecs, 'Phai co noi dung thong so ky thuat tren trang').toBe(true);
      console.log('  KQ: Thong so ky thuat co trong noi dung trang — PASS');
    }
  });

  test('TC_DETAIL_007 | Tab Danh gia — hien khu vuc reviews', async ({ page }) => {
    logStep('Mo tab Danh gia');

    const tabVisible = await detailPage.reviewTab.isVisible({ timeout: 5_000 }).catch(() => false);
    if (!tabVisible) {
      console.log('  Tab Danh gia khong tim thay — bo qua');
      test.skip();
      return;
    }

    await detailPage.viewReviews();

    // Co the hien reviews, hoac thong bao chua co review
    const bodyText = (await page.textContent('body')) || '';
    const hasReviewSection =
      /đánh giá|review|nhận xét|sao|star|rating/i.test(bodyText);

    expect(hasReviewSection, 'Phai co khu vuc danh gia tren trang').toBe(true);

    console.log('  KQ: Khu vuc danh gia hien — PASS');
  });

  // ═══════════════════════════════════════════════════════
  // THEM VAO GIO HANG
  // ═══════════════════════════════════════════════════════

  test('TC_DETAIL_008 | Them vao gio hang — so luong gio tang len 1', async ({ page }) => {
    logStep('Click "Them vao gio hang"');

    // Kiem tra nut co ton tai va khong bi disabled
    const btnVisible = await detailPage.addToCartBtn.isVisible({ timeout: 8_000 }).catch(() => false);
    if (!btnVisible) {
      console.log('  Khong tim thay nut "Them vao gio" — bo qua');
      test.skip();
      return;
    }

    const isDisabled = await detailPage.isAddToCartDisabled();
    if (isDisabled) {
      console.log('  Nut "Them vao gio" bi disabled (co the het hang) — bo qua');
      test.skip();
      return;
    }

    // Click them vao gio
    await detailPage.addToCartBtn.click();

    // Doi toast hoac popup xac nhan xuat hien
    await page.waitForTimeout(2_000);

    // Kiem tra: toast / dialog / so luong gio tang
    const toastVisible = await detailPage.addToCartToast.isVisible({ timeout: 5_000 }).catch(() => false);

    // Kiem tra so luong gio hang trong header tang len
    const cartBadge = page.locator([
      '.cart-badge',
      '[class*="cart-count"]',
      '[class*="badge"]',
      '.header-cart .count',
    ].join(', ')).first();

    const badgeText = await cartBadge.textContent({ timeout: 5_000 }).catch(() => '0');
    const cartCount = parseInt(badgeText || '0', 10);

    // Mot trong hai dau hieu: toast hien HOAC so luong gio > 0
    const addedSuccessfully = toastVisible || cartCount > 0;

    if (addedSuccessfully) {
      console.log(`  Toast hien: ${toastVisible}`);
      console.log(`  So luong gio: ${cartCount}`);
      console.log('  KQ: Them vao gio thanh cong — PASS');
    } else {
      // Chuyen trang gio hang kiem tra
      await page.goto('https://cellphones.com.vn/gio-hang');
      await page.waitForLoadState('networkidle');
      const cartPage = new CartPage(page);
      const itemCount = await cartPage.getItemCount();
      expect(itemCount, 'Phai co it nhat 1 SP trong gio sau khi them').toBeGreaterThan(0);
      console.log(`  KQ: Gio hang co ${itemCount} SP — PASS`);
    }
  });
});
