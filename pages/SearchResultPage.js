// pages/SearchResultPage.js
// ==============================================================
// SEARCH RESULT PAGE — Trang ket qua tim kiem + danh muc SP
// ==============================================================
// Xu ly: Tim kiem, Loc, Sap xep, Phan trang
// ==============================================================

import { BasePage } from './BasePage.js';
import {
  waitForProductsToLoad,
  getAllProductPrices,
  TIMEOUTS,
} from '../utils/helpers.js';
import { TIMEOUTS as T } from '../utils/constants.js';

export class SearchResultPage extends BasePage {

  // ─────────────────────────────────────────────────────────
  // LOCATORS — SAN PHAM
  // ─────────────────────────────────────────────────────────

  /** Cac the san pham (card) trong danh sach */
  get productCards() {
    return this.page.locator([
      '.product-item',
      '.cps-product-item',
      '[class*="product-card"]',
      '[class*="product-item"]',
      '.item-product',
    ].join(', '));
  }

  /** Ten cac san pham */
  get productNames() {
    return this.page.locator([
      '.product-item .product-name',
      '.cps-product-item h3',
      '[class*="product-card"] [class*="name"]',
      '[class*="product-title"]',
    ].join(', '));
  }

  /** Gia cac san pham */
  get productPrices() {
    return this.page.locator([
      '.product-price',
      '[class*="price-box"]',
      '[class*="product-price"]',
      '.cps-product-price',
    ].join(', '));
  }

  /** Thong bao khong tim thay ket qua */
  get emptyMessage() {
    return this.page.locator([
      '[class*="empty-result"]',
      '[class*="no-result"]',
      ':text-matches("Không tìm thấy", "i")',
      ':text-matches("không có sản phẩm", "i")',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — BO LOC (FILTER)
  // ─────────────────────────────────────────────────────────

  /** Input gia tu */
  get priceMinInput() {
    return this.page.locator([
      'input[placeholder*="Từ"]',
      'input[placeholder*="từ"]',
      'input[name="price_min"]',
      '.filter-price input:first-child',
    ].join(', ')).first();
  }

  /** Input gia den */
  get priceMaxInput() {
    return this.page.locator([
      'input[placeholder*="Đến"]',
      'input[placeholder*="đến"]',
      'input[name="price_max"]',
      '.filter-price input:last-child',
    ].join(', ')).first();
  }

  /** Nut "Ap dung" bo loc */
  get applyFilterBtn() {
    return this.page.locator([
      'button:has-text("Áp dụng")',
      'button:has-text("Lọc")',
      '.filter-price button',
      '.apply-filter-btn',
    ].join(', ')).first();
  }

  /** Nut "Xoa tat ca" / "Reset" bo loc */
  get resetFilterBtn() {
    return this.page.locator([
      'button:has-text("Xóa tất cả")',
      'button:has-text("Xóa lọc")',
      'button:has-text("Bỏ lọc")',
      '.clear-filter-btn',
      '[class*="reset-filter"]',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — SAP XEP (SORT)
  // ─────────────────────────────────────────────────────────

  /** Dropdown / cac tab sap xep */
  get sortOptions() {
    return this.page.locator([
      '.sort-bar button',
      '.sort-bar a',
      '[class*="sort"] button',
      '[class*="sort"] a',
      '.tab-bar .tab-item',
    ].join(', '));
  }

  /** Nut sap xep cu the theo text */
  sortOptionByText(text) {
    return this.page.locator(`button:has-text("${text}"), a:has-text("${text}")`).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — PHAN TRANG (PAGINATION)
  // ─────────────────────────────────────────────────────────

  /** Nut trang tiep theo */
  get nextPageBtn() {
    return this.page.locator([
      'a[aria-label="Next"]',
      'a:has-text("Tiếp")',
      '.pagination-next',
      '[class*="next-page"]',
    ].join(', ')).first();
  }

  /** Nut trang theo so thu tu */
  pageButton(num) {
    return this.page.locator(
      `[class*="pagination"] a:has-text("${num}"),
       [class*="page-item"] a:has-text("${num}")`
    ).first();
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — WAIT
  // ─────────────────────────────────────────────────────────

  /**
   * Doi trang ket qua tim kiem load hoan chinh.
   */
  async waitForResults() {
    await waitForProductsToLoad(this.page);
    return this;
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — DOC DU LIEU
  // ─────────────────────────────────────────────────────────

  /**
   * Dem so luong san pham hien thi.
   *
   * @returns {Promise<number>}
   */
  async getProductCount() {
    await this.waitForResults();
    return this.productCards.count();
  }

  /**
   * Co ket qua san pham khong?
   *
   * @returns {Promise<boolean>}
   */
  async hasResults() {
    const count = await this.getProductCount();
    return count > 0;
  }

  /**
   * Lay gia tat ca san pham trang hien tai.
   *
   * @returns {Promise<number[]>}
   */
  async getAllPrices() {
    return getAllProductPrices(this.page);
  }

  /**
   * Lay ten tat ca san pham trang hien tai.
   *
   * @returns {Promise<string[]>}
   */
  async getAllProductNames() {
    await this.waitForResults();
    const names = await this.productNames.allTextContents();
    return names.map(n => n.trim()).filter(Boolean);
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — LOC (FILTER)
  // ─────────────────────────────────────────────────────────

  /**
   * Loc san pham theo ten thuong hieu.
   *
   * @param {string} brandName - Vi du: "Apple", "Samsung"
   */
  async filterByBrand(brandName) {
    console.log(`>> Loc theo thuong hieu: "${brandName}"`);

    // Tim checkbox/button thuong hieu
    const brandSelector = [
      `label:has-text("${brandName}")`,
      `a:has-text("${brandName}")`,
      `[class*="brand"] *:has-text("${brandName}")`,
      `input[value*="${brandName.toLowerCase()}"] + label`,
    ].join(', ');

    const brandEl = this.page.locator(brandSelector).first();

    // Scroll vao view de dam bao thay duoc
    await brandEl.scrollIntoViewIfNeeded();
    await brandEl.click({ timeout: T.MEDIUM });

    // Doi trang cap nhat
    await this.page.waitForLoadState('networkidle', { timeout: T.LONG });
    await this.waitForResults();

    return this;
  }

  /**
   * Loc san pham theo khoang gia.
   *
   * @param {number} minPrice - Gia toi thieu (VND)
   * @param {number} maxPrice - Gia toi da (VND)
   */
  async filterByPrice(minPrice, maxPrice) {
    console.log(`>> Loc theo gia: ${minPrice.toLocaleString()} - ${maxPrice.toLocaleString()} VND`);

    await this.priceMinInput.scrollIntoViewIfNeeded();
    await this.priceMinInput.clear();
    await this.priceMinInput.fill(String(minPrice));

    await this.priceMaxInput.clear();
    await this.priceMaxInput.fill(String(maxPrice));

    await this.applyFilterBtn.click({ timeout: T.MEDIUM });

    await this.page.waitForLoadState('networkidle', { timeout: T.LONG });
    await this.waitForResults();

    return this;
  }

  /**
   * Xoa tat ca bo loc.
   */
  async resetFilters() {
    console.log('>> Xoa tat ca bo loc...');
    const btn = await this.findSafe(this.resetFilterBtn._selector, T.SHORT);
    if (btn) {
      await btn.click();
      await this.page.waitForLoadState('networkidle', { timeout: T.LONG });
      await this.waitForResults();
    }
    return this;
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — SAP XEP (SORT)
  // ─────────────────────────────────────────────────────────

  /**
   * Sap xep san pham theo text cua nut.
   *
   * @param {string} optionText - Vi du: "Giá tăng dần", "Bán chạy"
   */
  async sortBy(optionText) {
    console.log(`>> Sap xep: "${optionText}"`);

    const btn = this.sortOptionByText(optionText);
    await btn.scrollIntoViewIfNeeded();
    await btn.click({ timeout: T.MEDIUM });

    await this.page.waitForLoadState('networkidle', { timeout: T.LONG });
    await this.waitForResults();

    return this;
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — DIEU HUONG
  // ─────────────────────────────────────────────────────────

  /**
   * Click vao san pham dau tien de xem chi tiet.
   */
  async openFirstProduct() {
    await this.waitForResults();
    const first = this.productCards.first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    await this.page.waitForLoadState('networkidle', { timeout: T.LONG });
    return this;
  }
}
