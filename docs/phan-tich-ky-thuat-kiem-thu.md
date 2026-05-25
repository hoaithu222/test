# Phân tích Kỹ thuật Kiểm thử — CellphoneS Automation Project

**Project:** cellphones-automation-testing  
**Website:** cellphones.com.vn  
**Stack:** Playwright + JavaScript (ES Modules)  
**Nhóm:** 4 — Lớp C203  
**Tổng test cases:** 39 TCs / 5 spec files

---

## Mục lục

1. [Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
2. [Page Object Model — Thiết kế chi tiết](#2-page-object-model--thiết-kế-chi-tiết)
3. [Kỹ thuật kiểm thử được áp dụng](#3-kỹ-thuật-kiểm-thử-được-áp-dụng)
4. [Xử lý thách thức thực tế](#4-xử-lý-thách-thức-thực-tế)
5. [Cấu hình môi trường](#5-cấu-hình-môi-trường)
6. [Test Coverage & Metrics](#6-test-coverage--metrics)
7. [Điểm mạnh & điểm cần cải thiện](#7-điểm-mạnh--điểm-cần-cải-thiện)
8. [Câu hỏi cô có thể hỏi](#8-câu-hỏi-cô-có-thể-hỏi)
9. [Các khái niệm cần nắm chắc](#9-các-khái-niệm-cần-nắm-chắc)
10. [Gợi ý trả lời chi tiết 30 câu hỏi](#10-gợi-ý-trả-lời-chi-tiết-30-câu-hỏi)

---

## 1. Tổng quan kiến trúc

```
test/
├── playwright.config.js          ← Cấu hình trung tâm (timeout, reporter, browser)
├── pages/                        ← Page Object Model
│   ├── BasePage.js               ← Abstract base (inherited bởi tất cả)
│   ├── HomePage.js
│   ├── SearchResultPage.js       ← Xử lý: tìm kiếm, lọc, sắp xếp, phân trang
│   ├── ProductDetailPage.js      ← Xử lý: thông tin SP, biến thể, thêm giỏ
│   └── CartPage.js               ← Xử lý: trạng thái giỏ, CRUD items
├── tests/                        ← 5 test suites
│   ├── 01-search.spec.js         ← 8 TCs — EP + BVA + Security
│   ├── 02-filter.spec.js         ← 8 TCs — Decision Table
│   ├── 03-sort.spec.js           ← 6 TCs — Combinatorial
│   ├── 04-product-detail.spec.js ← 8 TCs — State Transition
│   └── 05-cart.spec.js           ← 9 TCs — State Transition
├── utils/
│   ├── constants.js              ← Hằng số toàn project (URL, timeout, data)
│   └── helpers.js                ← Pure functions tiện ích
├── scripts/
│   ├── global-setup.js           ← Chạy 1 lần trước toàn bộ suite
│   ├── global-teardown.js        ← Chạy 1 lần sau toàn bộ suite
│   └── dashboard.js              ← Tạo HTML report tùy chỉnh từ JSON
└── test-data/
    ├── products.json
    └── search-data.json
```

**Luồng dữ liệu:**

```
constants.js (URLS, TIMEOUTS, TEST_DATA)
      ↓
helpers.js (dismissAllPopups, extractPrice, isSortedAscending...)
      ↓
BasePage (navigate, findSafe, isVisible...)
      ↓
Page Classes (HomePage, SearchResultPage, ProductDetailPage, CartPage)
      ↓
test.spec.js (describe → beforeEach → test → expect)
      ↓
playwright.config.js (reporter → HTML + JSON + JUnit)
      ↓
scripts/dashboard.js (custom HTML dashboard)
```

---

## 2. Page Object Model — Thiết kế chi tiết

### 2.1 BasePage — Lớp nền tảng

`BasePage` là **Abstract Base Class**, cung cấp các primitive operations dùng chung:

| Method | Mục đích | Kỹ thuật đặc biệt |
|--------|----------|-------------------|
| `navigate(url, opts)` | Goto + networkidle + dismissPopups | Chuỗi 3 bước: domcontentloaded → networkidle → popup |
| `findSafe(selector)` | Tìm element, trả `null` thay vì throw | Try-catch — tránh crash test |
| `isVisible(selector)` | Check visibility với timeout | Returns `boolean`, không throw |
| `isPresent(selector)` | Check DOM existence (kể cả ẩn) | Dùng `.count() > 0` |
| `takeScreenshot(name)` | Lưu screenshot có timestamp | Auto-naming: `name-2026-05-18T...png` |
| `scrollDown/scrollToTop` | Scroll qua `page.evaluate()` | JS native scroll |

### 2.2 Locator Strategy — Multi-selector pattern

Kỹ thuật quan trọng: **tất cả locator đều dùng mảng selector nối bằng `, `** để tăng độ bền khi website thay đổi CSS class:

```js
// Ví dụ từ CartPage — 4 selector dự phòng cho cùng 1 element
get cartItems() {
  return this.page.locator([
    '.cart-item',
    '[class*="cart-product"]',
    '[class*="cart-row"]',
    '.checkout-product-item',
  ].join(', '));
}
```

**Thứ tự ưu tiên selector (chuẩn Playwright):**

1. ID cụ thể (`#search-input`) — ổn định nhất
2. `[name="..."]` hoặc `[aria-label="..."]` — semantic
3. Class cụ thể (`.cart-item`) — thường gặp
4. `[class*="..."]` wildcard — phòng ngừa rename
5. `:has-text("...")` — text-based fallback

### 2.3 Locators dạng Method (parameterized)

```js
// CartPage — locator nhận tham số index
increaseBtn(index = 0) {
  return this.cartItem(index).locator([...]).first();
}
// Cho phép test: cartPage.increaseBtn(2).click()
```

### 2.4 Fluent Interface (Method Chaining)

Tất cả action methods đều `return this` để cho phép chaining:

```js
await homePage.open();
await detailPage.selectColorByIndex(1);

// Nếu muốn viết dạng chain:
await detailPage
  .selectColorByIndex(1)
  .then(p => p.addToCart());
```

### 2.5 Tại sao POM quan trọng

```
KHÔNG dùng POM:          │  Dùng POM:
─────────────────────────┼─────────────────────────
test1.js: '.cart-item'   │  CartPage.js: '.cart-item'
test2.js: '.cart-item'   │  test1.js: cartPage.cartItems
test3.js: '.cart-item'   │  test2.js: cartPage.cartItems
                         │  test3.js: cartPage.cartItems
→ Đổi class: sửa 3 file  │  → Đổi class: sửa 1 file
```

---

## 3. Kỹ thuật kiểm thử được áp dụng

### 3.1 Equivalence Partitioning (Phân vùng tương đương)

**Áp dụng trong:** `01-search.spec.js`

**Lý thuyết:**
- Chia miền đầu vào thành các **phân vùng tương đương** — mọi giá trị trong cùng phân vùng được kỳ vọng xử lý giống nhau
- Chỉ cần **1 test case đại diện** cho mỗi phân vùng → giảm số test mà vẫn bao phủ tốt

**Phân vùng trong project:**

```
Miền đầu vào: "Ô tìm kiếm"
┌──────────────────┬──────────────────────────────────────────┐
│ Phân vùng        │ Test case đại diện                       │
├──────────────────┼──────────────────────────────────────────┤
│ VALID (có KQ)    │ TC001: "iPhone 15"                       │
│                  │ TC002: "điện thoại" (tiếng Việt)        │
│                  │ TC003: "sam" (3 ký tự — autocomplete)   │
├──────────────────┼──────────────────────────────────────────┤
│ INVALID (không KQ│ TC004: "abcxyz999notexist"               │
├──────────────────┼──────────────────────────────────────────┤
│ BOUNDARY         │ TC005: "" (rỗng)                        │
│                  │ TC006: "   " (chỉ khoảng trắng)         │
├──────────────────┼──────────────────────────────────────────┤
│ SPECIAL (bảo mật)│ TC007: '<script>alert("XSS")</script>'  │
│                  │ TC008: "' OR 1=1 --"                    │
└──────────────────┴──────────────────────────────────────────┘
```

**Câu hỏi hay gặp:**
- Tại sao chỉ cần 1 TC cho phân vùng Valid thay vì test tất cả từ khóa?
- Khoảng trắng `"   "` thuộc phân vùng nào? Tại sao tách riêng với Empty?
- Nếu website xử lý `"   "` giống `""` thì 2 TC này có thể gộp lại không?

---

### 3.2 Boundary Value Analysis (Phân tích giá trị biên)

**Áp dụng trong:** `02-filter.spec.js` (khoảng giá), `01-search.spec.js` (độ dài từ khóa)

**Lý thuyết:**
- Lỗi hay xảy ra tại **ranh giới** của phân vùng (min, max, min−1, max+1)
- BVA bổ sung cho EP: EP chọn đại diện ở giữa, BVA chọn ở ranh giới

**Áp dụng cụ thể:**

```
Khoảng giá MID_RANGE: [5.000.000 - 10.000.000]

Giá trị cần test (2-BVA):
  min-1 = 4.999.999  → SP KHÔNG nên xuất hiện  ← chưa test
  min   = 5.000.000  → SP đầu tiên nên xuất hiện
  max   = 10.000.000 → SP cuối nên xuất hiện
  max+1 = 10.000.001 → SP KHÔNG nên xuất hiện  ← chưa test

Giá trị cần test (3-BVA):
  min-1, min, min+1, max-1, max, max+1 → 6 giá trị
```

**Tolerance pattern (TC_FILTER_005):**
```js
// Cho phép tolerance ±1tr để tránh false-fail do giá hiển thị làm tròn
const allInRange = allPricesInRange(prices, 14_000_000, 26_000_000); // ±1tr
```

**Câu hỏi hay gặp:**
- Project đã test đủ BVA chưa? Còn thiếu test case nào tại ranh giới?
- Phân biệt 2-BVA và 3-BVA. Project đang dùng loại nào?
- TC_FILTER_005 dùng tolerance ±1tr — điều này vi phạm BVA strict không?

---

### 3.3 Decision Table Testing (Bảng quyết định)

**Áp dụng trong:** `02-filter.spec.js`

**Lý thuyết:**
- Dùng khi có **nhiều điều kiện kết hợp** ảnh hưởng đến output
- Bảng gồm: Conditions (điều kiện) + Actions (hành động) + Rules (tổ hợp)

**Bảng quyết định đầy đủ của filter:**

```
                   │ R1  │ R2  │ R3  │ R4  │ R5  │ R6  │
───────────────────┼─────┼─────┼─────┼─────┼─────┼─────┤
Brand = Apple      │  T  │  F  │  T  │  T  │  -  │  F  │
Giá 5-10tr         │  F  │  T  │  F  │  F  │  -  │  F  │
Giá 15-25tr        │  F  │  F  │  T  │  F  │  -  │  F  │
Giá 1-2tr          │  F  │  F  │  F  │  T  │  -  │  F  │
Giá ngược (min>max)│  F  │  F  │  F  │  F  │  T  │  F  │
───────────────────┼─────┼─────┼─────┼─────┼─────┼─────┤
Hiện SP Apple      │  ✓  │  ✗  │  ✓  │  ?  │  -  │  ✗  │
Giá trong khoảng   │  -  │  ✓  │  ✓  │  ?  │  -  │  -  │
Thông báo trống    │  ✗  │  ✗  │  ✗  │  ✓  │  ?  │  -  │
Validation error   │  ✗  │  ✗  │  ✗  │  ✗  │  ?  │  -  │
```

**Câu hỏi hay gặp:**
- Vẽ bảng quyết định cho chức năng filter của project
- Có bao nhiêu rules trong bảng? Tại sao không cần test tất cả 2^n tổ hợp?
- R5 (giá ngược) — project xử lý 3 expected outcome. Đây là "don't care" hay multiple valid outcomes?

---

### 3.4 State Transition Testing (Kiểm thử chuyển trạng thái)

**Áp dụng trong:** `04-product-detail.spec.js`, `05-cart.spec.js`

**Lý thuyết:**
- Hệ thống có **trạng thái** (state) — hành động (event) làm thay đổi trạng thái
- Vẽ **State Transition Diagram** hoặc **State Table**

**State diagram — Giỏ hàng:**

```
                    [Thêm SP]
    ┌───────────┐ ──────────────→ ┌────────────────┐
    │  Giỏ     │                 │  Giỏ có SP     │
    │  trống   │ ←────────────── │  (qty ≥ 1)     │
    └───────────┘  [Xóa hết SP]  └────────────────┘
         │                            │  ↑
         │ [Vào trang]                │  │ [+] / [-]
         ↓                            └──┘ (qty thay đổi)
    [Hiện thông                       │
     báo trống]                       │ [Xóa 1 SP khi qty=1]
                                      ↓
                               [Giỏ trống]
```

**State Table — Giỏ hàng:**

```
State hiện tại  │ Event           │ State tiếp theo  │ Output
────────────────┼─────────────────┼──────────────────┼───────────────────
Giỏ trống       │ Vào trang cart  │ Giỏ trống        │ Hiện "Giỏ trống"
Giỏ trống       │ Thêm SP         │ Giỏ có 1 SP      │ Badge header +1
Giỏ có SP       │ Tăng SL (+)     │ Giỏ có SP (SL+1) │ Total tăng
Giỏ có SP       │ Giảm SL (-) SL>1│ Giỏ có SP (SL-1) │ Total giảm
Giỏ có SP       │ Giảm SL (-) SL=1│ Giỏ trống        │ SP bị xóa
Giỏ có SP       │ Xóa 1 SP        │ Giỏ có SP/trống  │ Count giảm 1
Giỏ có SP       │ Xóa tất cả      │ Giỏ trống        │ Hiện "Giỏ trống"
```

**State diagram — Trang Chi tiết SP:**

```
Default → [Chọn màu]        → Ảnh thay đổi
Default → [Chọn dung lượng] → Giá thay đổi
Default → [Click thumbnail] → Ảnh thay đổi
Default → [Thêm vào giỏ]   → Toast + Badge +1
```

**Câu hỏi hay gặp:**
- Vẽ state transition diagram cho giỏ hàng
- Phân biệt 0-switch coverage và 1-switch coverage. Project đang đạt mức nào?
- Trạng thái "SL = 0 khi nhấn giảm" (edge case) đã được test chưa?

---

### 3.5 Combinatorial Testing (Kiểm thử tổ hợp)

**Áp dụng trong:** `03-sort.spec.js`

**Lý thuyết:**
- Test **sự kết hợp** của các tham số
- Không test tất cả tổ hợp (quá nhiều) mà dùng **Pairwise/All-pairs** hoặc **3-wise**

**Tổ hợp trong sort:**

```
Dimension 1: Sort type  (4 giá trị: ASC, DESC, BestSell, Newest)
Dimension 2: Page       (2 giá trị: trang 1, trang 2)
Dimension 3: Filter kết hợp (2 giá trị: có/không)

All combinations: 4 × 2 × 2 = 16 TCs
Pairwise coverage: 6 TCs đủ bao phủ mọi cặp
Project test: 6 TCs (TC_SORT_001 đến TC_SORT_006)
```

**Câu hỏi hay gặp:**
- Tại sao không test tất cả 16 tổ hợp? Pairwise testing giải quyết vấn đề gì?
- TC_SORT_006 (Apple + price_asc) — đây là pairwise hay use-case based testing?

---

### 3.6 Security Testing (Kiểm thử bảo mật)

**Áp dụng trong:** `01-search.spec.js` — TC007, TC008

**XSS Detection (TC_SEARCH_007):**
```js
// Bước 1: Lắng nghe dialog (dấu hiệu XSS thực thi)
let alertAppeared = false;
page.on('dialog', async (dialog) => {
  alertAppeared = true;
  await dialog.dismiss(); // Tự đóng để không block test
});

// Bước 2: Submit XSS payload
await homePage.searchFor('<script>alert("XSS")</script>');

// Bước 3: 3 assertion
expect(alertAppeared).toBe(false);             // Không có JS alert
expect(page.locator('body')).toBeVisible();     // Trang không crash
expect(bodyText?.includes('<script>')).toBe(false); // Tag không render
```

**SQL Injection Detection (TC_SEARCH_008):**
```js
// Input: "' OR 1=1 --"
// Assert: Không lộ lỗi database
expect(bodyText).not.toMatch(/syntax error|SQL|database error/i);
```

---

## 4. Xử lý thách thức thực tế

### 4.1 `dismissAllPopups()` — Chiến lược đóng popup

Xử lý **4 loại popup** trên CellphoneS theo thứ tự:

```
1. Banner khuyến mãi  → .cancel-btn, .popup-v2__close
2. Cookie/GDPR        → button:has-text("Đồng ý")
3. Chat widget        → .chat-widget__close
4. Overlay backdrop   → Escape key
```

### 4.2 `waitForProductsToLoad()` — 3 bước wait

```
Bước 1: networkidle     → Không còn XHR/fetch nào đang chạy
Bước 2: waitForSelector → Ít nhất 1 product card visible
Bước 3: waitForFunction → Đủ số lượng (nếu minCount > 1)
```

**Tại sao không dùng `waitForTimeout`?**
- `waitForTimeout(3000)` luôn mất 3s dù content đã load sau 0.5s
- 3 bước trên chỉ đợi đúng thời gian cần thiết → test nhanh hơn và ổn định hơn

### 4.3 `extractPrice()` — Parse giá tiền

```js
// "15.990.000 ₫" → 15990000
// "15,990,000"   → 15990000
priceText.replace(/[^\d]/g, '')  // Xóa tất cả ký tự không phải số
parseInt(cleaned, 10)            // Chuyển string → number
```

### 4.4 Flaky Test & Cách xử lý

```
❌ Flaky:  await page.waitForTimeout(3000)
✅ Stable: await page.waitForLoadState('networkidle')

❌ Flaky:  locator('.cart-item')
✅ Stable: locator(['.cart-item','[class*="cart-row"]'].join(','))

❌ Flaky:  expect(count).toBe(5)        // Fail nếu SP thay đổi
✅ Stable: expect(count).toBeGreaterThan(0)

❌ Flaky:  Test phụ thuộc thứ tự chạy
✅ Stable: beforeEach reset state (clearCart, navigate fresh)
```

---

## 5. Cấu hình môi trường

### 5.1 Ba chế độ chạy

```
npm test          → HEADLESS=false, slowMo=800  (demo, thấy được animation)
npm run test:fast → HEADLESS=true,  slowMo=0    (CI pipeline nhanh)
npm run test:ci   → HEADLESS=true,  retry=2     (GitHub Actions)
```

### 5.2 Anti-bot detection

```js
// Ẩn navigator.webdriver flag
args: ['--disable-blink-features=AutomationControlled']

// Header giả user thật từ Việt Nam
extraHTTPHeaders: { 'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8' }
```

### 5.3 Report pipeline 3 tầng

```
Playwright JSON → scripts/dashboard.js → playwright-report/dashboard.html
Playwright HTML → playwright-report/index.html   (built-in report đẹp)
JUnit XML       → test-results/junit.xml          (CI/CD: Jenkins, GH Actions)
```

### 5.4 Timeout phân tầng

```
SHORT  =  5.000ms → Hiện thông báo, đóng popup
MEDIUM = 15.000ms → Click, fill, assert thông thường
LONG   = 30.000ms → Load trang, gọi API
LAZY   =  8.000ms → Chờ lazy load
```

---

## 6. Test Coverage & Metrics

### 6.1 Phân loại test

```
Test Level:      System Testing (toàn bộ hệ thống qua UI)
Test Type:       Functional + Security (cơ bản)
Testing Approach: Black-box (không thấy source code website)
Automation Tool: Playwright E2E
```

### 6.2 Functional Coverage

```
Feature          │ TCs │ Happy Path │ Negative │ Edge Case │ Security
─────────────────┼─────┼────────────┼──────────┼───────────┼─────────
Tìm kiếm         │  8  │     3      │    3     │     0     │    2
Lọc sản phẩm     │  8  │     5      │    2     │     1     │    0
Sắp xếp          │  6  │     4      │    0     │     2     │    0
Chi tiết SP      │  8  │     5      │    1     │     2     │    0
Giỏ hàng         │  9  │     6      │    2     │     1     │    0
─────────────────┼─────┼────────────┼──────────┼───────────┼─────────
TỔNG             │ 39  │    23      │    8     │     6     │    2
```

### 6.3 Coverage levels của State Transition

```
0-switch coverage: Test mỗi transition 1 lần
1-switch coverage: Test cặp transition liên tiếp (A→B→C)

Project đạt: 0-switch coverage
Cải thiện:   Thêm test case SL=1 → nhấn giảm → giỏ trống (1-switch)
```

---

## 7. Điểm mạnh & điểm cần cải thiện

### 7.1 Điểm mạnh

| # | Điểm mạnh | Lý do quan trọng |
|---|-----------|-----------------|
| 1 | POM đúng chuẩn — Page class tách biệt khỏi test | Dễ maintain khi UI thay đổi |
| 2 | Multi-selector locator — chống vỡ khi CSS đổi | Tăng độ bền test |
| 3 | `findSafe()` trả `null` thay vì throw | Test không crash khi UI bất ngờ thay đổi |
| 4 | Pure functions trong helpers.js | Dễ unit test độc lập |
| 5 | Security testing (XSS, SQLi) | Vượt ngoài mục tiêu functional test |
| 6 | Global setup/teardown + custom dashboard | Hệ thống reporting đầy đủ |
| 7 | `workers: 1` — tuần tự | Tránh xung đột session giỏ hàng |
| 8 | Graceful skip pattern | Không fail giả khi điều kiện tiên quyết thiếu |

### 7.2 Điểm cần cải thiện

| # | Vấn đề | Gợi ý sửa |
|---|--------|-----------|
| 1 | Không có test isolation giỏ hàng — TC_CART_002 phụ thuộc state trước | Thêm `afterEach` gọi `clearCart()` |
| 2 | Còn dùng `page.waitForTimeout` ở vài chỗ | Thay bằng `expect(locator).toBeVisible()` |
| 3 | `SORT_LABELS` hardcode text tiếng Việt trong test file | Chuyển vào `constants.js` |
| 4 | `test-data/products.json` tồn tại nhưng chưa được import | Dùng fixtures để tránh hardcode |
| 5 | BVA chưa test ranh giới `min-1`, `max+1` của khoảng giá | Thêm TC cho giá trị biên |
| 6 | `clearCart()` dùng while loop — có thể infinite nếu xóa thất bại | Thêm giới hạn iteration |

---

## 8. Câu hỏi cô có thể hỏi

### Nhóm 1 — Lý thuyết cơ bản

1. Phân biệt **Verification** và **Validation**
2. **V-Model** — project này nằm ở tầng nào?
3. Phân biệt **Error / Fault / Failure** — cho ví dụ từ project
4. **Test Oracle** là gì? Project này dùng oracle nào?
5. Phân biệt **Static testing** và **Dynamic testing**
6. **Regression testing** là gì? Khi nào cần chạy lại toàn bộ suite?

### Nhóm 2 — Kỹ thuật thiết kế test case

7. Vẽ **Equivalence Partition** cho ô tìm kiếm với đầy đủ các phân vùng
8. Vẽ **State Transition Diagram** cho giỏ hàng
9. Viết **Decision Table** đầy đủ cho filter (brand + price)
10. Tại sao TC_FILTER_008 chấp nhận 3 expected outcome khác nhau?
11. BVA cho khoảng giá 5-10tr — còn thiếu test case nào?
12. Phân biệt **0-switch** và **1-switch coverage**. Project đạt mức nào?

### Nhóm 3 — Automation & Tool

13. **POM** giải quyết vấn đề gì trong maintainability?
14. Tại sao dùng `networkidle` thay vì `load` hay `domcontentloaded`?
15. **Retry mechanism** trong config xử lý vấn đề gì? Khi nào dùng?
16. `findSafe()` vs `locator().waitFor()` — khác nhau ra sao?
17. Giải thích cơ chế **multi-selector** chống DOM thay đổi
18. **Anti-bot flag** `--disable-blink-features=AutomationControlled` làm gì?

### Nhóm 4 — Đọc hiểu code

19. TC_SEARCH_007 detect XSS bằng cơ chế nào?
20. `clearCart()` dùng vòng lặp `while` — tại sao không dùng `for`?
21. `extractPrice("15.990.000 ₫")` trả về gì? Giải thích regex `/[^\d]/g`
22. Tại sao `workers: 1` — song song hóa test có vấn đề gì với giỏ hàng?
23. `test.skip()` dùng trong trường hợp nào? Khác `test.fixme()` ra sao?
24. `page.on('dialog', ...)` trong TC_SEARCH_007 hoạt động như thế nào?

### Nhóm 5 — Phân tích & Cải tiến

25. Project còn thiếu test case quan trọng nào? Kể ít nhất 3
26. Vấn đề **test isolation** trong `05-cart.spec.js` là gì? Cách fix?
27. Nếu website thêm bước **xác nhận OTP** trước thanh toán — cần thêm test gì?
28. Làm sao đo **performance** trong Playwright? (Core Web Vitals)
29. **Accessibility testing** — project có test không? Nên thêm gì?
30. `response.status()` trong TC_DETAIL_002 test gì? Tại sao cần thiết?

---

## 9. Các khái niệm cần nắm chắc

### 9.1 Kỹ thuật thiết kế

| Kỹ thuật | Dùng khi | Ví dụ trong project |
|----------|----------|---------------------|
| Equivalence Partitioning | Miền đầu vào rộng, chia được vùng | Ô tìm kiếm |
| Boundary Value Analysis | Cần test ranh giới phân vùng | Khoảng giá filter |
| Decision Table | Nhiều điều kiện kết hợp | Filter brand + price |
| State Transition | Hệ thống có trạng thái | Giỏ hàng, biến thể SP |
| Combinatorial/Pairwise | Nhiều tham số, giảm tổ hợp | Sort × Page × Filter |

### 9.2 Khái niệm automation

| Khái niệm | Định nghĩa ngắn |
|-----------|-----------------|
| Page Object Model (POM) | Tách locator/action vào class riêng — tăng reuse, dễ maintain |
| Flaky test | Test khi pass khi fail không có lý do xác định |
| Test isolation | Mỗi test độc lập, không phụ thuộc vào kết quả test khác |
| Black-box testing | Test qua UI/API, không cần biết implementation bên trong |
| Regression testing | Chạy lại test sau thay đổi để phát hiện lỗi mới |
| Test oracle | Cơ sở để xác định kết quả đúng/sai (expected output) |

### 9.3 Phân cấp testing

```
Unit Test       → Test từng hàm riêng lẻ (không có trong project này)
Integration Test → Test kết hợp components
System Test     → Test toàn bộ hệ thống qua UI ← PROJECT NÀY
Acceptance Test → Test theo yêu cầu người dùng cuối
```

### 9.4 Phân loại test type

```
Functional Testing    → Test chức năng đúng không (search, filter, cart)
Non-functional:
  Performance         → Tốc độ phản hồi (chưa có trong project)
  Security            → XSS, SQLi (TC007, TC008)
  Accessibility       → Screen reader, ARIA (chưa có)
  Usability           → UX (manual, không tự động hóa được hoàn toàn)
```

### 9.5 Verification vs Validation

```
Verification: "Xây đúng không?" → Review code, static analysis
              Are we building the product RIGHT?

Validation:   "Xây đúng thứ không?" → Test với user, acceptance test
              Are we building the RIGHT product?

Project này: Dynamic Validation — chạy test trên website thật
```

---

---

## 10. Gợi ý trả lời chi tiết 30 câu hỏi

---

### Nhóm 1 — Lý thuyết cơ bản

**Q1. Phân biệt Verification và Validation**

> **Verification** — "Xây đúng cách không?" — kiểm tra sản phẩm có tuân theo đặc tả/thiết kế không. Thực hiện bằng: review code, static analysis, inspection. Không cần chạy phần mềm.
>
> **Validation** — "Xây đúng thứ không?" — kiểm tra sản phẩm có đáp ứng nhu cầu thực tế của người dùng không. Thực hiện bằng: chạy test, demo với khách hàng.
>
> **Project này:** Dynamic Validation — chạy Playwright test trên website thật để kiểm tra chức năng có đúng với yêu cầu người dùng cuối không.

---

**Q2. V-Model — project này nằm ở tầng nào?**

```
Requirements Analysis  ←──────────────→  Acceptance Testing
System Design          ←─────────────→   System Testing  ← PROJECT NÀY
Architecture Design    ←────────────→    Integration Testing
Module Design          ←───────────→     Unit Testing
           Coding
```

> Project nằm ở tầng **System Testing** — kiểm tra toàn bộ hệ thống qua UI, đối chiếu với System Design (đặc tả chức năng tìm kiếm, lọc, giỏ hàng).

---

**Q3. Phân biệt Error / Fault / Failure — ví dụ từ project**

| Khái niệm | Định nghĩa | Ví dụ từ project |
|-----------|-----------|-----------------|
| **Error** | Hành động sai của con người (lập trình viên) | Dev quên encode từ khóa tiếng Việt khi gắn vào URL |
| **Fault/Bug** | Lỗi trong code (kết quả của Error) | Hàm `searchFor()` không gọi `encodeURIComponent()` |
| **Failure** | Hệ thống hoạt động sai khi chạy | TC002 fail: URL chứa ký tự lạ, không tải được trang |

---

**Q4. Test Oracle là gì? Project này dùng oracle nào?**

> **Test Oracle** là cơ sở/nguồn để xác định **expected output** — biết kết quả nào là đúng.
>
> **Các loại oracle:**
> - Specification oracle: dựa vào đặc tả (SRS)
> - Gold standard: so sánh với phiên bản đã được xác nhận
> - Heuristic oracle: kinh nghiệm + logic
> - Statistical oracle: xác suất thống kê
>
> **Project dùng:** Heuristic oracle — dựa vào logic kinh nghiệm:
> - `count > 0` → có kết quả là đúng
> - `isSortedAscending(prices)` → giá tăng dần là đúng
> - `alertAppeared === false` → không có XSS là đúng

---

**Q5. Phân biệt Static testing và Dynamic testing**

| | Static Testing | Dynamic Testing |
|--|----------------|-----------------|
| **Định nghĩa** | Kiểm tra mà KHÔNG chạy code | Kiểm tra bằng cách CHẠY code |
| **Kỹ thuật** | Code review, inspection, walkthrough, static analysis | Unit test, integration test, E2E test |
| **Tìm được** | Coding standard violations, unreachable code, security vulnerabilities | Runtime errors, functional defects, performance issues |
| **Project này** | Không có (chỉ có dynamic) | Toàn bộ 39 TCs |

---

**Q6. Regression testing là gì? Khi nào cần chạy lại?**

> **Regression testing** — chạy lại các test đã pass trước đó sau khi có thay đổi code, nhằm đảm bảo thay đổi mới **không phá vỡ** chức năng cũ.
>
> **Khi nào chạy:**
> - Sau mỗi deploy lên production
> - Sau khi fix bug (tránh fix tạo bug mới)
> - Sau khi thêm tính năng mới
> - Sau khi nâng cấp thư viện/dependency
>
> **Project này:** Chạy `npm test` sau mỗi lần CellphoneS deploy = regression test suite.

---

### Nhóm 2 — Kỹ thuật thiết kế test case

**Q7. Vẽ Equivalence Partition cho ô tìm kiếm**

```
┌────────────────────────────────────────────────────────────────┐
│                    MIỀN ĐẦU VÀO: Ô TÌM KIẾM                   │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│  VALID       │  INVALID     │  BOUNDARY    │  SPECIAL          │
│  (có KQ)     │  (không KQ)  │  (biên)      │  (bảo mật)        │
├──────────────┼──────────────┼──────────────┼───────────────────┤
│ "iPhone 15"  │ "abcxyz999"  │ "" (rỗng)    │ XSS payload       │
│ "điện thoại" │              │ "   " (space)│ SQL injection     │
│ "sam" (ngắn) │              │              │                   │
├──────────────┼──────────────┼──────────────┼───────────────────┤
│ TC001,002,   │ TC004        │ TC005, TC006 │ TC007, TC008      │
│ TC003        │              │              │                   │
└──────────────┴──────────────┴──────────────┴───────────────────┘

Tại sao 1 đại diện/vùng:
  Giả sử "iPhone 15" pass → "Samsung A15" cũng pass (cùng phân vùng VALID)
  → Không cần test thêm, tiết kiệm thời gian mà vẫn bao phủ đủ
```

---

**Q8. Vẽ State Transition Diagram cho giỏ hàng**

```
                      ┌──────────────────────────┐
                      │       GIỎ TRỐNG          │
                      │  (emptyMessage visible)   │
                      └──────────────────────────┘
                         │               ↑
              [Thêm SP]  │               │ [Xóa tất cả / qty→0]
                         ↓               │
                      ┌──────────────────────────┐
                      │     GIỎ CÓ SẢN PHẨM     │
                      │    (cartItems.count > 0)  │
                      └──────────────────────────┘
                         │    ↑       │    ↑
              [Click (+)] │    │       │    │ [Click (-), qty>1]
                         ↓    │       ↓    │
                      ┌───────────┐ ┌───────────┐
                      │  qty + 1  │ │  qty - 1  │
                      │total tăng │ │total giảm │
                      └───────────┘ └───────────┘
```

**Bảng chuyển trạng thái đầy đủ:**

```
State        │ Event             │ Next State    │ Output
─────────────┼───────────────────┼───────────────┼─────────────────────
Giỏ trống    │ Vào /cart         │ Giỏ trống     │ Hiện "Giỏ trống"
Giỏ trống    │ Thêm SP           │ Giỏ có SP     │ Badge +1, toast
Giỏ có SP    │ Click (+)         │ Giỏ có SP     │ qty+1, total tăng
Giỏ có SP    │ Click (-) qty>1   │ Giỏ có SP     │ qty-1, total giảm
Giỏ có SP    │ Click (-) qty=1   │ Giỏ trống     │ SP xóa, "Giỏ trống"
Giỏ có SP    │ Xóa 1 SP (còn SP) │ Giỏ có SP     │ count-1
Giỏ có SP    │ Xóa SP cuối cùng  │ Giỏ trống     │ Hiện "Giỏ trống"
Giỏ có SP    │ Click "Đặt hàng"  │ Trang checkout│ Navigate /checkout
```

---

**Q9. Viết Decision Table đầy đủ cho filter**

```
Conditions         │ R1 │ R2 │ R3 │ R4 │ R5 │ R6 │ R7 │ R8
───────────────────┼────┼────┼────┼────┼────┼────┼────┼────
Brand = Apple      │ Y  │ Y  │ Y  │ Y  │ N  │ N  │ N  │ N
Price range valid  │ Y  │ Y  │ N  │ N  │ Y  │ Y  │ N  │ N
Price has result   │ Y  │ N  │ -  │ -  │ Y  │ N  │ -  │ -
───────────────────┼────┼────┼────┼────┼────┼────┼────┼────
Actions
Hiện SP Apple+gia  │ ✓  │    │    │    │    │    │    │
Hiện SP Apple      │    │ ✓  │    │    │    │    │    │
Hiện SP theo giá   │    │    │    │    │ ✓  │    │    │
Hiện thông báo     │    │    │    │ ✓  │    │    │    │
  "Không có SP"    │    │    │ ✓  │    │    │ ✓  │    │
Hiện tất cả SP     │    │    │    │    │    │    │    │ ✓

Lưu ý: Project test 6/8 rules (bỏ qua R7, R8 — không có filter)
```

---

**Q10. Tại sao TC_FILTER_008 chấp nhận 3 expected outcome?**

> Đây là **"multiple valid outcomes"** — không phải don't care. Khi user nhập min > max (giá ngược), có nhiều cách xử lý hợp lệ về UX:
>
> 1. **Hiện thông báo lỗi** (`hasError`) — UX tốt, rõ ràng
> 2. **Tự hoán đổi min/max** (`autoSwapped`) — UX tiện lợi
> 3. **Không có kết quả** (`noResult`) — xử lý im lặng
>
> Tất cả 3 cách đều "đúng" theo góc nhìn khác nhau. Test chỉ cần đảm bảo **không crash** và **có xử lý**:
> ```js
> const handled = hasError || autoSwapped || noResult;
> expect(handled).toBe(true); // Ít nhất 1 trong 3 phải đúng
> ```

---

**Q11. BVA cho khoảng giá 5-10tr — còn thiếu test case nào?**

```
Đã có (project test):
  ✓ 5.000.000 (min) — TC_FILTER_003
  ✓ 10.000.000 (max) — TC_FILTER_003
  ✓ Giá ngược min > max — TC_FILTER_008

Còn thiếu (cần thêm):
  ✗ 4.999.999 (min - 1) → SP KHÔNG được hiện
  ✗ 5.000.001 (min + 1) → SP vẫn được hiện
  ✗ 9.999.999 (max - 1) → SP vẫn được hiện
  ✗ 10.000.001 (max + 1) → SP KHÔNG được hiện

→ Project đang test EP (đại diện vùng), chưa đủ BVA strict
```

---

**Q12. Phân biệt 0-switch và 1-switch coverage**

> **0-switch coverage** (Transition coverage): Test mỗi transition ít nhất 1 lần. Đủ để verify mọi "đường đi" đơn lẻ hoạt động.
>
> **1-switch coverage** (Sneak path): Test mọi **cặp transition liên tiếp** (A→B→C). Phát hiện lỗi xảy ra khi **kết hợp** các bước.
>
> **Project đạt:** 0-switch — mỗi transition được test riêng lẻ
>
> **Ví dụ thiếu 1-switch:**
> ```
> Giỏ trống → [Thêm SP] → Giỏ có SP → [Click(-) qty=1] → Giỏ trống
>                                    ↑
>                     Cặp transition này chưa được test liền mạch
> ```

---

### Nhóm 3 — Automation & Tool

**Q13. POM giải quyết vấn đề gì trong maintainability?**

> **Vấn đề không có POM:**
> - Selector bị lặp lại nhiều nơi → đổi 1 selector phải sửa nhiều file
> - Test logic trộn lẫn với UI interaction → khó đọc, khó debug
> - Không reuse được giữa các test
>
> **POM giải quyết:**
> - **Single source of truth** cho mọi selector → đổi CSS class chỉ sửa 1 file
> - **Separation of Concerns** — test file chỉ chứa logic, Page file chứa UI interaction
> - **Reusability** — `cartPage.addToCart()` dùng được ở nhiều spec
>
> **Nguyên tắc trong project:**
> - Locator → định nghĩa trong Page class (getter)
> - Action → method trong Page class
> - Assertion → viết trong test file

---

**Q14. Tại sao dùng `networkidle` thay vì `load` hay `domcontentloaded`?**

```
domcontentloaded → HTML parse xong, CSS/JS chưa chắc đã load
load             → Tất cả resource (img, css, js) đã load xong
networkidle      → Không còn request nào đang chạy (≤2 req trong 500ms)

Timeline thực tế của CellphoneS:
  0ms    → domcontentloaded fired
  200ms  → load fired (HTML, CSS, JS xong)
  800ms  → AJAX call lấy danh sách SP xong
  1200ms → networkidle (không còn request)

→ Dùng load: test chạy ngay 200ms nhưng SP chưa có
→ Dùng networkidle: chờ đến khi SP thực sự xuất hiện
```

---

**Q15. Retry mechanism xử lý vấn đề gì? Khi nào dùng?**

> **Vấn đề:** Flaky tests — test fail vì lý do ngẫu nhiên (network chậm, server lag, animation chưa xong) chứ không phải do bug thật.
>
> **Config trong project:**
> ```js
> retries: IS_CI ? 2 : 1  // CI retry 2 lần, local retry 1 lần
> ```
>
> **Khi dùng retry:**
> - Test trên môi trường không ổn định (staging, CI)
> - Test tương tác với external service (network, AJAX)
>
> **Khi KHÔNG nên dùng retry:**
> - Test fail do bug logic — retry chỉ che giấu vấn đề
> - Unit test thuần — không nên flaky
>
> **Nhược điểm:** Retry tăng thời gian chạy và có thể che giấu intermittent bug thật.

---

**Q16. `findSafe()` vs `locator().waitFor()` — khác nhau ra sao?**

```js
// locator().waitFor() — THROW ERROR nếu không tìm thấy
await page.locator('.popup').waitFor({ state: 'visible', timeout: 5000 });
// → Nếu popup không xuất hiện: TimeoutError, test FAIL

// findSafe() — trả NULL nếu không tìm thấy
const popup = await findSafe('.popup', 5000);
if (popup) { await popup.click(); }
// → Nếu popup không xuất hiện: null, test TIẾP TỤC

// Dùng khi nào:
// waitFor() → Element BẮT BUỘC phải có (assertion quan trọng)
// findSafe() → Element CÓ THỂ có hoặc không (optional UI element)

// Ví dụ project: dismissAllPopups dùng try-catch tương tự findSafe
// vì popup có thể không xuất hiện trên mọi page load
```

---

**Q17. Giải thích cơ chế multi-selector chống DOM thay đổi**

> **Vấn đề:** Website thay đổi CSS class khi deploy → test vỡ
>
> **Giải pháp multi-selector:**
> ```js
> // Playwright thử từng selector theo thứ tự
> // Selector nào match đầu tiên → dùng selector đó
> page.locator([
>   '.cart-item',           // Thử trước
>   '[class*="cart-product"]', // Thử nếu trên fail
>   '[class*="cart-row"]',     // Thử tiếp
>   '.checkout-product-item',  // Fallback cuối
> ].join(', '))
> ```
>
> **Nguyên lý:** CSS selector list — browser/Playwright dùng selector nào match trước.
>
> **Ưu tiên selector bền vững:**
> - `[aria-label]` > `[name]` > `.specific-class` > `[class*="wildcard"]` > `:has-text()`

---

**Q18. Anti-bot flag `--disable-blink-features=AutomationControlled` làm gì?**

> **Vấn đề:** Chromium khi chạy bởi automation tool tự động set `navigator.webdriver = true`. Website có thể detect và block.
>
> **Flag này:** Ẩn `navigator.webdriver` flag → browser trông giống user thật.
>
> **Kết hợp với:**
> ```js
> extraHTTPHeaders: { 'Accept-Language': 'vi-VN,...' }
> // → Request header giống browser thật của user Việt Nam
> ```
>
> **Tại sao cần:** CellphoneS dùng anti-bot protection → không có flag này có thể bị block hoặc hiện CAPTCHA.

---

### Nhóm 4 — Đọc hiểu code

**Q19. TC_SEARCH_007 detect XSS bằng cơ chế nào?**

> Dùng **3 lớp bảo vệ**:
>
> **Lớp 1 — Event listener trước khi submit:**
> ```js
> page.on('dialog', async (dialog) => {
>   alertAppeared = true; // Ghi nhận có alert xuất hiện
>   await dialog.dismiss(); // Đóng để test không bị block
> });
> ```
> → Detect `alert()`, `confirm()`, `prompt()` từ XSS
>
> **Lớp 2 — Sau khi submit, check trang không crash:**
> ```js
> expect(page.locator('body')).toBeVisible();
> ```
>
> **Lớp 3 — Check tag `<script>` không render thành HTML thật:**
> ```js
> expect(bodyText?.includes('<script>')).toBe(false);
> // Nếu XSS bị encode đúng: hiển thị "&lt;script&gt;" không phải "<script>"
> ```

---

**Q20. `clearCart()` dùng while loop — tại sao không dùng for?**

```js
async clearCart() {
  let count = await this.getItemCount(); // Lấy số SP hiện tại

  while (count > 0) {
    await this.deleteItem(0); // Luôn xóa item đầu tiên (index 0)
    await this.page.waitForTimeout(500);
    count = await this.getItemCount(); // Đếm lại sau khi xóa
  }
}
```

> **Tại sao KHÔNG dùng for:**
> ```js
> // SAIIII — for loop dùng count ban đầu, nhưng sau mỗi xóa DOM re-render
> for (let i = 0; i < count; i++) {
>   await this.deleteItem(i); // i=1 có thể không tồn tại sau khi xóa i=0
> }
> ```
>
> **Tại sao while đúng:**
> - Mỗi lần lặp: **đếm lại thực tế** từ DOM
> - Luôn xóa **index 0** — sau khi xóa, item cũ index 1 trở thành index 0 mới
> - Dừng khi count thực sự = 0

---

**Q21. `extractPrice("15.990.000 ₫")` trả về gì? Giải thích regex**

```js
function extractPrice(priceText) {
  const cleaned = priceText.replace(/[^\d]/g, '');
  return parseInt(cleaned, 10) || 0;
}

// Bước 1: replace(/[^\d]/g, '')
//   [^\d]  = ký tự KHÔNG phải chữ số (0-9)
//   g      = global flag — thay tất cả, không chỉ ký tự đầu
//   ''     = thay bằng chuỗi rỗng (xóa đi)
//
//   "15.990.000 ₫"
//   → Xóa '.', ' ', '₫'
//   → "15990000"
//
// Bước 2: parseInt("15990000", 10)
//   → 15990000 (số nguyên, hệ 10)
//
// || 0 → Trả 0 nếu parseInt NaN (input rỗng hoặc không có số)

// Test:
extractPrice("15.990.000 ₫") // → 15990000
extractPrice("15,990,000")   // → 15990000
extractPrice("giảm 20%")     // → 20 (chỉ lấy được số)
extractPrice("")              // → 0
```

---

**Q22. Tại sao `workers: 1` — song song hóa có vấn đề gì với giỏ hàng?**

> **Vấn đề khi `workers > 1` (chạy song song):**
>
> ```
> Worker 1: TC_CART_002 → Thêm Samsung A15 vào giỏ
> Worker 2: TC_CART_001 → Kiểm tra giỏ trống
>                         ↑ FAIL vì Worker 1 đã thêm SP!
> ```
>
> **Nguyên nhân:** Cả 2 worker dùng cùng **browser session / cookie** → cùng giỏ hàng.
>
> **Giải pháp `workers: 1`:** Chạy tuần tự — test này xong mới đến test khác.
>
> **Giải pháp thay thế tốt hơn:**
> - Dùng **independent browser context** mỗi test (`browser.newContext()`)
> - Hoặc `test.use({ storageState: 'empty' })` để reset state
> - Cho phép `workers > 1` mà không conflict

---

**Q23. `test.skip()` dùng khi nào? Khác `test.fixme()` ra sao?**

```js
// test.skip() — Bỏ qua test có ĐIỀU KIỆN hợp lệ
// Dùng khi: feature không áp dụng cho tình huống này
if (!btnVisible) {
  test.skip(); // Không có nút tăng SL → không thể test → skip là đúng
}

// test.fixme() — Đánh dấu test có BUG BIẾT TRƯỚC, chạy nhưng expect fail
test.fixme('TC_SORT_002', async () => {
  // Website đang có bug sort giảm dần → đánh dấu để nhớ fix
});

// So sánh:
// skip()   → Test bị BỎ QUA hoàn toàn, không tốn thời gian
// fixme()  → Test VẪN CHẠY nhưng expected to fail (không báo error)
// only()   → Chỉ chạy test này (debug mode)
// slow()   → Báo hiệu test chậm, tăng timeout tự động
```

---

**Q24. `page.on('dialog', ...)` hoạt động như thế nào?**

> **Cơ chế Event Listener trong Playwright:**
>
> `page.on('dialog', handler)` đăng ký một **event listener** — hàm callback được gọi **tự động** mỗi khi trình duyệt hiện dialog (`alert`, `confirm`, `prompt`, `beforeunload`).
>
> ```js
> // Nếu không có listener → Playwright auto-dismiss dialog
> // Nếu có listener → Handler được gọi, phải dismiss/accept thủ công
>
> page.on('dialog', async (dialog) => {
>   console.log(dialog.type());    // 'alert', 'confirm', 'prompt'
>   console.log(dialog.message()); // Nội dung dialog
>   await dialog.dismiss();        // Nhấn Cancel/OK để đóng
>   // await dialog.accept();      // Nhấn OK với confirm/prompt
> });
> ```
>
> **Trong TC007:** listener được đăng ký TRƯỚC khi submit XSS → nếu `alert()` bị kích hoạt, listener bắt được ngay lập tức → `alertAppeared = true`.

---

### Nhóm 5 — Phân tích & Cải tiến

**Q25. Project còn thiếu test case quan trọng nào? (ít nhất 3)**

> **1. Phân trang (Pagination):**
> - Chuyển trang 1→2→3 → SP không lặp lại
> - Trang cuối → không có nút "Next"
> - Nhảy trực tiếp đến trang N → hiện đúng SP
>
> **2. Giỏ hàng — edge cases:**
> - Thêm cùng SP 2 lần → SL tăng lên 2 (không tạo 2 dòng riêng)
> - Số lượng tối đa → không thể tăng thêm (nút + bị disable)
> - Giảm SL từ 1 → 0 → giỏ trống ngay
>
> **3. Tìm kiếm nâng cao:**
> - Từ khóa 500 ký tự (max length) → không crash
> - Tìm kiếm bằng số model (`A15`, `15 Pro Max`) → đúng kết quả
>
> **4. Sản phẩm hết hàng:**
> - `PRODUCT_URLS.OUT_OF_STOCK = ''` — chưa được test
> - Nút "Thêm vào giỏ" phải disabled → không thể thêm
>
> **5. URL không tồn tại:**
> - `PRODUCT_URLS.NOT_FOUND` đã định nghĩa nhưng không có test case → cần test 404 page

---

**Q26. Vấn đề test isolation trong `05-cart.spec.js` là gì? Cách fix?**

> **Vấn đề hiện tại:**
> ```
> TC_CART_001: Vào giỏ → giỏ trống → PASS
> TC_CART_002: Thêm SP → kiểm tra → PASS
> TC_CART_003: Lấy tên SP trong giỏ → dùng SP từ TC_CART_002 → FRAGILE
>
> Nếu chạy chỉ TC_CART_003 → FAIL vì giỏ trống
> ```
>
> **Nguyên nhân:** Tests phụ thuộc vào **thứ tự chạy** và **shared state** (giỏ hàng).
>
> **Cách fix — thêm `beforeEach` reset:**
> ```js
> test.beforeEach(async ({ page }) => {
>   // Xóa giỏ hàng trước mỗi test
>   const cart = await openCartPage(page);
>   await cart.clearCart();
> });
>
> // Và mỗi test tự thêm SP nếu cần
> test('TC_CART_003 | ...', async ({ page }) => {
>   await addProductToCart(page); // Tự chuẩn bị data
>   // ...
> });
> ```
>
> **Nguyên tắc:** Mỗi test phải **tự chuẩn bị** (Arrange) và **tự dọn dẹp** (Teardown) state của mình.

---

**Q27. Nếu website thêm bước xác nhận OTP — cần thêm test gì?**

> **Các test case cần thêm:**
>
> ```
> TC_OTP_001: OTP hợp lệ (6 số đúng) → thanh toán thành công
> TC_OTP_002: OTP sai → hiện thông báo lỗi, không cho tiếp tục
> TC_OTP_003: OTP hết hạn (sau 5 phút) → yêu cầu gửi lại
> TC_OTP_004: Click "Gửi lại OTP" → OTP mới được gửi
> TC_OTP_005: Nhập OTP rỗng → validation error
> TC_OTP_006: Nhập OTP 3 lần sai → tài khoản bị khóa tạm
> ```
>
> **Thách thức automation:**
> - OTP thật gửi qua SMS → cần **mock/intercept** API
> - Dùng `page.route()` của Playwright để intercept request:
> ```js
> await page.route('**/api/verify-otp', route => {
>   route.fulfill({ body: JSON.stringify({ success: true }) });
> });
> ```
> - Hoặc dùng **test account** với OTP cố định trong môi trường staging

---

**Q28. Làm sao đo performance trong Playwright?**

> **Cách 1: Navigation Timing API**
> ```js
> const timing = await page.evaluate(() => {
>   const t = performance.timing;
>   return {
>     ttfb: t.responseStart - t.navigationStart,     // Time to First Byte
>     domLoad: t.domContentLoadedEventEnd - t.navigationStart,
>     fullLoad: t.loadEventEnd - t.navigationStart,
>   };
> });
> expect(timing.ttfb).toBeLessThan(500);  // TTFB < 500ms
> ```
>
> **Cách 2: Core Web Vitals với Lighthouse**
> ```js
> // Kết hợp Playwright + Lighthouse
> const { lhr } = await lighthouse(page.url(), { port });
> expect(lhr.categories.performance.score).toBeGreaterThan(0.8);
> ```
>
> **Cách 3: Request timing**
> ```js
> page.on('response', response => {
>   console.log(response.url(), response.timing().responseEnd);
> });
> ```
>
> **Project hiện tại:** Chưa có performance test — chỉ functional test.

---

**Q29. Accessibility testing — project có test không? Nên thêm gì?**

> **Hiện tại:** Không có accessibility test.
>
> **Nên thêm với `@axe-core/playwright`:**
> ```js
> import { checkA11y } from 'axe-playwright';
>
> test('Trang chủ không có lỗi accessibility', async ({ page }) => {
>   await homePage.open();
>   await checkA11y(page, null, {
>     detailedReport: true,
>     // WCAG 2.1 Level AA
>   });
> });
> ```
>
> **Các lỗi accessibility hay gặp trên e-commerce:**
> - Ảnh SP không có `alt` text → screen reader không đọc được
> - Nút icon (giỏ hàng, tìm kiếm) không có `aria-label`
> - Form input không có `label` liên kết
> - Contrast ratio text/background không đủ (WCAG 4.5:1)
> - Không thể navigate bằng bàn phím (Tab key)

---

**Q30. `response.status()` trong TC_DETAIL_002 test gì? Tại sao cần thiết?**

```js
// TC_DETAIL_002 — Kiểm tra ảnh chính sản phẩm
const imgSrc = await detailPage.getMainImageSrc();
expect(imgSrc).toMatch(/https?:\/\//);  // Bước 1: URL hợp lệ

const response = await page.request.get(imgSrc);
expect(response.status()).toBe(200);    // Bước 2: Ảnh thực sự load được
```

> **Tại sao cần bước 2?**
>
> Chỉ check `imgSrc` có URL → chưa đủ. Ảnh có thể:
> - URL hợp lệ nhưng file đã bị xóa → **404 Not Found**
> - URL hợp lệ nhưng server lỗi → **500 Internal Server Error**
> - URL hợp lệ nhưng bị redirect sai → **302 nhưng target lỗi**
>
> `page.request.get(imgSrc)` = gửi thực sự 1 HTTP GET request và check status code.
>
> **Ý nghĩa:** Đảm bảo ảnh **thực sự tải được** chứ không chỉ "có URL trông hợp lệ".
> Đây là bước kiểm tra **integration** giữa frontend và CDN/image server.

---

*Tài liệu tham khảo: ISTQB Foundation Level Syllabus v4.0, Playwright Documentation*
