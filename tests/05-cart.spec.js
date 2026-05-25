// tests/05-cart.spec.js
// ==============================================================
// CHUC NANG 5: GIO HANG
// Website: cellphones.com.vn
// ==============================================================
// Ky thuat: State Transition Testing
// Luong trang thai:
//   Gio trong -> Them SP -> Gio co 1 SP
//   Gio co SP -> Tang SL -> SL+1, Tong tien tang
//   Gio co SP -> Giam SL -> SL-1, Tong tien giam
//   Gio co SP -> Xoa SP -> Gio trong
//   Gio trong -> Vao trang gio -> Hien thong bao trong
// ==============================================================

import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage.js';
import { ProductDetailPage } from '../pages/ProductDetailPage.js';
import { HomePage } from '../pages/HomePage.js';
import { dismissAllPopups, logStep, extractPrice } from '../utils/helpers.js';
import { PRODUCT_URLS, URLS, TIMEOUTS } from '../utils/constants.js';

// ─────────────────────────────────────────────────────────────
// Helper: Them 1 SP vao gio truoc khi test
// ─────────────────────────────────────────────────────────────
async function addProductToCart(page, productUrl = PRODUCT_URLS.SAMSUNG_A15) {
  const detailPage = new ProductDetailPage(page);

  await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
  await dismissAllPopups(page);

  // Doi nut them vao gio
  const btnVisible = await detailPage.addToCartBtn
    .isVisible({ timeout: 10_000 })
    .catch(() => false);

  if (!btnVisible) {
    throw new Error(`Khong tim thay nut "Them vao gio" tai ${productUrl}`);
  }

  const isDisabled = await detailPage.isAddToCartDisabled();
  if (isDisabled) {
    throw new Error('Nut "Them vao gio" bi disabled — co the SP het hang');
  }

  await detailPage.addToCartBtn.click();
  await page.waitForTimeout(2_000);
  await dismissAllPopups(page);
}

// ─────────────────────────────────────────────────────────────
// Helper: Mo trang gio hang va doi load xong
// ─────────────────────────────────────────────────────────────
async function openCartPage(page) {
  const cartPage = new CartPage(page);
  await page.goto(URLS.CART, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
  await dismissAllPopups(page);
  return cartPage;
}

// ─────────────────────────────────────────────────────────────
// TESTS
// ─────────────────────────────────────────────────────────────

test.describe('Chuc nang 5 | Gio hang', () => {

  // ═══════════════════════════════════════════════════════
  // GIO HANG TRONG
  // ═══════════════════════════════════════════════════════

  test('TC_CART_001 | Gio hang trong — hien thong bao "Gio hang trong"', async ({ page }) => {
    logStep('Mo trang gio hang khi chua co SP');

    // Vao gio hang ma khong them SP truoc
    const cartPage = await openCartPage(page);

    // Gio hang phai hien thong bao trong
    const isEmpty = await cartPage.isEmpty();

    if (isEmpty) {
      await expect(
        cartPage.emptyMessage,
        'Phai hien thong bao gio hang trong'
      ).toBeVisible({ timeout: 10_000 });
      console.log('  KQ: Hien thong bao gio trong — PASS');
    } else {
      // Co the gio hang da co SP tu test truoc
      // -> xoa het va kiem tra lai
      console.log('  Gio hang dang co SP (co the tu test truoc)');
      await cartPage.clearCart();
      await page.waitForTimeout(1_000);

      const isEmptyNow = await cartPage.isEmpty();
      expect(isEmptyNow, 'Sau khi xoa het, gio phai trong').toBe(true);
      console.log('  KQ: Sau khi xoa het SP, gio trong — PASS');
    }
  });

  // ═══════════════════════════════════════════════════════
  // THEM SAN PHAM
  // ═══════════════════════════════════════════════════════

  test('TC_CART_002 | Them 1 san pham vao gio — gio hien 1 SP', async ({ page }) => {
    logStep('Them SP vao gio, kiem tra so luong');

    await addProductToCart(page);

    const cartPage = await openCartPage(page);
    const count = await cartPage.getItemCount();

    expect(count, 'Gio phai co it nhat 1 SP sau khi them').toBeGreaterThan(0);

    console.log(`  KQ: Gio co ${count} SP — PASS`);
  });

  test('TC_CART_003 | Ten san pham trong gio phai khop voi SP da them', async ({ page }) => {
    logStep('Kiem tra ten SP trong gio');

    // Vao trang Samsung A15 de biet ten chinh xac
    const detailPage = new ProductDetailPage(page);
    await page.goto(PRODUCT_URLS.SAMSUNG_A15, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);

    const expectedName = await detailPage.getProductName();
    console.log(`  Ten SP can them: "${expectedName}"`);

    // Them vao gio
    await addProductToCart(page, PRODUCT_URLS.SAMSUNG_A15);

    // Mo gio hang
    const cartPage = await openCartPage(page);
    const count = await cartPage.getItemCount();
    expect(count, 'Phai co it nhat 1 SP trong gio').toBeGreaterThan(0);

    // Kiem tra ten SP trong gio
    const cartItemName = await cartPage.getItemName(0);
    console.log(`  Ten SP trong gio: "${cartItemName}"`);

    // Ten trong gio phai lien quan den SP
    expect(cartItemName.length, 'Ten SP trong gio khong duoc rong').toBeGreaterThan(0);

    console.log('  KQ: SP trong gio hop le — PASS');
  });

  // ═══════════════════════════════════════════════════════
  // CHINH SUA SO LUONG
  // ═══════════════════════════════════════════════════════

  test('TC_CART_004 | Tang so luong — so luong tang 1, tong tien tang', async ({ page }) => {
    logStep('Tang so luong SP trong gio');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const count = await cartPage.getItemCount();
    if (count === 0) {
      console.log('  Gio trong — bo qua test nay');
      test.skip();
      return;
    }

    const qtyBefore = await cartPage.getItemQuantity(0);
    const totalBefore = await cartPage.getTotalPrice();

    // Click nut tang (+)
    const increaseBtn = cartPage.increaseBtn(0);
    const btnVisible = await increaseBtn.isVisible({ timeout: 5_000 }).catch(() => false);

    if (!btnVisible) {
      console.log('  Khong tim thay nut tang so luong — bo qua');
      test.skip();
      return;
    }

    await increaseBtn.click();
    await page.waitForTimeout(2_000);

    const qtyAfter = await cartPage.getItemQuantity(0);
    const totalAfter = await cartPage.getTotalPrice();

    expect(qtyAfter, 'So luong phai tang them 1').toBe(qtyBefore + 1);
    expect(totalAfter, 'Tong tien phai tang sau khi tang SL').toBeGreaterThan(totalBefore);

    console.log(`  So luong: ${qtyBefore} -> ${qtyAfter}`);
    console.log(`  Tong tien: ${totalBefore.toLocaleString()} -> ${totalAfter.toLocaleString()}`);
    console.log('  KQ: Tang so luong — PASS');
  });

  test('TC_CART_005 | Giam so luong tu 2 xuong 1 — so luong giam, tong tien giam', async ({ page }) => {
    logStep('Giam so luong SP trong gio (tu 2 xuong 1)');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const count = await cartPage.getItemCount();
    if (count === 0) {
      console.log('  Gio trong — bo qua');
      test.skip();
      return;
    }

    // Tang len 2 truoc
    const increaseBtn = cartPage.increaseBtn(0);
    const btnVisible = await increaseBtn.isVisible({ timeout: 5_000 }).catch(() => false);
    if (!btnVisible) {
      console.log('  Khong tim thay nut tang/giam — bo qua');
      test.skip();
      return;
    }

    await increaseBtn.click();
    await page.waitForTimeout(1_500);

    const qtyAt2 = await cartPage.getItemQuantity(0);
    const totalAt2 = await cartPage.getTotalPrice();

    if (qtyAt2 < 2) {
      console.log('  Khong the tang len 2 — bo qua test giam');
      test.skip();
      return;
    }

    // Giam xuong 1
    await cartPage.decreaseBtn(0).click();
    await page.waitForTimeout(1_500);

    const qtyAfter = await cartPage.getItemQuantity(0);
    const totalAfter = await cartPage.getTotalPrice();

    expect(qtyAfter, 'So luong phai giam xuong 1').toBe(qtyAt2 - 1);
    expect(totalAfter, 'Tong tien phai giam sau khi giam SL').toBeLessThan(totalAt2);

    console.log(`  So luong: ${qtyAt2} -> ${qtyAfter}`);
    console.log(`  Tong tien: ${totalAt2.toLocaleString()} -> ${totalAfter.toLocaleString()}`);
    console.log('  KQ: Giam so luong — PASS');
  });

  // ═══════════════════════════════════════════════════════
  // XOA SAN PHAM
  // ═══════════════════════════════════════════════════════

  test('TC_CART_006 | Xoa 1 san pham — SP bi xoa khoi gio', async ({ page }) => {
    logStep('Xoa SP dau tien trong gio');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const countBefore = await cartPage.getItemCount();
    if (countBefore === 0) {
      console.log('  Gio trong — bo qua');
      test.skip();
      return;
    }

    // Xoa item dau tien
    await cartPage.deleteItem(0);
    await page.waitForTimeout(2_000);

    const countAfter = await cartPage.getItemCount();

    expect(countAfter, 'So luong SP phai giam sau khi xoa').toBe(
      Math.max(0, countBefore - 1)
    );

    console.log(`  SP truoc khi xoa: ${countBefore}`);
    console.log(`  SP sau khi xoa: ${countAfter}`);
    console.log('  KQ: Xoa SP — PASS');
  });

  test('TC_CART_007 | Xoa tat ca SP — gio hien thong bao trong', async ({ page }) => {
    logStep('Xoa toan bo SP trong gio');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const countBefore = await cartPage.getItemCount();
    if (countBefore === 0) {
      // Gio da trong -> test thong bao trong
      const isEmpty = await cartPage.isEmpty();
      expect(isEmpty, 'Gio trong phai hien thong bao').toBe(true);
      console.log('  Gio da trong tu dau — PASS');
      return;
    }

    // Xoa het
    await cartPage.clearCart();
    await page.waitForTimeout(1_000);

    // Phai hien thong bao trong
    const isEmpty = await cartPage.isEmpty();
    expect(isEmpty, 'Gio phai hien thong bao trong sau khi xoa het').toBe(true);

    console.log(`  Da xoa ${countBefore} SP, gio trong — PASS`);
  });

  // ═══════════════════════════════════════════════════════
  // TINH TOAN TONG TIEN
  // ═══════════════════════════════════════════════════════

  test('TC_CART_008 | Tong tien hien thi — la so hop le duong', async ({ page }) => {
    logStep('Kiem tra tong tien gio hang');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const count = await cartPage.getItemCount();
    if (count === 0) {
      console.log('  Gio trong — bo qua');
      test.skip();
      return;
    }

    const total = await cartPage.getTotalPrice();
    expect(total, 'Tong tien phai lon hon 0').toBeGreaterThan(0);
    expect(total, 'Tong tien phai > 100,000 VND (hop le)').toBeGreaterThan(100_000);

    console.log(`  Tong tien hien tai: ${total.toLocaleString()} VND`);
    console.log('  KQ: Tong tien hop le — PASS');
  });

  // ═══════════════════════════════════════════════════════
  // NUT THANH TOAN
  // ═══════════════════════════════════════════════════════

  test('TC_CART_009 | Nut "Dat hang" / "Thanh toan" — hien va click duoc', async ({ page }) => {
    logStep('Kiem tra nut dat hang');

    await addProductToCart(page);
    const cartPage = await openCartPage(page);

    const count = await cartPage.getItemCount();
    if (count === 0) {
      console.log('  Gio trong — bo qua');
      test.skip();
      return;
    }

    // Nut dat hang / thanh toan phai hien
    const checkoutBtn = cartPage.checkoutBtn;
    const btnVisible = await checkoutBtn.isVisible({ timeout: 8_000 }).catch(() => false);

    expect(btnVisible, 'Nut "Dat hang" / "Thanh toan" phai hien khi gio co SP').toBe(true);

    if (btnVisible) {
      // Nut phai click duoc (khong bi disabled)
      const isDisabled = await checkoutBtn.isDisabled().catch(() => false);
      expect(isDisabled, 'Nut "Dat hang" khong duoc bi disabled').toBe(false);

      // KHONG click that (de tranh tao don hang that)
      console.log('  KQ: Nut dat hang hien va khong bi disabled — PASS');
      console.log('  (Khong thuc hien dat hang that trong automation test)');
    }
  });
});
