// utils/constants.js
// ==============================================================
// HANG SO DUNG CHUNG CHO TOAN BO DU AN KIEM THU
// ==============================================================

/** URL goc cua website */
export const BASE_URL = 'https://cellphones.com.vn';

/** Cac duong dan trang */
export const URLS = {
  HOME:    '/',
  PHONES:  '/dtdd',
  TABLETS: '/may-tinh-bang',
  LAPTOPS: '/laptop',
  CART:    '/cart',
  /** Trang tim kiem - nhan tu khoa lam tham so */
  SEARCH:  (keyword) => `/tim-kiem?q=${encodeURIComponent(keyword)}`,
};

/** Cac URL san pham dung de test (on dinh, la hang pho bien) */
export const PRODUCT_URLS = {
  // Dung cho test Them vao gio hang (chon SP gia thap, co san)
  SAMSUNG_A15:  '/dien-thoai-samsung-galaxy-a15.html',
  // Dung cho test Chi tiet san pham (nhieu mau, dung luong)
  IPHONE_15:    '/dien-thoai-apple-iphone-15.html',
  // Dung cho test SP het hang (neu co)
  OUT_OF_STOCK: '',
  // URL khong ton tai - test trang 404
  NOT_FOUND:    '/san-pham-khong-ton-tai-abcxyz.html',
};

/** Timeout (don vi: mili giay) */
export const TIMEOUTS = {
  /** Hanh dong nhanh: hien thong bao, dong popup */
  SHORT:     5_000,
  /** Hanh dong binh thuong: click, fill, assert */
  MEDIUM:   15_000,
  /** Hanh dong cham: load trang, goi API */
  LONG:     30_000,
  /** Load trang chinh */
  PAGE:     30_000,
  /** Cho popup bien mat */
  POPUP:     3_000,
  /** Cho lazy load */
  LAZY:      8_000,
};

/** Gia tri sap xep san pham */
export const SORT = {
  /** Mac dinh / Pho bien */
  DEFAULT:    'default',
  /** Gia tang dan */
  PRICE_ASC:  'price_asc',
  /** Gia giam dan */
  PRICE_DESC: 'price_desc',
  /** Moi nhat */
  NEWEST:     'new',
  /** Ban chay nhat */
  BEST_SELL:  'best_sell',
};

/** Du lieu tim kiem */
export const SEARCH_DATA = {
  /** Tu khoa co ket qua */
  VALID:       'iPhone 15',
  /** Tu khoa tieng Viet */
  VIETNAMESE:  'điện thoại',
  /** Tu khoa viet tat */
  SHORT:       'sam',
  /** Tu khoa khong co ket qua */
  NO_RESULT:   'abcxyz999notexist',
  /** Tu khoa trong */
  EMPTY:       '',
  /** Tu khoa chi chua khoang trang */
  WHITESPACE:  '   ',
  /** XSS injection */
  XSS:         '<script>alert("XSS")</script>',
  /** SQL injection */
  SQL:         "' OR 1=1 --",
};

/** Khoang gia loc san pham (VND) */
export const PRICE_RANGES = {
  BUDGET:      { min: 1_000_000,  max: 5_000_000  },
  MID_RANGE:   { min: 5_000_000,  max: 10_000_000 },
  HIGH_END:    { min: 10_000_000, max: 20_000_000 },
  PREMIUM:     { min: 20_000_000, max: 50_000_000 },
  /** Khoang gia nguoc (min > max) - de test validation */
  INVALID:     { min: 20_000_000, max: 5_000_000  },
  /** Gia am - de test validation */
  NEGATIVE:    { min: -100_000,   max: 5_000_000  },
};

/** Ten thuong hieu */
export const BRANDS = {
  APPLE:      'Apple',
  SAMSUNG:    'Samsung',
  XIAOMI:     'Xiaomi',
  OPPO:       'OPPO',
  VIVO:       'Vivo',
};
