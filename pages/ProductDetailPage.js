// pages/ProductDetailPage.js
// ==============================================================
// PRODUCT DETAIL PAGE — Trang chi tiet san pham
// ==============================================================

import { BasePage } from './BasePage.js';
import { extractPrice, waitForToastDisappear } from '../utils/helpers.js';
import { TIMEOUTS } from '../utils/constants.js';

export class ProductDetailPage extends BasePage {

  // ─────────────────────────────────────────────────────────
  // LOCATORS — THONG TIN CO BAN
  // ─────────────────────────────────────────────────────────

  /** Ten san pham (the <h1>) */
  get productName() {
    return this.page.locator([
      'h1.product-name',
      'h1[class*="name"]',
      '.product-detail h1',
      '[class*="product-title"] h1',
    ].join(', ')).first();
  }

  /** Gia san pham hien tai */
  get productPrice() {
    return this.page.locator([
      '.product-price',
      '[class*="price-box"]',
      '.tpt---price',
      '[class*="price-current"]',
      '[class*="product-price"]',
    ].join(', ')).first();
  }

  /** Gia goc (truoc giam gia) */
  get originalPrice() {
    return this.page.locator([
      '.product-price-old',
      '[class*="price-old"]',
      '[class*="price-original"]',
      'del[class*="price"]',
    ].join(', ')).first();
  }

  /** Nut "Them vao gio hang" */
  get addToCartBtn() {
    return this.page.locator([
      'button:has-text("Thêm vào giỏ")',
      'button:has-text("Thêm vào giỏ hàng")',
      '.add-to-cart',
      '[class*="add-cart"]',
      'button[class*="btn-cart"]',
    ].join(', ')).first();
  }

  /** Nut "Mua ngay" */
  get buyNowBtn() {
    return this.page.locator([
      'button:has-text("Mua ngay")',
      '.buy-now-btn',
      '[class*="buy-now"]',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — HINH ANH
  // ─────────────────────────────────────────────────────────

  /** Anh chinh cua san pham */
  get mainImage() {
    return this.page.locator([
      '.product-image-main img',
      '.product-main-image img',
      '[class*="main-image"] img',
      '.product-gallery__main img',
    ].join(', ')).first();
  }

  /** Cac anh thumbnail */
  get thumbnails() {
    return this.page.locator([
      '.product-image-thumbnail img',
      '.product-gallery__thumb img',
      '[class*="thumb"] img',
    ].join(', '));
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — BIEN THE (MAU / DUNG LUONG)
  // ─────────────────────────────────────────────────────────

  /** Cac nut chon mau sac */
  get colorOptions() {
    return this.page.locator([
      '[class*="color-option"]',
      '[class*="product-option"][class*="color"]',
      '.variant-color .item',
      'button[class*="color"]',
    ].join(', '));
  }

  /** Cac nut chon dung luong / RAM */
  get storageOptions() {
    return this.page.locator([
      '[class*="storage-option"]',
      '[class*="product-option"][class*="storage"]',
      '.variant-storage .item',
      'button[class*="storage"]',
      '[class*="variant"] button:not([class*="color"])',
    ].join(', '));
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — TRANG THAI
  // ─────────────────────────────────────────────────────────

  /** Nhan "Het hang" */
  get outOfStockLabel() {
    return this.page.locator([
      ':text("Hết hàng")',
      ':text("Tạm hết")',
      ':text("Out of stock")',
      '[class*="out-of-stock"]',
      '[class*="sold-out"]',
    ].join(', ')).first();
  }

  /** Toast/thong bao sau khi them vao gio */
  get addToCartToast() {
    return this.page.locator([
      ':text("Đã thêm vào giỏ")',
      ':text("Thêm thành công")',
      '.toast-success',
      '[class*="toast"][class*="success"]',
      '[class*="success-notify"]',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — TAB NOI DUNG
  // ─────────────────────────────────────────────────────────

  /** Tab "Thong so ky thuat" */
  get techSpecTab() {
    return this.page.locator([
      'a:has-text("Thông số kỹ thuật")',
      'button:has-text("Thông số kỹ thuật")',
      '[class*="tab"]:has-text("Thông số")',
      '.tab-item:has-text("Thông số")',
    ].join(', ')).first();
  }

  /** Bang thong so ky thuat */
  get techSpecTable() {
    return this.page.locator([
      '[class*="spec-table"]',
      '[class*="tech-spec"]',
      '.specifications table',
      'table.product-spec',
    ].join(', ')).first();
  }

  /** Tab "Danh gia" / "Review" */
  get reviewTab() {
    return this.page.locator([
      'a:has-text("Đánh giá")',
      'button:has-text("Đánh giá")',
      '[class*="tab"]:has-text("Đánh giá")',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — DOC DU LIEU
  // ─────────────────────────────────────────────────────────

  /**
   * Lay ten san pham.
   *
   * @returns {Promise<string>}
   */
  async getProductName() {
    await this.productName.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    return ((await this.productName.textContent()) || '').trim();
  }

  /**
   * Lay gia san pham (so nguyen, don vi VND).
   *
   * @returns {Promise<number>}
   */
  async getProductPrice() {
    await this.productPrice.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    const text = (await this.productPrice.textContent()) || '';
    return extractPrice(text);
  }

  /**
   * Lay src anh chinh (de kiem tra co thay doi khi chon mau).
   *
   * @returns {Promise<string>}
   */
  async getMainImageSrc() {
    return (await this.mainImage.getAttribute('src')) || '';
  }

  /**
   * San pham co het hang khong?
   *
   * @returns {Promise<boolean>}
   */
  async isOutOfStock() {
    return this.isVisible(this.outOfStockLabel._selector || ':text("Hết hàng")');
  }

  /**
   * Nut "Them vao gio" co bi vo hieu hoa khong?
   *
   * @returns {Promise<boolean>}
   */
  async isAddToCartDisabled() {
    try {
      return await this.addToCartBtn.isDisabled({ timeout: TIMEOUTS.SHORT });
    } catch {
      return true; // Khong tim thay nut -> coi nhu disabled
    }
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — TUONG TAC
  // ─────────────────────────────────────────────────────────

  /**
   * Chon mau sac theo ten.
   *
   * @param {string} colorName
   */
  async selectColor(colorName) {
    console.log(`  >> Chon mau: "${colorName}"`);
    const option = this.page.locator([
      `[class*="color"]:has-text("${colorName}")`,
      `[title="${colorName}"]`,
      `[alt="${colorName}"]`,
    ].join(', ')).first();

    await option.scrollIntoViewIfNeeded();
    await option.click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Chon mau theo vi tri (index bat dau tu 0).
   *
   * @param {number} index
   */
  async selectColorByIndex(index) {
    const options = this.colorOptions;
    const count = await options.count();
    if (count === 0) {
      console.log('  SP khong co tuy chon mau');
      return this;
    }
    const target = index < count ? index : count - 1;
    await options.nth(target).click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForTimeout(800);
    return this;
  }

  /**
   * Chon dung luong theo vi tri.
   *
   * @param {number} index
   */
  async selectStorageByIndex(index) {
    const options = this.storageOptions;
    const count = await options.count();
    if (count === 0) {
      console.log('  SP khong co tuy chon dung luong');
      return this;
    }
    const target = index < count ? index : count - 1;
    await options.nth(target).click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Them san pham vao gio hang.
   * Doi thong bao xac nhan hoac popup.
   *
   * @throws {Error} Neu nut bi disabled (SP het hang)
   */
  async addToCart() {
    console.log('>> Them vao gio hang...');

    await this.addToCartBtn.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });

    if (await this.isAddToCartDisabled()) {
      throw new Error('Nut "Them vao gio hang" bi vo hieu hoa — co the SP het hang');
    }

    await this.addToCartBtn.click();

    // Doi thong bao thanh cong (toast hoac modal)
    try {
      await this.addToCartToast.waitFor({
        state:   'visible',
        timeout: TIMEOUTS.MEDIUM,
      });
      console.log('  Them thanh cong! (toast hien ra)');
    } catch {
      // Mot so truong hop khong co toast rieng — ok
      console.log('  Nhan nut them (khong co toast rieng)');
    }

    // Dong popup xac nhan / goi y (neu co)
    await waitForToastDisappear(this.page);

    return this;
  }

  /**
   * Xem tab Thong so ky thuat.
   */
  async viewTechSpecs() {
    console.log('>> Xem tab Thong so ky thuat...');
    await this.techSpecTab.scrollIntoViewIfNeeded();
    await this.techSpecTab.click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForTimeout(800);
    return this;
  }

  /**
   * Xem tab Danh gia.
   */
  async viewReviews() {
    console.log('>> Xem tab Danh gia...');
    await this.reviewTab.scrollIntoViewIfNeeded();
    await this.reviewTab.click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForTimeout(800);
    return this;
  }

  /**
   * Click thumbnail thu num (bat dau tu 0).
   *
   * @param {number} index
   */
  async clickThumbnail(index) {
    const thumbs = this.thumbnails;
    const count = await thumbs.count();
    if (count <= index) return this;
    await thumbs.nth(index).click();
    await this.page.waitForTimeout(500);
    return this;
  }
}
