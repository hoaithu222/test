// pages/CartPage.js
// ==============================================================
// CART PAGE — Trang gio hang cellphones.com.vn
// ==============================================================

import { BasePage } from './BasePage.js';
import { extractPrice, dismissAllPopups } from '../utils/helpers.js';
import { URLS, TIMEOUTS } from '../utils/constants.js';

export class CartPage extends BasePage {

  // ─────────────────────────────────────────────────────────
  // LOCATORS — TRANG THAI GIO HANG
  // ─────────────────────────────────────────────────────────

  /** Thong bao gio hang trong */
  get emptyMessage() {
    return this.page.locator([
      ':text("Giỏ hàng trống")',
      ':text("Giỏ hàng của bạn đang trống")',
      ':text("Chưa có sản phẩm")',
      '[class*="empty-cart"]',
      '[class*="cart-empty"]',
    ].join(', ')).first();
  }

  /** Nut "Mua sam ngay" khi gio trong */
  get shopNowBtn() {
    return this.page.locator([
      'a:has-text("Mua sắm ngay")',
      'button:has-text("Mua sắm ngay")',
      'a:has-text("Tiếp tục mua sắm")',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — CAC SAN PHAM TRONG GIO
  // ─────────────────────────────────────────────────────────

  /** Tat ca cac dong san pham trong gio */
  get cartItems() {
    return this.page.locator([
      '.cart-item',
      '[class*="cart-product"]',
      '[class*="cart-row"]',
      '.checkout-product-item',
    ].join(', '));
  }

  /**
   * Lay dong item theo vi tri.
   *
   * @param {number} index - 0-based
   */
  cartItem(index = 0) {
    return this.cartItems.nth(index);
  }

  /**
   * Nut tang so luong (+) cua item.
   *
   * @param {number} index
   */
  increaseBtn(index = 0) {
    return this.cartItem(index).locator([
      'button:has-text("+")',
      '.btn-increase',
      '[class*="increase"]',
      '[aria-label*="tang"]',
    ].join(', ')).first();
  }

  /**
   * Nut giam so luong (-) cua item.
   *
   * @param {number} index
   */
  decreaseBtn(index = 0) {
    return this.cartItem(index).locator([
      'button:has-text("-")',
      '.btn-decrease',
      '[class*="decrease"]',
      '[aria-label*="giam"]',
    ].join(', ')).first();
  }

  /**
   * Input so luong cua item.
   *
   * @param {number} index
   */
  quantityInput(index = 0) {
    return this.cartItem(index).locator([
      'input[type="number"]',
      'input.quantity',
      '[class*="quantity"] input',
      'input[class*="qty"]',
    ].join(', ')).first();
  }

  /**
   * Nut xoa item.
   *
   * @param {number} index
   */
  deleteBtn(index = 0) {
    return this.cartItem(index).locator([
      'button[class*="delete"]',
      'button[class*="remove"]',
      '[aria-label*="Xóa"]',
      '[aria-label*="xóa"]',
      '.btn-remove',
      '.remove-item',
    ].join(', ')).first();
  }

  /**
   * Ten san pham trong dong item.
   *
   * @param {number} index
   */
  itemName(index = 0) {
    return this.cartItem(index).locator([
      '[class*="product-name"]',
      '[class*="item-name"]',
      'h3',
      'h4',
      'a[class*="name"]',
    ].join(', ')).first();
  }

  /**
   * Gia san pham trong dong item.
   *
   * @param {number} index
   */
  itemPrice(index = 0) {
    return this.cartItem(index).locator([
      '[class*="price"]',
      '.item-price',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // LOCATORS — TONG TIEN
  // ─────────────────────────────────────────────────────────

  /** Tong tien don hang */
  get totalPrice() {
    return this.page.locator([
      '[class*="total-price"]',
      '[class*="cart-total"]',
      '[class*="total-amount"]',
      '.checkout-total',
      '.order-total',
    ].join(', ')).first();
  }

  /** Nut "Dat hang" / "Thanh toan" */
  get checkoutBtn() {
    return this.page.locator([
      'button:has-text("Đặt hàng")',
      'button:has-text("Thanh toán")',
      'a:has-text("Thanh toán")',
      '.checkout-btn',
    ].join(', ')).first();
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — MO TRANG
  // ─────────────────────────────────────────────────────────

  /**
   * Mo trang gio hang.
   */
  async open() {
    console.log('>> Mo trang gio hang...');
    await this.navigate(URLS.CART);
    return this;
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — DOC DU LIEU
  // ─────────────────────────────────────────────────────────

  /**
   * Dem so san pham trong gio.
   *
   * @returns {Promise<number>}
   */
  async getItemCount() {
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.LONG });
    return this.cartItems.count();
  }

  /**
   * Gio hang co trong khong?
   *
   * @returns {Promise<boolean>}
   */
  async isEmpty() {
    return this.isVisible([
      ':text("Giỏ hàng trống")',
      ':text("trống")',
      '[class*="empty-cart"]',
    ].join(', '), 5_000);
  }

  /**
   * Lay so luong hien tai cua item.
   *
   * @param {number} index
   * @returns {Promise<number>}
   */
  async getItemQuantity(index = 0) {
    const input = this.quantityInput(index);
    const val = await input.inputValue({ timeout: TIMEOUTS.SHORT });
    return parseInt(val, 10) || 1;
  }

  /**
   * Lay ten san pham tai vi tri index.
   *
   * @param {number} index
   * @returns {Promise<string>}
   */
  async getItemName(index = 0) {
    return ((await this.itemName(index).textContent()) || '').trim();
  }

  /**
   * Lay tong tien (so nguyen VND).
   *
   * @returns {Promise<number>}
   */
  async getTotalPrice() {
    const text = (await this.totalPrice.textContent()) || '';
    return extractPrice(text);
  }

  // ─────────────────────────────────────────────────────────
  // ACTIONS — THAO TAC GIO HANG
  // ─────────────────────────────────────────────────────────

  /**
   * Tang so luong san pham tai index len 1.
   *
   * @param {number} index
   */
  async increaseQuantity(index = 0) {
    console.log(`>> Tang so luong item[${index}]`);
    const qtyBefore = await this.getItemQuantity(index);

    await this.increaseBtn(index).click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });

    const qtyAfter = await this.getItemQuantity(index);
    console.log(`  So luong: ${qtyBefore} -> ${qtyAfter}`);
    return this;
  }

  /**
   * Giam so luong san pham tai index di 1.
   *
   * @param {number} index
   */
  async decreaseQuantity(index = 0) {
    console.log(`>> Giam so luong item[${index}]`);
    const qtyBefore = await this.getItemQuantity(index);

    await this.decreaseBtn(index).click({ timeout: TIMEOUTS.MEDIUM });
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });

    console.log(`  So luong truoc: ${qtyBefore}`);
    return this;
  }

  /**
   * Xoa san pham tai index khoi gio hang.
   *
   * @param {number} index
   */
  async deleteItem(index = 0) {
    const name = await this.getItemName(index);
    console.log(`>> Xoa san pham: "${name}" (index=${index})`);

    await this.deleteBtn(index).click({ timeout: TIMEOUTS.MEDIUM });

    // Xu ly hop thoai xac nhan (neu co)
    try {
      const confirmBtn = this.page.locator([
        'button:has-text("Xác nhận")',
        'button:has-text("Đồng ý")',
        'button:has-text("OK")',
        '.confirm-delete',
      ].join(', ')).first();

      if (await confirmBtn.isVisible({ timeout: 3_000 })) {
        await confirmBtn.click();
      }
    } catch { /* Khong co dialog xac nhan */ }

    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.LONG });
    return this;
  }

  /**
   * Xoa tat ca san pham khoi gio hang.
   */
  async clearCart() {
    console.log('>> Xoa toan bo gio hang...');
    let count = await this.getItemCount();

    while (count > 0) {
      await this.deleteItem(0);
      await this.page.waitForTimeout(500);
      count = await this.getItemCount();
    }

    console.log('  Gio hang da trong.');
    return this;
  }
}
