// pages/HomePage.js
// ==============================================================
// HOME PAGE — Trang chu cellphones.com.vn
// ==============================================================

import { BasePage } from './BasePage.js';
import { URLS, TIMEOUTS } from '../utils/constants.js';

export class HomePage extends BasePage {

  // ─────────────────────────────────────────────────────────
  // LOCATORS (dinh nghia mot lan, dung nhieu noi)
  // ─────────────────────────────────────────────────────────

  /** O nhap tim kiem */
  get searchInput() {
    return this.page.locator([
      'input[placeholder*="tìm kiếm"]',
      'input[placeholder*="Tìm kiếm"]',
      'input[placeholder*="Nhập"]',
      '#search-input',
      '.search-input input',
      'input[name="q"]',
    ].join(', ')).first();
  }

  /** Nut tim kiem (icon kinh lup hoac nut Submit) */
  get searchButton() {
    return this.page.locator([
      'button.search-btn',
      'button[type="submit"]',
      '.search-icon',
      '[class*="search"] button',
    ].join(', ')).first();
  }

  /** Dropdown goi y tim kiem (autocomplete) */
  get suggestionDropdown() {
    return this.page.locator([
      '.search-suggestions',
      '[class*="autocomplete"]',
      '[class*="suggest"]',
      '.dropdown-search',
    ].join(', ')).first();
  }

  /** Cac item trong dropdown goi y */
  get suggestionItems() {
    return this.page.locator([
      '.search-suggestions li',
      '[class*="suggest-item"]',
      '[class*="suggestion-item"]',
      '.dropdown-search .item',
    ].join(', '));
  }

  /** Badge so luong trong gio hang (goc tren phai) */
  get cartBadge() {
    return this.page.locator([
      '.cart-count',
      '[class*="cart-badge"]',
      '[class*="badge-cart"]',
      '.header-cart .count',
    ].join(', ')).first();
  }

  /** Icon gio hang (link den /cart) */
  get cartIcon() {
    return this.page.locator([
      'a[href*="cart"]',
      '.header-cart',
      '[class*="cart-icon"]',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS
  // ─────────────────────────────────────────────────────────

  /**
   * Mo trang chu va dong pop-up.
   */
  async open() {
    console.log('>> Mo trang chu CellphoneS...');
    await this.navigate(URLS.HOME);
    return this;
  }

  /**
   * Thuc hien tim kiem bang cach nhap tu khoa va nhan Enter.
   *
   * @param {string} keyword - Tu khoa tim kiem
   */
  async searchFor(keyword) {
    console.log(`>> Tim kiem: "${keyword}"`);

    // Doi o tim kiem hien thi
    await this.searchInput.waitFor({
      state:   'visible',
      timeout: TIMEOUTS.MEDIUM,
    });

    // Xoa noi dung cu va nhap tu khoa moi
    await this.searchInput.click();
    await this.searchInput.clear();

    if (keyword.trim() === '') {
      // Neu tu khoa rong: chi click nut tim kiem
      await this.searchButton.click();
    } else {
      await this.searchInput.fill(keyword);
      // Doi 1 chut de goi y co the hien
      await this.page.waitForTimeout(500);
      // Nhan Enter de tim kiem
      await this.searchInput.press('Enter');
    }

    // Doi trang ket qua load
    await this.page.waitForLoadState('networkidle', {
      timeout: TIMEOUTS.LONG,
    });

    return this;
  }

  /**
   * Nhap tu khoa va lay danh sach goi y (autocomplete).
   * KHONG nhan Enter.
   *
   * @param {string} keyword
   * @returns {Promise<string[]>} Mang text cac goi y
   */
  async getSearchSuggestions(keyword) {
    console.log(`>> Lay goi y tim kiem cho: "${keyword}"`);

    await this.searchInput.fill(keyword);

    // Doi dropdown goi y hien ra
    await this.suggestionDropdown.waitFor({
      state:   'visible',
      timeout: TIMEOUTS.MEDIUM,
    });

    const items = await this.suggestionItems.allTextContents();
    return items.map(t => t.trim()).filter(Boolean);
  }

  /**
   * Click vao goi y dau tien trong dropdown.
   */
  async clickFirstSuggestion() {
    const firstItem = this.suggestionItems.first();
    const text = await firstItem.textContent();
    await firstItem.click();
    await this.page.waitForLoadState('networkidle');
    console.log(`  Click goi y: "${text?.trim()}"`);
    return this;
  }

  /**
   * Lay so luong hien trong badge gio hang.
   *
   * @returns {Promise<number>}
   */
  async getCartCount() {
    try {
      const text = await this.cartBadge.textContent({
        timeout: TIMEOUTS.SHORT,
      });
      return parseInt((text || '0').trim(), 10) || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Click vao icon gio hang de mo trang /cart.
   */
  async openCart() {
    await this.cartIcon.click();
    await this.page.waitForLoadState('networkidle');
    return this;
  }

  /**
   * Di chuyen den trang danh muc dien thoai.
   */
  async goToPhoneCategory() {
    await this.navigate(URLS.PHONES);
    return this;
  }
}
