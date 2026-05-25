// utils/helpers.js
// ==============================================================
// HAM TIEN ICH XU LY THACH THUC THUC TE KHI TEST CELLPHONES
// ==============================================================
// Giai quyet 3 van de chinh:
//   1. Pop-up quang cao chay (banner KM, chat, cookie)
//   2. Lazy loading / async content chua hien
//   3. Dynamic element (gia, ten, class thay doi)
// ==============================================================

import { TIMEOUTS } from './constants.js';

// ─────────────────────────────────────────────────────────────
// 1. XU LY POP-UP QUANG CAO
// ─────────────────────────────────────────────────────────────

/**
 * Dong TẤT CA cac pop-up / modal / overlay hien tai.
 * Goi ham nay SAU moi page.goto() de dam bao UI sach.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function dismissAllPopups(page) {
  // Danh sach cac selector nut dong pop-up tren CellphoneS
  const closeSelectors = [
    // Pop-up khuyen mai / banner
    '.cancel-btn',
    '.popup-v2__close',
    '.modal__close',
    '.popup-close',
    '[class*="popup"] [class*="close"]',
    '[class*="modal"] [class*="close"]',
    // Nut "X" pho bien
    'button[aria-label="Close"]',
    'button[aria-label="Đóng"]',
    'button[title="Close"]',
    'button[title="Đóng"]',
    // Cookie / GDPR consent
    'button:has-text("Đồng ý")',
    'button:has-text("Chấp nhận tất cả")',
    'button:has-text("OK")',
    // Widget chat (Zalo, chat box)
    '.chat-widget__close',
    '.livechat-close',
    // Thong bao notification
    '.notification-close',
    '[class*="alert"] [class*="close"]',
    // Nap chong toan man hinh (overlay)
    '.overlay-close',
  ];

  for (const selector of closeSelectors) {
    try {
      const el = page.locator(selector).first();
      // Kiem tra co hien thi trong 2 giay khong
      const isVisible = await el.isVisible({ timeout: 2_000 });
      if (isVisible) {
        await el.click({ timeout: 3_000, force: true });
        // Cho animation dong
        await page.waitForTimeout(400);
      }
    } catch {
      // Khong tim thay pop-up nay -> bo qua, tiep tuc
    }
  }

  // Xu ly truong hop overlay/backdrop che trang
  try {
    const backdrop = page.locator('.overlay, .backdrop, [class*="overlay"]').first();
    if (await backdrop.isVisible({ timeout: 1_000 })) {
      // Nhan Escape de dong modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
  } catch { /* ok */ }
}

/**
 * Doi cho pop-up / toast hien roi tu dong bien mat.
 * Dung sau action (them gio hang, ...) de cho thong bao bien mat.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} [timeout=5000]
 */
export async function waitForToastDisappear(page, timeout = 5_000) {
  const toastSelectors = [
    '.toast',
    '[class*="toast"]',
    '.notification',
    '[class*="snackbar"]',
    '.alert-success',
  ];

  for (const selector of toastSelectors) {
    try {
      const el = page.locator(selector);
      if (await el.isVisible({ timeout: 2_000 })) {
        await el.waitFor({ state: 'hidden', timeout });
      }
    } catch { /* ok */ }
  }
}

// ─────────────────────────────────────────────────────────────
// 2. XU LY LAZY LOADING & ASYNC CONTENT
// ─────────────────────────────────────────────────────────────

/**
 * Doi cho danh sach san pham hien thi HOAN TOAN.
 * Uu tien dung ham nay thay vi page.waitForTimeout().
 *
 * @param {import('@playwright/test').Page} page
 * @param {object} [options]
 * @param {number} [options.minCount=1] - So SP toi thieu can co
 */
export async function waitForProductsToLoad(page, options = {}) {
  const { minCount = 1 } = options;

  // Buoc 1: Doi network idle (khong con request nao dang chay)
  await page.waitForLoadState('networkidle', { timeout: TIMEOUTS.LONG });

  // Buoc 2: Doi it nhat 1 product card xuat hien
  const productSelectors = [
    '.product-item',
    '.cps-product-item',
    '[class*="product-card"]',
    '[class*="product-item"]',
    '.item-product',
  ].join(', ');

  await page.waitForSelector(productSelectors, {
    state:   'visible',
    timeout: TIMEOUTS.LAZY,
  });

  // Buoc 3: Doi du so luong (neu can)
  if (minCount > 1) {
    await page.waitForFunction(
      ({ selector, count }) => {
        return document.querySelectorAll(selector).length >= count;
      },
      { selector: productSelectors, count: minCount },
      { timeout: TIMEOUTS.LONG }
    );
  }
}

/**
 * Scroll xuong mot doan de kich hoat lazy load,
 * roi scroll nguoc len dau de lay locator dau tien.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} [scrollAmount=600] - So pixel scroll xuong
 */
export async function triggerLazyLoad(page, scrollAmount = 600) {
  await page.evaluate((amount) => window.scrollBy(0, amount), scrollAmount);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

/**
 * Scroll den mot element cu the de no nam trong viewport.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
export async function scrollIntoView(page, selector) {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
}

// ─────────────────────────────────────────────────────────────
// 3. XU LY DU LIEU & ELEMENT DONG
// ─────────────────────────────────────────────────────────────

/**
 * Chuyen text gia tien thanh so nguyen.
 * Vi du: "15.990.000 ₫" -> 15990000
 *         "15,990,000"   -> 15990000
 *
 * @param {string} priceText
 * @returns {number}
 */
export function extractPrice(priceText) {
  if (!priceText || typeof priceText !== 'string') return 0;
  // Xoa tat ca ky tu khong phai so
  const cleaned = priceText.replace(/[^\d]/g, '');
  return parseInt(cleaned, 10) || 0;
}

/**
 * Lay gia cua TAT CA san pham dang hien thi tren trang.
 * Su dung nhieu selector de tuong thich voi cac layout khac nhau.
 *
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<number[]>}
 */
export async function getAllProductPrices(page) {
  const priceSelectors = [
    '.product-price',
    '[class*="price-box"]',
    '[class*="product-price"]',
    '.cps-product-price',
    '[class*="item-price"]',
  ].join(', ');

  const priceTexts = await page.locator(priceSelectors).allTextContents();
  const prices = priceTexts
    .map(extractPrice)
    .filter(p => p > 100_000); // Loai bo gia < 100k (co the la % giam gia)

  return prices;
}

/**
 * Kiem tra mang gia duoc sap xep tang dan.
 *
 * @param {number[]} prices
 * @returns {boolean}
 */
export function isSortedAscending(prices) {
  if (prices.length <= 1) return true;
  for (let i = 0; i < prices.length - 1; i++) {
    if (prices[i] > prices[i + 1]) return false;
  }
  return true;
}

/**
 * Kiem tra mang gia duoc sap xep giam dan.
 *
 * @param {number[]} prices
 * @returns {boolean}
 */
export function isSortedDescending(prices) {
  if (prices.length <= 1) return true;
  for (let i = 0; i < prices.length - 1; i++) {
    if (prices[i] < prices[i + 1]) return false;
  }
  return true;
}

/**
 * Kiem tra tat ca gia trong khoang [min, max].
 *
 * @param {number[]} prices
 * @param {number} min
 * @param {number} max
 * @returns {boolean}
 */
export function allPricesInRange(prices, min, max) {
  return prices.every(p => p >= min && p <= max);
}

/**
 * Format so tien thanh chuoi tieng Viet de log.
 * Vi du: 15990000 -> "15.990.000 VND"
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatVND(amount) {
  return `${amount.toLocaleString('vi-VN')} VND`;
}

/**
 * Tao ten file screenshot theo thoi gian thuc.
 *
 * @param {string} prefix
 * @returns {string}
 */
export function screenshotName(prefix) {
  const now = new Date().toISOString().replace(/[:.]/g, '-');
  return `screenshots/${prefix}-${now}.png`;
}

/**
 * Log buoc test voi dinh dang dep.
 *
 * @param {string} step
 * @param {string} [detail]
 */
export function logStep(step, detail = '') {
  const detail_str = detail ? ` → ${detail}` : '';
  console.log(`  [STEP] ${step}${detail_str}`);
}
