// pages/BasePage.js
// ==============================================================
// BASE PAGE — Lop cha chung cho moi Page Object
// ==============================================================
// Chua cac phuong thuc dung chung:
//   - navigate()       : Mo URL va doi load xong
//   - findSafe()       : Tim element, tra null neu khong co
//   - getText()        : Lay text cua element
//   - isPresent()      : Kiem tra element co ton tai
//   - screenshot()     : Chup man hinh de bao cao
// ==============================================================

import { dismissAllPopups } from '../utils/helpers.js';
import { TIMEOUTS } from '../utils/constants.js';

export class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  // ─────────────────────────────────────────────────────────
  // NAVIGATION
  // ─────────────────────────────────────────────────────────

  /**
   * Mo URL va doi trang load xong.
   * Tu dong dong pop-up sau khi load.
   *
   * @param {string} url - URL tuyet doi hoac tuong doi
   * @param {object} [options]
   * @param {boolean} [options.dismissPopups=true] - Co dong popup khong
   */
  async navigate(url, options = {}) {
    const { dismissPopups = true } = options;

    await this.page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout:   TIMEOUTS.PAGE,
    });

    // Doi network on dinh
    await this.page.waitForLoadState('networkidle', {
      timeout: TIMEOUTS.LONG,
    });

    // Dong popup (tru khi goi voi flag = false)
    if (dismissPopups) {
      await dismissAllPopups(this.page);
    }

    return this;
  }

  // ─────────────────────────────────────────────────────────
  // ELEMENT HELPERS
  // ─────────────────────────────────────────────────────────

  /**
   * Tim element MOT CACH AN TOAN — tra null neu khong ton tai.
   * Khac voi page.locator() la: KHONG throw error khi khong co.
   *
   * @param {string} selector
   * @param {number} [timeout=5000]
   * @returns {Promise<import('@playwright/test').Locator|null>}
   */
  async findSafe(selector, timeout = TIMEOUTS.SHORT) {
    try {
      const locator = this.page.locator(selector).first();
      await locator.waitFor({ state: 'visible', timeout });
      return locator;
    } catch {
      return null;
    }
  }

  /**
   * Lay noi dung text cua element.
   *
   * @param {string} selector
   * @returns {Promise<string>} text hoac '' neu khong co
   */
  async getText(selector) {
    const el = await this.findSafe(selector);
    if (!el) return '';
    return ((await el.textContent()) || '').trim();
  }

  /**
   * Kiem tra element co hien thi khong.
   *
   * @param {string} selector
   * @param {number} [timeout=3000]
   * @returns {Promise<boolean>}
   */
  async isVisible(selector, timeout = 3_000) {
    try {
      await this.page.locator(selector).first().waitFor({
        state:   'visible',
        timeout,
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Kiem tra element co ton tai trong DOM (ke ca an).
   *
   * @param {string} selector
   * @returns {Promise<boolean>}
   */
  async isPresent(selector) {
    const count = await this.page.locator(selector).count();
    return count > 0;
  }

  /**
   * Lay URL hien tai cua trang.
   *
   * @returns {string}
   */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Lay tieu de trang (the <title>).
   *
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return this.page.title();
  }

  // ─────────────────────────────────────────────────────────
  // SCREENSHOT / DEBUG
  // ─────────────────────────────────────────────────────────

  /**
   * Chup man hinh luu vao thu muc screenshots/.
   *
   * @param {string} name - Ten file (khong can extension)
   */
  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const path = `screenshots/${name}-${timestamp}.png`;
    await this.page.screenshot({ path, fullPage: false });
    console.log(`  [Screenshot] Luu: ${path}`);
  }

  /**
   * Cuon trang xuong.
   *
   * @param {number} [pixels=500]
   */
  async scrollDown(pixels = 500) {
    await this.page.evaluate((px) => window.scrollBy(0, px), pixels);
    await this.page.waitForTimeout(300);
  }

  /**
   * Cuon trang ve dau.
   */
  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.page.waitForTimeout(200);
  }
}
