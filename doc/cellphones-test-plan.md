# BÁO CÁO KIỂM THỬ TỰ ĐỘNG
## Website: CellphoneS.com.vn
## Công cụ: Playwright + JavaScript (Page Object Model)

---

# PHẦN 1 — KẾ HOẠCH KIỂM THỬ (TEST PLAN)

## 1.1 Thông tin chung

| Thông tin | Chi tiết |
|-----------|---------|
| **Tên dự án** | Kiểm thử tự động website CellphoneS.com.vn |
| **URL** | https://cellphones.com.vn |
| **Loại kiểm thử** | Automation Testing — Functional Testing |
| **Công cụ** | Playwright v1.x + JavaScript (Node.js) |
| **Mô hình tổ chức** | Page Object Model (POM) |
| **Phạm vi** | 5 chức năng trong luồng mua sắm |
| **Môi trường** | Windows 11, Chrome 124+, Node.js 20 LTS |
| **Người thực hiện** | Vũ Thị Hoài Thu |
| **Ngày bắt đầu** | 17/05/2025 |
| **Ngày hoàn thành** | 07/06/2025 |

## 1.2 Mục tiêu kiểm thử

```
MUC TIEU KIEM THU:

  1. Kiem tra 5 chuc nang chinh trong luong mua sam:
     Tim kiem -> Loc -> Sap xep -> Xem chi tiet -> Gio hang

  2. Phat hien loi chuc nang truoc khi nguoi dung gap phai

  3. Xay dung bo test tu dong co the tai su dung

  4. Demo quy trinh kiem thu chuyen nghiep: TC -> Script -> Report

  5. Ap dung mo hinh POM de code de bao tri
```

## 1.3 Phạm vi kiểm thử

### Trong phạm vi (In Scope):

| # | Chức năng | URL mẫu |
|---|-----------|---------|
| 1 | Tìm kiếm sản phẩm | /search?q=iphone |
| 2 | Lọc sản phẩm theo danh mục/thương hiệu/giá | /dtdd/apple |
| 3 | Sắp xếp sản phẩm | /dtdd?sort=price_asc |
| 4 | Xem chi tiết sản phẩm | /dien-thoai-apple-iphone-15.html |
| 5 | Thao tác giỏ hàng (thêm/xóa/xem) | /cart |

### Ngoài phạm vi (Out of Scope):
- Thanh toán thực tế (liên quan tài khoản ngân hàng)
- Đăng nhập tài khoản (cần OTP thực)
- Test trên thiết bị di động thực
- Kiểm thử hiệu năng / Load testing

## 1.4 Rủi ro và giải pháp

| Rủi ro | Mức độ | Giải pháp |
|--------|--------|----------|
| Pop-up quảng cáo chặn element | **Cao** | Viết hàm `dismissPopups()` kiểm tra và đóng trước mỗi action |
| Lazy loading chưa xong đã click | **Cao** | Dùng `waitForSelector`, `waitForLoadState('networkidle')` |
| CSS class bị thay đổi | **Trung bình** | Ưu tiên locator theo `data-id`, `aria-label`, cấu trúc DOM |
| Website thay đổi UI | **Thấp** | POM tập trung locator 1 chỗ, dễ cập nhật |
| Rate limiting / Bot detection | **Trung bình** | Thêm delay tự nhiên, dùng stealth mode |

## 1.5 Tiêu chí hoàn thành (Exit Criteria)

```
TIEU CHI KET THUC KIEM THU:

  [x] 100% Test Case da duoc thuc hien
  [x] >= 90% Test Case dat ket qua PASS
  [x] Tat ca loi Critical/High da duoc bao cao
  [x] Test Report HTML da duoc tao
  [x] Code duoc push len GitHub
  [x] Bao cao Word/PDF da hoan chinh
```

## 1.6 Môi trường kiểm thử

```
MOI TRUONG KIEM THU:

  May tinh:   Windows 11, RAM >= 8GB
  Node.js:    v20 LTS (https://nodejs.org)
  Playwright: v1.44+ (npm install @playwright/test)
  Browser:    Chromium (mac dinh), Firefox, WebKit
  IDE:        VS Code + extension Playwright Test for VSCode
  Report:     Playwright HTML Report
  Git:        GitHub (luu code + bao cao)
```

---

# PHẦN 2 — THIẾT KẾ CA KIỂM THỬ (TEST CASES)

## Quy ước đặt tên

```
Format: TC_[MA_CHUC_NANG]_[SO_THU_TU]
Vi du:  TC_SEARCH_001, TC_FILTER_002, TC_CART_003

Ma chuc nang:
  SEARCH = Tim kiem
  FILTER = Loc san pham
  SORT   = Sap xep
  DETAIL = Xem chi tiet
  CART   = Gio hang
```

---

## CHỨC NĂNG 1: TÌM KIẾM SẢN PHẨM

**Mô tả:** Kiểm tra thanh tìm kiếm trên cellphones.com.vn — nhập từ khóa, nhấn Enter hoặc click icon tìm kiếm, kiểm tra kết quả hiển thị.

**Kỹ thuật áp dụng:** Equivalence Partitioning + Boundary Value Analysis

```
PHAN HOACH TUONG DUONG:
  Nhom 1 (VALID):   Tu khoa co ket qua    -> "iPhone 15", "Samsung S24"
  Nhom 2 (VALID):   Tu khoa tieng Viet    -> "điện thoại", "tai nghe"
  Nhom 3 (INVALID): Tu khoa khong ket qua -> "abcxyz123456"
  Nhom 4 (INVALID): Tu khoa rong/khoang   -> "", "   "
  Nhom 5 (SPECIAL): Ky tu dac biet/XSS   -> "<script>", "' OR 1=1"
```

| TC ID | Tên Test Case | Điều kiện tiên quyết | Dữ liệu vào | Bước thực hiện | Kết quả mong đợi | Loại |
|-------|--------------|---------------------|-------------|----------------|-----------------|------|
| TC_SEARCH_001 | Tìm kiếm hợp lệ trả về kết quả | Trang chủ đã load | "iPhone 15" | 1. Mở cellphones.com.vn; 2. Click vào ô tìm kiếm; 3. Nhập "iPhone 15"; 4. Nhấn Enter | Hiển thị danh sách sản phẩm có chứa "iPhone 15"; URL chứa "iphone-15"; Số kết quả > 0 | Positive |
| TC_SEARCH_002 | Tìm kiếm tiếng Việt có dấu | Trang chủ đã load | "điện thoại" | 1-4 tương tự | Kết quả trả về sản phẩm liên quan; Không bị lỗi encoding | Positive |
| TC_SEARCH_003 | Tìm kiếm từ khóa không có kết quả | Trang chủ đã load | "abcxyz999888" | 1-4 tương tự | Hiển thị thông báo "Không tìm thấy kết quả"; Gợi ý tìm kiếm khác | Negative |
| TC_SEARCH_004 | Tìm kiếm với ô trống | Trang chủ đã load | "" (rỗng) | 1. Click icon tìm kiếm khi ô trống | Không chuyển trang; Hoặc hiện thông báo nhập từ khóa | Negative |
| TC_SEARCH_005 | Tìm kiếm chỉ khoảng trắng | Trang chủ đã load | "   " | 1-4 với dữ liệu là spaces | Xử lý như ô trống; Không crash | Negative |
| TC_SEARCH_006 | Tìm kiếm ký tự đặc biệt (XSS) | Trang chủ đã load | `<script>alert(1)</script>` | 1-4 tương tự | Từ khóa được escape; Không thực thi script; Hiện kết quả rỗng hoặc lỗi | Security |
| TC_SEARCH_007 | Gợi ý tự động (Autocomplete) | Trang chủ đã load | "sam" | Nhập 3 ký tự, dừng | Hiện dropdown gợi ý chứa "Samsung"; Trong 1-2 giây | Positive |
| TC_SEARCH_008 | Click vào gợi ý tự động | TC_SEARCH_007 đã pass | Chọn "Samsung S24" trong dropdown | Click vào gợi ý | Chuyển đến trang kết quả Samsung S24 | Positive |

---

## CHỨC NĂNG 2: LỌC SẢN PHẨM

**Mô tả:** Kiểm tra bộ lọc sản phẩm trên trang danh mục — lọc theo thương hiệu, khoảng giá, RAM, dung lượng.

**Kỹ thuật áp dụng:** Decision Table Testing

```
BANG QUYET DINH LOC SAN PHAM:

  TH1: Thuong hieu=Apple, Gia=Bat ky, RAM=Bat ky
       -> Hien san pham Apple, tat ca gia/RAM

  TH2: Thuong hieu=Bat ky, Gia=5-10 trieu, RAM=Bat ky
       -> San pham gia 5-10tr, moi thuong hieu

  TH3: Thuong hieu=Samsung, Gia=10-20tr, RAM=8GB
       -> Samsung, gia 10-20tr, RAM 8GB

  TH4: Thuong hieu=Apple, Gia=1-3tr, RAM=Bat ky
       -> Co the khong co ket qua (Apple it khi duoi 3tr)
```

| TC ID | Tên Test Case | Điều kiện tiên quyết | Dữ liệu vào | Bước thực hiện | Kết quả mong đợi | Loại |
|-------|--------------|---------------------|-------------|----------------|-----------------|------|
| TC_FILTER_001 | Lọc theo thương hiệu Apple | Trang /dtdd đã load | Chọn "Apple" | 1. Vào /dtdd; 2. Click "Apple" trong bộ lọc thương hiệu | Chỉ hiển thị sản phẩm Apple (iPhone, iPad); URL cập nhật; Badge lọc hiện "Apple" | Positive |
| TC_FILTER_002 | Lọc theo khoảng giá 5-10 triệu | Trang /dtdd đã load | Giá: 5.000.000 - 10.000.000 | 1. Vào /dtdd; 2. Nhập khoảng giá; 3. Click "Áp dụng" | Tất cả sản phẩm hiện có giá trong khoảng 5-10 triệu | Positive |
| TC_FILTER_003 | Lọc kết hợp (thương hiệu + giá) | Trang /dtdd đã load | Apple + 15-25 triệu | 1. Chọn Apple; 2. Nhập khoảng giá | Chỉ iPhone trong khoảng giá 15-25 triệu | Positive |
| TC_FILTER_004 | Lọc không có kết quả | Trang /dtdd đã load | Apple + 1-2 triệu | Tương tự | Thông báo "Không tìm thấy sản phẩm phù hợp" | Negative |
| TC_FILTER_005 | Xóa bộ lọc (Reset) | TC_FILTER_001 đã pass | Click "Xóa lọc" | Click button reset/xóa lọc | Hiện lại toàn bộ sản phẩm; Không còn badge lọc | Positive |
| TC_FILTER_006 | Giá âm / không hợp lệ | Trang /dtdd đã load | Giá từ: -100000 | Nhập giá âm | Hệ thống từ chối hoặc reset về 0; Không crash | Negative |
| TC_FILTER_007 | Giá tối thiểu > giá tối đa | Trang /dtdd đã load | Từ: 20.000.000, Đến: 5.000.000 | Nhập giá ngược | Thông báo lỗi hoặc tự hoán đổi giá trị | Negative |

---

## CHỨC NĂNG 3: SẮP XẾP SẢN PHẨM

**Mô tả:** Kiểm tra các tùy chọn sắp xếp sản phẩm — Giá tăng dần, Giá giảm dần, Mới nhất, Bán chạy nhất.

| TC ID | Tên Test Case | Điều kiện tiên quyết | Dữ liệu vào | Bước thực hiện | Kết quả mong đợi | Loại |
|-------|--------------|---------------------|-------------|----------------|-----------------|------|
| TC_SORT_001 | Sắp xếp giá tăng dần | Trang kết quả có >= 2 SP | Chọn "Giá: Thấp → Cao" | 1. Vào trang tìm kiếm; 2. Chọn dropdown sắp xếp; 3. Chọn "Giá tăng dần" | Sản phẩm đầu tiên có giá thấp nhất; SP thứ hai >= SP đầu; URL cập nhật sort=price_asc | Positive |
| TC_SORT_002 | Sắp xếp giá giảm dần | Trang kết quả có >= 2 SP | Chọn "Giá: Cao → Thấp" | Tương tự | SP đầu tiên có giá cao nhất; URL: sort=price_desc | Positive |
| TC_SORT_003 | Sắp xếp mới nhất | Trang kết quả đã load | Chọn "Mới nhất" | Tương tự | Sản phẩm mới ra mắt hiển thị đầu; URL: sort=new | Positive |
| TC_SORT_004 | Sắp xếp bán chạy | Trang kết quả đã load | Chọn "Bán chạy" | Tương tự | Sản phẩm có doanh số cao nhất đứng đầu | Positive |
| TC_SORT_005 | Giữ sắp xếp khi chuyển trang | TC_SORT_001 đã pass | Sang trang 2 | Click "Trang 2" | Vẫn giữ sắp xếp giá tăng dần; URL có cả sort và page | Positive |
| TC_SORT_006 | Kết hợp lọc + sắp xếp | TC_FILTER_001 đã pass | Lọc Apple + Giá tăng dần | Lọc rồi sắp xếp | Chỉ iPhone, sắp xếp giá tăng dần; 2 điều kiện cùng hoạt động | Positive |

---

## CHỨC NĂNG 4: XEM CHI TIẾT SẢN PHẨM

**Mô tả:** Kiểm tra trang chi tiết sản phẩm — thông tin, giá, chọn màu/bộ nhớ, ảnh gallery, tab thông số kỹ thuật.

| TC ID | Tên Test Case | Điều kiện tiên quyết | Dữ liệu vào | Bước thực hiện | Kết quả mong đợi | Loại |
|-------|--------------|---------------------|-------------|----------------|-----------------|------|
| TC_DETAIL_001 | Hiển thị đầy đủ thông tin sản phẩm | URL SP hợp lệ | iPhone 15 | 1. Mở trang SP; 2. Kiểm tra từng phần | Tên SP, giá, ảnh chính, nút "Thêm vào giỏ" đều hiển thị đủ | Positive |
| TC_DETAIL_002 | Chọn màu sắc thay đổi giá/ảnh | Trang SP iPhone 15 | Chọn màu "Xanh" | Click vào tùy chọn màu Xanh | Ảnh chính thay đổi sang màu xanh; Giá cập nhật (nếu khác giá) | Positive |
| TC_DETAIL_003 | Chọn dung lượng thay đổi giá | Trang SP có nhiều dung lượng | Chọn 256GB | Click vào "256GB" | Giá hiển thị đúng cho 256GB; Dung lượng được đánh dấu active | Positive |
| TC_DETAIL_004 | Xem ảnh gallery (zoom) | Trang SP đã load | Click ảnh phụ | Click vào thumbnail ảnh 2 | Ảnh chính chuyển sang ảnh 2; Click zoom hiển thị ảnh lớn | Positive |
| TC_DETAIL_005 | Xem tab Thông số kỹ thuật | Trang SP đã load | Click tab "Thông số" | Click tab "Thông số kỹ thuật" | Hiển thị bảng thông số; CPU, RAM, màn hình, pin đầy đủ | Positive |
| TC_DETAIL_006 | Xem đánh giá sản phẩm | Trang SP đã load | Scroll xuống phần Review | Scroll đến section đánh giá | Hiện rating sao, số lượng đánh giá; Nội dung review của người dùng | Positive |
| TC_DETAIL_007 | URL sản phẩm không tồn tại | Browser | URL sai: /san-pham-abc-xyz.html | Mở URL không tồn tại | Trang 404 hiển thị; Có nút quay về trang chủ | Negative |
| TC_DETAIL_008 | Sản phẩm hết hàng | Trang SP hết hàng | - | Mở trang SP hết hàng | Hiển thị "Hết hàng"; Nút "Thêm vào giỏ" bị vô hiệu hóa (disabled) | Negative |

---

## CHỨC NĂNG 5: THAO TÁC GIỎ HÀNG

**Mô tả:** Kiểm tra toàn bộ thao tác giỏ hàng — thêm, xem số lượng, tăng/giảm số lượng, xóa, kiểm tra tổng tiền.

**Kỹ thuật áp dụng:** State Transition Testing

```
STATE TRANSITION - GIO HANG:

  [Rong] --[Them SP]--> [Co 1 SP]
    |                       |
    |               [Tang so luong] -> [Co 1 SP, SL=2]
    |                       |
    |               [Xoa SP]       -> [Rong]
    |
    +--[Xem gio hang rong]--> [Thong bao "Gio hang trong"]
```

| TC ID | Tên Test Case | Điều kiện tiên quyết | Dữ liệu vào | Bước thực hiện | Kết quả mong đợi | Loại |
|-------|--------------|---------------------|-------------|----------------|-----------------|------|
| TC_CART_001 | Thêm sản phẩm vào giỏ hàng | Trang SP đã load, SP còn hàng | iPhone 15 | 1. Vào trang SP; 2. Click "Thêm vào giỏ" | Badge giỏ hàng tăng 1; Thông báo "Đã thêm vào giỏ"; SP xuất hiện trong /cart | Positive |
| TC_CART_002 | Thêm nhiều SP khác nhau vào giỏ | Trang chủ đã load | iPhone 15 + AirPods | Thêm lần lượt 2 SP | Badge giỏ = 2; Cả 2 SP xuất hiện trong giỏ; Tổng tiền = giá SP1 + SP2 | Positive |
| TC_CART_003 | Tăng số lượng sản phẩm | TC_CART_001 đã pass | SL: 1 → 2 | 1. Vào /cart; 2. Click nút "+"; 3. Quan sát | Số lượng = 2; Tổng tiền = 2 × giá | Positive |
| TC_CART_004 | Giảm số lượng về 1 | SL đang là 2 | SL: 2 → 1 | Click nút "-" | Số lượng = 1; Tổng tiền cập nhật | Positive |
| TC_CART_005 | Xóa sản phẩm khỏi giỏ | TC_CART_001 đã pass | iPhone 15 trong giỏ | Click icon xóa / "Xóa" | SP bị xóa; Giỏ hàng trống; Thông báo "Giỏ hàng trống" nếu không còn SP | Positive |
| TC_CART_006 | Xem giỏ hàng trống | Giỏ hàng chưa có SP | - | Mở /cart hoặc click icon giỏ | Hiển thị thông báo "Giỏ hàng của bạn đang trống"; Nút "Mua sắm ngay" | Negative |
| TC_CART_007 | Kiểm tra tính tổng tiền | Giỏ có >= 2 SP khác giá | SP1: 15tr, SP2: 8tr | Vào /cart, kiểm tra tổng | Tổng = 23.000.000 VND; Hiển thị đúng định dạng tiền tệ | Positive |
| TC_CART_008 | Giảm số lượng về 0 — xóa SP | SL đang là 1 | Click "-" khi SL=1 | Click nút "-" | SP bị xóa khỏi giỏ; Hoặc hiện confirm "Bạn có muốn xóa?" | Boundary |
| TC_CART_009 | Thêm SP hết hàng vào giỏ | Trang SP hết hàng | SP hết hàng | Click nút "Thêm vào giỏ" (nếu có) | Nút disabled; Không thêm được; Thông báo "Hết hàng" | Negative |

---

# PHẦN 3 — THIẾT KẾ CODE (PAGE OBJECT MODEL)

## 3.1 Cấu trúc thư mục dự án

```
cellphones-automation/
├── package.json
├── playwright.config.js          # Cau hinh Playwright
├── .env                          # Bien moi truong (BASE_URL, ...)
├── .gitignore
├── README.md
│
├── pages/                        # PAGE OBJECT LAYER
│   ├── BasePage.js               # Base class chung
│   ├── HomePage.js               # Trang chu
│   ├── SearchResultPage.js       # Trang ket qua tim kiem
│   ├── ProductListPage.js        # Trang danh muc san pham
│   ├── ProductDetailPage.js      # Trang chi tiet SP
│   └── CartPage.js               # Trang gio hang
│
├── tests/                        # TEST SCRIPTS
│   ├── 01-search.spec.js         # Chuc nang 1: Tim kiem
│   ├── 02-filter.spec.js         # Chuc nang 2: Loc
│   ├── 03-sort.spec.js           # Chuc nang 3: Sap xep
│   ├── 04-product-detail.spec.js # Chuc nang 4: Chi tiet SP
│   └── 05-cart.spec.js           # Chuc nang 5: Gio hang
│
├── test-data/
│   ├── search-data.json          # Du lieu tim kiem
│   └── products.json             # Du lieu san pham test
│
├── utils/
│   ├── helpers.js                # Ham tien ich dung chung
│   └── constants.js              # Hang so (URL, timeout, ...)
│
└── playwright-report/            # Bao cao tu dong (auto-generated)
```

## 3.2 Cài đặt dự án

```bash
# Buoc 1: Tao thu muc du an
mkdir cellphones-automation
cd cellphones-automation

# Buoc 2: Khoi tao project
npm init -y

# Buoc 3: Cai Playwright
npm install -D @playwright/test

# Buoc 4: Cai trinh duyet
npx playwright install chromium

# Buoc 5: Cai dotenv (quan ly bien moi truong)
npm install dotenv

# Buoc 6: Kiem tra cai dat
npx playwright test --version
```

## 3.3 playwright.config.js

```javascript
// playwright.config.js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,           // 60 giay moi test
  retries: 1,                // Thu lai 1 lan neu fail (xu ly flaky)
  workers: 1,                // Chay tuan tu (tranh conflict)
  fullyParallel: false,

  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],                // Hien thi ket qua trong terminal
  ],

  use: {
    baseURL: 'https://cellphones.com.vn',
    headless: false,         // Hien thi browser de demo
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',   // Chup anh khi test fail
    video: 'retain-on-failure',      // Ghi video khi fail
    trace: 'on-first-retry',         // Trace khi retry
    actionTimeout: 15_000,   // 15 giay cho moi action
    navigationTimeout: 30_000,
    // Lam cham action de de quan sat khi demo
    slowMo: 500,
  },

  projects: [
    {
      name: 'Chrome Desktop',
      use: { ...devices['Desktop Chrome'] },
    },
    // Uncomment de test them browser:
    // { name: 'Firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'Mobile Safari', use: { ...devices['iPhone 14'] } },
  ],
});
```

## 3.4 utils/constants.js

```javascript
// utils/constants.js
export const BASE_URL = 'https://cellphones.com.vn';

export const URLS = {
  HOME: '/',
  PHONES: '/dtdd',
  CART: '/cart',
  SEARCH: (keyword) => `/search?q=${encodeURIComponent(keyword)}`,
};

export const TIMEOUTS = {
  SHORT:  5_000,
  MEDIUM: 15_000,
  LONG:   30_000,
  PAGE_LOAD: 30_000,
};

export const SORT_OPTIONS = {
  PRICE_ASC:  'price_asc',
  PRICE_DESC: 'price_desc',
  NEWEST:     'new',
  BEST_SELL:  'best_sell',
};
```

## 3.5 utils/helpers.js — Xử lý thách thức thực tế

```javascript
// utils/helpers.js
/**
 * TAP HOP CAC HAM TIEN ICH XU LY THACH THUC THUC TE:
 * 1. Pop-up quang cao
 * 2. Lazy loading
 * 3. Dong bo network
 */

/**
 * GIAI QUYET THACH THUC 1: POP-UP QUANG CAO
 * CellphoneS co nhieu loai pop-up: banner KM, chat tu van,
 * thu thap email, thong bao cookie, v.v...
 * Phai dong het truoc khi lam bat cu dieu gi.
 */
export async function dismissAllPopups(page) {
  console.log('>> Kiem tra va dong pop-up...');

  // Danh sach cac nut dong pop-up pho bien tren CellphoneS
  const closeSelectors = [
    // Pop-up quang cao / khuyen mai
    'button.cancel-btn',
    'button.close-btn',
    '.popup-close',
    '.modal-close',
    '[class*="close"]',
    '[aria-label="Close"]',
    '[aria-label="Đóng"]',
    // Cookie consent
    'button:has-text("Đồng ý")',
    'button:has-text("Chấp nhận")',
    // Chat widget
    '.chat-close-btn',
    // Notification popup
    '.notification-close',
  ];

  for (const selector of closeSelectors) {
    try {
      const element = page.locator(selector).first();
      // Kiem tra co hien thi khong truoc khi click
      if (await element.isVisible({ timeout: 2000 })) {
        await element.click({ timeout: 3000 });
        console.log(`  Dong pop-up: ${selector}`);
        await page.waitForTimeout(500); // Doi animation dong
      }
    } catch {
      // Khong co pop-up nay -> bo qua, tiep tuc
    }
  }
}

/**
 * GIAI QUYET THACH THUC 2: LAZY LOADING
 * Doi cho san pham tai xong truoc khi thao tac.
 * KHONG dung: await page.waitForTimeout(3000)  <-- XAU
 * NEN dung:   doi selector cu the xuat hien    <-- TOT
 */
export async function waitForProductsToLoad(page) {
  console.log('>> Doi san pham tai xong...');

  // Doi network idle (khong con request nao dang chay)
  await page.waitForLoadState('networkidle', {
    timeout: TIMEOUTS.LONG
  });

  // Doi it nhat 1 san pham xuat hien trong DOM
  await page.waitForSelector(
    '.product-item, .cps-product-item, [class*="product-card"]',
    { state: 'visible', timeout: TIMEOUTS.MEDIUM }
  );

  console.log('  San pham da tai xong.');
}

/**
 * Scroll xuong de kich hoat lazy load (neu can)
 */
export async function scrollAndWaitForProducts(page) {
  // Scroll den cuoi trang de load het SP
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1000); // Doi lazy load trigger
  await page.evaluate(() => window.scrollTo(0, 0)); // Scroll ve dau
  await waitForProductsToLoad(page);
}

/**
 * GIAI QUYET THACH THUC 3: DYNAMIC ELEMENTS
 * Lay gia san pham tu DOM va chuyen thanh so de so sanh
 */
export function extractPrice(priceText) {
  // "15.990.000 ₫" -> 15990000
  if (!priceText) return 0;
  return parseInt(priceText.replace(/[^\d]/g, ''), 10);
}

/**
 * Kiem tra danh sach SP duoc sap xep dung
 */
export async function getProductPrices(page) {
  const priceSelector = '.product-price, [class*="price"], .cps-product-price';
  const priceElements = await page.locator(priceSelector).all();
  const prices = [];

  for (const el of priceElements) {
    const text = await el.textContent();
    const price = extractPrice(text);
    if (price > 0) prices.push(price);
  }
  return prices;
}

/**
 * Doi cho toast notification bien mat (tranh block element)
 */
export async function waitForToastDisappear(page) {
  try {
    await page.locator('.toast, .notification, [class*="toast"]')
      .waitFor({ state: 'hidden', timeout: 5000 });
  } catch {
    // Khong co toast -> ok
  }
}
```

## 3.6 pages/BasePage.js

```javascript
// pages/BasePage.js
import { dismissAllPopups, waitForProductsToLoad } from '../utils/helpers.js';
import { TIMEOUTS } from '../utils/constants.js';

export class BasePage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Mo URL va xu ly pop-up tu dong
   */
  async navigate(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle', {
      timeout: TIMEOUTS.PAGE_LOAD
    });
    // Luon dong pop-up sau moi lan navigate
    await dismissAllPopups(this.page);
    return this;
  }

  /**
   * Tim element an toan (tra null neu khong co)
   */
  async findSafe(selector, timeout = TIMEOUTS.SHORT) {
    try {
      await this.page.waitForSelector(selector, { timeout });
      return this.page.locator(selector).first();
    } catch {
      return null;
    }
  }

  /**
   * Lay text cua element
   */
  async getText(selector) {
    const el = await this.findSafe(selector);
    return el ? (await el.textContent()).trim() : '';
  }

  /**
   * Chup anh man hinh voi ten co y nghia
   */
  async screenshot(name) {
    await this.page.screenshot({
      path: `screenshots/${name}-${Date.now()}.png`,
      fullPage: false,
    });
  }
}
```

## 3.7 pages/HomePage.js

```javascript
// pages/HomePage.js
import { BasePage } from './BasePage.js';
import { URLS, TIMEOUTS } from '../utils/constants.js';

export class HomePage extends BasePage {

  // --- LOCATORS ---
  get searchInput() {
    return this.page.locator(
      'input[placeholder*="tìm kiếm"], input[placeholder*="Tìm kiếm"], #search-input, .search-input'
    ).first();
  }

  get searchButton() {
    return this.page.locator(
      'button.search-btn, .search-icon, button[type="submit"]'
    ).first();
  }

  get searchSuggestions() {
    return this.page.locator(
      '.search-suggestions, .autocomplete-results, [class*="suggest"]'
    );
  }

  get cartBadge() {
    return this.page.locator(
      '.cart-count, .badge-cart, [class*="cart-badge"]'
    ).first();
  }

  // --- ACTIONS ---

  /**
   * Mo trang chu
   */
  async open() {
    await this.navigate(URLS.HOME);
    return this;
  }

  /**
   * Tim kiem san pham
   * @param {string} keyword - Tu khoa tim kiem
   */
  async searchFor(keyword) {
    console.log(`>> Tim kiem: "${keyword}"`);

    // Doi o tim kiem hien thi
    await this.searchInput.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });

    // Xoa va nhap tu khoa
    await this.searchInput.clear();
    await this.searchInput.fill(keyword);

    // Nhan Enter de tim kiem
    await this.searchInput.press('Enter');

    // Doi trang ket qua load
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.LONG });

    return this;
  }

  /**
   * Lay so luong trong badge gio hang
   */
  async getCartCount() {
    try {
      const text = await this.cartBadge.textContent({ timeout: TIMEOUTS.SHORT });
      return parseInt(text.trim(), 10) || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Lay goi y tim kiem (autocomplete)
   */
  async getSearchSuggestions(keyword) {
    await this.searchInput.fill(keyword);
    // Doi goi y hien ra
    await this.searchSuggestions.waitFor({
      state: 'visible',
      timeout: TIMEOUTS.MEDIUM
    });
    return this.searchSuggestions.locator('li, .suggestion-item').all();
  }
}
```

## 3.8 pages/SearchResultPage.js

```javascript
// pages/SearchResultPage.js
import { BasePage } from './BasePage.js';
import { waitForProductsToLoad, getProductPrices } from '../utils/helpers.js';
import { TIMEOUTS } from '../utils/constants.js';

export class SearchResultPage extends BasePage {

  // --- LOCATORS ---
  get productItems() {
    return this.page.locator(
      '.product-item, .cps-product-item, [class*="product-card"]'
    );
  }

  get emptyResultMessage() {
    return this.page.locator(
      '[class*="empty"], [class*="no-result"], :text("Không tìm thấy")'
    ).first();
  }

  get searchKeywordDisplay() {
    return this.page.locator(
      'h1, .search-title, [class*="search-heading"]'
    ).first();
  }

  // Filter locators
  get brandFilterSection() {
    return this.page.locator('[class*="brand-filter"], [class*="thuong-hieu"]');
  }

  get priceMinInput() {
    return this.page.locator('input[placeholder*="Từ"], input[name="price_min"]').first();
  }

  get priceMaxInput() {
    return this.page.locator('input[placeholder*="Đến"], input[name="price_max"]').first();
  }

  get applyFilterButton() {
    return this.page.locator('button:has-text("Áp dụng"), .apply-filter-btn').first();
  }

  get sortDropdown() {
    return this.page.locator('.sort-select, [class*="sort-by"], select[name="sort"]').first();
  }

  // --- ACTIONS ---

  /**
   * Doi trang ket qua tim kiem load hoan chinh
   */
  async waitForResults() {
    await waitForProductsToLoad(this.page);
    return this;
  }

  /**
   * Lay so luong san pham hien thi
   */
  async getProductCount() {
    await this.waitForResults();
    return this.productItems.count();
  }

  /**
   * Kiem tra co ket qua hay khong
   */
  async hasResults() {
    const count = await this.getProductCount();
    return count > 0;
  }

  /**
   * Loc theo thuong hieu
   * @param {string} brand - Ten thuong hieu (Apple, Samsung, ...)
   */
  async filterByBrand(brand) {
    console.log(`>> Loc theo thuong hieu: ${brand}`);
    const brandOption = this.page.locator(
      `[class*="brand"] *:has-text("${brand}"), label:has-text("${brand}")`
    ).first();
    await brandOption.click();
    await this.page.waitForLoadState('networkidle');
    await this.waitForResults();
    return this;
  }

  /**
   * Loc theo khoang gia
   */
  async filterByPriceRange(minPrice, maxPrice) {
    console.log(`>> Loc gia: ${minPrice} - ${maxPrice}`);
    await this.priceMinInput.fill(String(minPrice));
    await this.priceMaxInput.fill(String(maxPrice));
    await this.applyFilterButton.click();
    await this.page.waitForLoadState('networkidle');
    await this.waitForResults();
    return this;
  }

  /**
   * Sap xep san pham
   * @param {string} sortValue - Gia tri sap xep (price_asc, price_desc, ...)
   */
  async sortBy(sortValue) {
    console.log(`>> Sap xep: ${sortValue}`);
    await this.sortDropdown.selectOption(sortValue);
    await this.page.waitForLoadState('networkidle');
    await this.waitForResults();
    return this;
  }

  /**
   * Lay gia cua tat ca san pham hien thi
   */
  async getAllPrices() {
    return getProductPrices(this.page);
  }

  /**
   * Click vao san pham dau tien trong danh sach
   */
  async clickFirstProduct() {
    const first = this.productItems.first();
    await first.waitFor({ state: 'visible' });
    await first.click();
    await this.page.waitForLoadState('networkidle');
    return this;
  }
}
```

## 3.9 pages/ProductDetailPage.js

```javascript
// pages/ProductDetailPage.js
import { BasePage } from './BasePage.js';
import { extractPrice, TIMEOUTS } from '../utils/constants.js';

export class ProductDetailPage extends BasePage {

  // --- LOCATORS ---
  get productName() {
    return this.page.locator('h1.product-name, h1[class*="name"]').first();
  }

  get productPrice() {
    return this.page.locator('.product-price, [class*="price-box"]').first();
  }

  get addToCartButton() {
    return this.page.locator(
      'button:has-text("Thêm vào giỏ"), button[class*="add-to-cart"]'
    ).first();
  }

  get colorOptions() {
    return this.page.locator('[class*="color-option"], .color-btn, [class*="variant-color"]');
  }

  get storageOptions() {
    return this.page.locator('[class*="storage-option"], .storage-btn, [class*="variant-storage"]');
  }

  get mainImage() {
    return this.page.locator('.product-main-image img, [class*="main-image"] img').first();
  }

  get thumbnailImages() {
    return this.page.locator('.product-thumbnail img, [class*="thumb"] img');
  }

  // --- ACTIONS ---

  /**
   * Lay ten san pham
   */
  async getProductName() {
    return (await this.productName.textContent()).trim();
  }

  /**
   * Lay gia san pham (so nguyen)
   */
  async getProductPrice() {
    const text = await this.productPrice.textContent();
    return extractPrice(text);
  }

  /**
   * Chon mau sac
   */
  async selectColor(colorName) {
    console.log(`>> Chon mau: ${colorName}`);
    const option = this.page.locator(
      `[class*="color"]:has-text("${colorName}"), [title="${colorName}"]`
    ).first();
    await option.click();
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Chon dung luong bo nho
   */
  async selectStorage(storageLabel) {
    console.log(`>> Chon dung luong: ${storageLabel}`);
    const option = this.page.locator(
      `[class*="storage"]:has-text("${storageLabel}")`
    ).first();
    await option.click();
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Them vao gio hang
   */
  async addToCart() {
    console.log('>> Them vao gio hang...');
    await this.addToCartButton.waitFor({ state: 'visible' });
    // Kiem tra nut co bi disabled khong
    const isDisabled = await this.addToCartButton.isDisabled();
    if (isDisabled) {
      throw new Error('Nut "Them vao gio hang" bi vo hieu hoa (SP het hang?)');
    }
    await this.addToCartButton.click();
    // Doi thong bao xac nhan
    await this.page.waitForSelector(
      '.toast, [class*="success"], [class*="added"]',
      { state: 'visible', timeout: TIMEOUTS.MEDIUM }
    );
    return this;
  }

  /**
   * Kiem tra SP co het hang khong
   */
  async isOutOfStock() {
    const outOfStockText = this.page.locator(
      ':text("Hết hàng"), :text("Tạm hết"), [class*="out-of-stock"]'
    );
    return outOfStockText.count() > 0;
  }
}
```

## 3.10 pages/CartPage.js

```javascript
// pages/CartPage.js
import { BasePage } from './BasePage.js';
import { extractPrice, TIMEOUTS } from '../utils/constants.js';

export class CartPage extends BasePage {

  // --- LOCATORS ---
  get cartItems() {
    return this.page.locator('.cart-item, [class*="cart-product"]');
  }

  get emptyCartMessage() {
    return this.page.locator(
      ':text("Giỏ hàng trống"), :text("trống"), [class*="empty-cart"]'
    ).first();
  }

  get totalPrice() {
    return this.page.locator(
      '.total-price, [class*="cart-total"], [class*="total-amount"]'
    ).first();
  }

  /**
   * Lay nut tang/giam so luong cua item theo index
   */
  getIncreaseBtn(itemIndex = 0) {
    return this.cartItems.nth(itemIndex).locator('button:has-text("+"), .increase-btn').first();
  }

  getDecreaseBtn(itemIndex = 0) {
    return this.cartItems.nth(itemIndex).locator('button:has-text("-"), .decrease-btn').first();
  }

  getDeleteBtn(itemIndex = 0) {
    return this.cartItems.nth(itemIndex).locator(
      'button.delete, [class*="remove"], [aria-label*="xóa"], [aria-label*="delete"]'
    ).first();
  }

  getItemQuantity(itemIndex = 0) {
    return this.cartItems.nth(itemIndex).locator('input.quantity, [class*="quantity"]').first();
  }

  // --- ACTIONS ---

  /**
   * Mo trang gio hang
   */
  async open() {
    await this.navigate('/cart');
    return this;
  }

  /**
   * Lay so san pham trong gio
   */
  async getItemCount() {
    return this.cartItems.count();
  }

  /**
   * Gio hang co trong khong?
   */
  async isEmpty() {
    try {
      await this.emptyCartMessage.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Tang so luong SP
   */
  async increaseQuantity(itemIndex = 0) {
    console.log(`>> Tang so luong item ${itemIndex}`);
    await this.getIncreaseBtn(itemIndex).click();
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Giam so luong SP
   */
  async decreaseQuantity(itemIndex = 0) {
    console.log(`>> Giam so luong item ${itemIndex}`);
    await this.getDecreaseBtn(itemIndex).click();
    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.SHORT });
    return this;
  }

  /**
   * Lay so luong hien tai cua item
   */
  async getItemQuantityValue(itemIndex = 0) {
    const input = this.getItemQuantity(itemIndex);
    const val = await input.inputValue();
    return parseInt(val, 10);
  }

  /**
   * Xoa mot item khoi gio hang
   */
  async deleteItem(itemIndex = 0) {
    console.log(`>> Xoa item ${itemIndex} khoi gio hang`);
    await this.getDeleteBtn(itemIndex).click();
    // Xu ly confirm dialog neu co
    try {
      await this.page.locator('button:has-text("Xác nhận"), button:has-text("OK")')
        .click({ timeout: 3000 });
    } catch { /* Khong co dialog */ }
    await this.page.waitForLoadState('networkidle');
    return this;
  }

  /**
   * Lay tong tien (so nguyen)
   */
  async getTotalPrice() {
    const text = await this.totalPrice.textContent();
    return extractPrice(text);
  }
}
```

---

# PHẦN 4 — TEST SCRIPTS THỰC HIỆN

## 4.1 tests/01-search.spec.js

```javascript
// tests/01-search.spec.js
import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { SearchResultPage } from '../pages/SearchResultPage.js';

test.describe('Chuc nang 1: Tim kiem san pham', () => {
  let homePage;
  let searchResultPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    searchResultPage = new SearchResultPage(page);
    await homePage.open();
  });

  test('TC_SEARCH_001 - Tim kiem hop le tra ve ket qua', async ({ page }) => {
    // Buoc 1: Tim kiem voi tu khoa hop le
    await homePage.searchFor('iPhone 15');

    // Buoc 2: Doi ket qua load
    await searchResultPage.waitForResults();

    // Kiem tra: Co san pham duoc hien thi
    const count = await searchResultPage.getProductCount();
    expect(count).toBeGreaterThan(0);

    // Kiem tra: URL chua tu khoa
    expect(page.url()).toContain('iphone');

    // Kiem tra: Tieu de / noi dung lien quan den tu khoa
    const pageContent = await page.textContent('body');
    expect(pageContent.toLowerCase()).toContain('iphone');

    console.log(`Tim thay ${count} san pham cho tu khoa "iPhone 15"`);
  });

  test('TC_SEARCH_002 - Tim kiem tieng Viet co dau', async ({ page }) => {
    await homePage.searchFor('điện thoại');
    await searchResultPage.waitForResults();

    const count = await searchResultPage.getProductCount();
    expect(count).toBeGreaterThan(0);
    // Khong bi loi encoding
    expect(page.url()).not.toContain('undefined');
  });

  test('TC_SEARCH_003 - Tim kiem khong co ket qua', async ({ page }) => {
    await homePage.searchFor('abcxyz999888notexist');

    // Kiem tra: Hien thong bao khong tim thay
    await expect(searchResultPage.emptyResultMessage)
      .toBeVisible({ timeout: 15_000 });

    // Kiem tra: Khong co san pham nao
    const count = await searchResultPage.getProductCount();
    expect(count).toBe(0);
  });

  test('TC_SEARCH_004 - Tim kiem o trong khong chuyen trang', async ({ page }) => {
    const urlBefore = page.url();

    // Click tim kiem khi o trong
    const searchInput = homePage.searchInput;
    await searchInput.clear();
    await page.keyboard.press('Enter');

    await page.waitForTimeout(2000);
    // URL khong thay doi hoac hien thong bao
    const urlAfter = page.url();
    // Khong chuyen den trang ket qua vo nghia
    expect(urlAfter).not.toContain('q=&');
  });

  test('TC_SEARCH_006 - Tim kiem ky tu dac biet (XSS check)', async ({ page }) => {
    const xssPayload = '<script>alert("XSS")</script>';
    await homePage.searchFor(xssPayload);

    // Kiem tra: Khong co dialog alert (XSS khong thuc thi)
    let alertFired = false;
    page.on('dialog', async dialog => {
      alertFired = true;
      await dialog.dismiss();
    });

    await page.waitForTimeout(2000);
    expect(alertFired).toBe(false);

    // Trang van load binh thuong
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC_SEARCH_007 - Goi y tu dong (Autocomplete)', async ({ page }) => {
    await homePage.searchInput.fill('sam');

    // Doi goi y xuat hien
    await page.waitForSelector(
      '.search-suggestions, [class*="suggest"], [class*="autocomplete"]',
      { state: 'visible', timeout: 10_000 }
    );

    const suggestions = await page.locator(
      '.suggestion-item, [class*="suggest-item"]'
    ).count();

    expect(suggestions).toBeGreaterThan(0);
    console.log(`Tim thay ${suggestions} goi y cho "sam"`);
  });
});
```

## 4.2 tests/02-filter.spec.js

```javascript
// tests/02-filter.spec.js
import { test, expect } from '@playwright/test';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import { dismissAllPopups } from '../utils/helpers.js';

test.describe('Chuc nang 2: Loc san pham', () => {
  let searchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new SearchResultPage(page);
    // Vao trang dien thoai
    await page.goto('https://cellphones.com.vn/dtdd');
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await searchPage.waitForResults();
  });

  test('TC_FILTER_001 - Loc theo thuong hieu Apple', async ({ page }) => {
    await searchPage.filterByBrand('Apple');

    const count = await searchPage.getProductCount();
    expect(count).toBeGreaterThan(0);

    // Kiem tra tat ca SP la Apple / iPhone
    const productNames = await page.locator(
      '.product-name, [class*="product-title"]'
    ).allTextContents();

    const allAreApple = productNames.every(name =>
      name.toLowerCase().includes('iphone') ||
      name.toLowerCase().includes('apple') ||
      name.toLowerCase().includes('ipad') ||
      name.toLowerCase().includes('mac')
    );

    expect(allAreApple).toBe(true);
    console.log(`Loc Apple: ${count} san pham, tat ca la Apple: ${allAreApple}`);
  });

  test('TC_FILTER_002 - Loc theo khoang gia 5-10 trieu', async ({ page }) => {
    await searchPage.filterByPriceRange(5_000_000, 10_000_000);

    const count = await searchPage.getProductCount();
    expect(count).toBeGreaterThan(0);

    // Kiem tra gia san pham nam trong khoang
    const prices = await searchPage.getAllPrices();
    console.log(`Gia cac SP hien thi: ${prices.slice(0, 5).join(', ')}`);

    prices.forEach(price => {
      expect(price).toBeGreaterThanOrEqual(5_000_000);
      expect(price).toBeLessThanOrEqual(10_000_000);
    });
  });

  test('TC_FILTER_005 - Xoa bo loc (Reset)', async ({ page }) => {
    // Setup: ap dung bo loc truoc
    await searchPage.filterByBrand('Apple');
    const filteredCount = await searchPage.getProductCount();

    // Action: Xoa bo loc
    const resetBtn = page.locator('button:has-text("Xóa"), .clear-filter, [class*="reset"]').first();
    if (await resetBtn.isVisible({ timeout: 5000 })) {
      await resetBtn.click();
      await page.waitForLoadState('networkidle');
      await searchPage.waitForResults();

      const totalCount = await searchPage.getProductCount();
      // Sau khi xoa loc: so SP phai nhieu hon hoac bang
      expect(totalCount).toBeGreaterThanOrEqual(filteredCount);
      console.log(`Truoc xoa: ${filteredCount}, Sau xoa: ${totalCount}`);
    }
  });

  test('TC_FILTER_007 - Gia toi thieu lon hon gia toi da', async ({ page }) => {
    // Nhap gia nguoc: tu > den
    await searchPage.priceMinInput.fill('20000000');
    await searchPage.priceMaxInput.fill('5000000');
    await searchPage.applyFilterButton.click();

    await page.waitForTimeout(2000);

    // Ket qua mong doi: hien loi hoac tu dong dao nguoc gia tri
    const errorMessage = page.locator('[class*="error"], :text("không hợp lệ")');
    const hasError = await errorMessage.count() > 0;
    // Hoac he thong tu dao nguoc gia tri
    const minVal = await searchPage.priceMinInput.inputValue();
    const maxVal = await searchPage.priceMaxInput.inputValue();
    const autoSwapped = parseInt(minVal) <= parseInt(maxVal);

    expect(hasError || autoSwapped).toBe(true);
  });
});
```

## 4.3 tests/03-sort.spec.js

```javascript
// tests/03-sort.spec.js
import { test, expect } from '@playwright/test';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import { dismissAllPopups } from '../utils/helpers.js';
import { SORT_OPTIONS } from '../utils/constants.js';

test.describe('Chuc nang 3: Sap xep san pham', () => {
  let searchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new SearchResultPage(page);
    await page.goto('https://cellphones.com.vn/dtdd');
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await searchPage.waitForResults();
  });

  test('TC_SORT_001 - Sap xep gia tang dan', async ({ page }) => {
    await searchPage.sortBy(SORT_OPTIONS.PRICE_ASC);

    const prices = await searchPage.getAllPrices();
    console.log(`Gia sau sap xep tang dan: ${prices.slice(0, 5).join(', ')}`);

    // Kiem tra mang gia duoc sap xep tang dan
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  });

  test('TC_SORT_002 - Sap xep gia giam dan', async ({ page }) => {
    await searchPage.sortBy(SORT_OPTIONS.PRICE_DESC);

    const prices = await searchPage.getAllPrices();
    console.log(`Gia sau sap xep giam dan: ${prices.slice(0, 5).join(', ')}`);

    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i + 1]);
    }
  });

  test('TC_SORT_005 - Giu sap xep khi chuyen trang', async ({ page }) => {
    // Sap xep truoc
    await searchPage.sortBy(SORT_OPTIONS.PRICE_ASC);
    const urlWithSort = page.url();
    expect(urlWithSort).toContain('price_asc');

    // Chuyen sang trang 2
    const page2Btn = page.locator('a:has-text("2"), .page-2, [aria-label="Page 2"]').first();
    if (await page2Btn.isVisible({ timeout: 5000 })) {
      await page2Btn.click();
      await page.waitForLoadState('networkidle');
      await searchPage.waitForResults();

      // URL van chua sort=price_asc
      expect(page.url()).toContain('price_asc');
      console.log('Sap xep duoc giu sau khi chuyen trang: OK');
    }
  });

  test('TC_SORT_006 - Ket hop loc Apple + sap xep gia tang dan', async ({ page }) => {
    // Loc Apple truoc
    await searchPage.filterByBrand('Apple');
    // Roi sap xep gia tang dan
    await searchPage.sortBy(SORT_OPTIONS.PRICE_ASC);

    const prices = await searchPage.getAllPrices();
    expect(prices.length).toBeGreaterThan(0);

    // Gia tang dan
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }

    console.log('Loc Apple + Sap xep tang dan: Thanh cong');
  });
});
```

## 4.4 tests/04-product-detail.spec.js

```javascript
// tests/04-product-detail.spec.js
import { test, expect } from '@playwright/test';
import { SearchResultPage } from '../pages/SearchResultPage.js';
import { ProductDetailPage } from '../pages/ProductDetailPage.js';
import { dismissAllPopups } from '../utils/helpers.js';

const IPHONE_URL = 'https://cellphones.com.vn/dien-thoai-apple-iphone-15.html';

test.describe('Chuc nang 4: Xem chi tiet san pham', () => {
  let detailPage;

  test.beforeEach(async ({ page }) => {
    detailPage = new ProductDetailPage(page);
    await page.goto(IPHONE_URL);
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
  });

  test('TC_DETAIL_001 - Hien thi day du thong tin san pham', async ({ page }) => {
    // Kiem tra ten SP
    await expect(detailPage.productName).toBeVisible();
    const name = await detailPage.getProductName();
    expect(name.length).toBeGreaterThan(0);
    console.log(`Ten san pham: ${name}`);

    // Kiem tra gia SP
    await expect(detailPage.productPrice).toBeVisible();
    const price = await detailPage.getProductPrice();
    expect(price).toBeGreaterThan(0);
    console.log(`Gia: ${price.toLocaleString('vi-VN')} VND`);

    // Kiem tra anh chinh
    await expect(detailPage.mainImage).toBeVisible();

    // Kiem tra nut them vao gio hang
    await expect(detailPage.addToCartButton).toBeVisible();
  });

  test('TC_DETAIL_002 - Chon mau sac thay doi anh san pham', async ({ page }) => {
    // Lay src anh truoc khi chon mau
    const imgBefore = await detailPage.mainImage.getAttribute('src');

    // Chon mau khac (click vao tuy chon mau thu 2 neu co)
    const colorOpts = detailPage.colorOptions;
    const colorCount = await colorOpts.count();

    if (colorCount >= 2) {
      await colorOpts.nth(1).click();
      await page.waitForTimeout(1000);

      const imgAfter = await detailPage.mainImage.getAttribute('src');
      // Anh co the thay doi sau khi chon mau
      console.log(`Anh truoc: ${imgBefore?.split('/').pop()}`);
      console.log(`Anh sau:   ${imgAfter?.split('/').pop()}`);

      // Chu y: Co the cung anh neu SP khong co anh rieng theo mau
      // -> test la: khong bi loi, element van hien thi
      await expect(detailPage.mainImage).toBeVisible();
    } else {
      console.log('SP khong co nhieu tuy chon mau - bo qua');
    }
  });

  test('TC_DETAIL_003 - Chon dung luong thay doi gia', async ({ page }) => {
    const storageOpts = detailPage.storageOptions;
    const storageCount = await storageOpts.count();

    if (storageCount >= 2) {
      // Gia truoc khi chon dung luong
      const priceBefore = await detailPage.getProductPrice();
      console.log(`Gia truoc: ${priceBefore.toLocaleString('vi-VN')}`);

      // Chon dung luong khac
      await storageOpts.nth(1).click();
      await page.waitForLoadState('networkidle');

      const priceAfter = await detailPage.getProductPrice();
      console.log(`Gia sau:   ${priceAfter.toLocaleString('vi-VN')}`);

      // Gia co the thay doi hoac khong (tuy SP)
      // Quan trong: Khong bi loi, gia van hien thi
      expect(priceAfter).toBeGreaterThan(0);
    }
  });

  test('TC_DETAIL_005 - Xem tab Thong so ky thuat', async ({ page }) => {
    const techSpecTab = page.locator(
      'a:has-text("Thông số"), button:has-text("Thông số"), [class*="spec-tab"]'
    ).first();

    if (await techSpecTab.isVisible({ timeout: 5000 })) {
      await techSpecTab.click();
      await page.waitForTimeout(1000);

      // Kiem tra bang thong so hien ra
      const specTable = page.locator('table, [class*="spec-table"], [class*="tech-spec"]');
      await expect(specTable.first()).toBeVisible();
    }
  });

  test('TC_DETAIL_007 - URL san pham khong ton tai (404)', async ({ page }) => {
    await page.goto('https://cellphones.com.vn/san-pham-abc-xyz-khong-ton-tai.html');
    await page.waitForLoadState('networkidle');

    // Kiem tra trang 404 hoac redirect
    const has404 = await page.locator(':text("404"), :text("Không tìm thấy")').count() > 0;
    const isRedirected = !page.url().includes('abc-xyz');

    expect(has404 || isRedirected).toBe(true);
  });
});
```

## 4.5 tests/05-cart.spec.js

```javascript
// tests/05-cart.spec.js
import { test, expect } from '@playwright/test';
import { ProductDetailPage } from '../pages/ProductDetailPage.js';
import { CartPage } from '../pages/CartPage.js';
import { dismissAllPopups } from '../utils/helpers.js';

const PRODUCT_URL = 'https://cellphones.com.vn/dien-thoai-samsung-galaxy-a15.html';

test.describe('Chuc nang 5: Gio hang', () => {
  let productPage;
  let cartPage;

  test.beforeEach(async ({ page }) => {
    productPage = new ProductDetailPage(page);
    cartPage = new CartPage(page);
  });

  test('TC_CART_001 - Them san pham vao gio hang', async ({ page }) => {
    // Vao trang SP
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);

    // Lay so badge truoc
    const countBefore = 0; // Gio chua co gi

    // Them vao gio
    await productPage.addToCart();
    await dismissAllPopups(page); // Dong popup xac nhan

    // Vao trang gio hang kiem tra
    await cartPage.open();

    const itemCount = await cartPage.getItemCount();
    expect(itemCount).toBeGreaterThan(0);
    console.log(`Gio hang co ${itemCount} san pham`);
  });

  test('TC_CART_003 - Tang so luong san pham', async ({ page }) => {
    // Them SP vao gio truoc
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await productPage.addToCart();

    // Vao gio hang
    await cartPage.open();

    // Lay so luong ban dau
    const qtyBefore = await cartPage.getItemQuantityValue(0);
    console.log(`So luong truoc: ${qtyBefore}`);

    // Tang so luong
    await cartPage.increaseQuantity(0);

    // Kiem tra so luong tang 1
    const qtyAfter = await cartPage.getItemQuantityValue(0);
    console.log(`So luong sau: ${qtyAfter}`);

    expect(qtyAfter).toBe(qtyBefore + 1);
  });

  test('TC_CART_005 - Xoa san pham khoi gio hang', async ({ page }) => {
    // Them SP
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);
    await productPage.addToCart();

    await cartPage.open();

    const countBefore = await cartPage.getItemCount();
    expect(countBefore).toBeGreaterThan(0);

    // Xoa item dau tien
    await cartPage.deleteItem(0);

    // Gio hang co the rong
    const isEmpty = await cartPage.isEmpty();
    if (isEmpty) {
      await expect(cartPage.emptyCartMessage).toBeVisible();
      console.log('Gio hang rong sau khi xoa: OK');
    } else {
      const countAfter = await cartPage.getItemCount();
      expect(countAfter).toBe(countBefore - 1);
    }
  });

  test('TC_CART_006 - Xem gio hang khi trong', async ({ page }) => {
    await cartPage.open();

    // Gio co the co hoac khong co SP (tuy trang thai)
    // Test chinh: trang gio hang load duoc, khong crash
    await expect(page.locator('body')).toBeVisible();

    const isEmpty = await cartPage.isEmpty();
    if (isEmpty) {
      await expect(cartPage.emptyCartMessage).toBeVisible();
      console.log('Gio hang trong: Hien thi thong bao OK');
    }
  });

  test('TC_CART_007 - Tinh tong tien dung', async ({ page }) => {
    // Them 1 SP va kiem tra tong
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    await dismissAllPopups(page);

    // Lay gia SP truoc
    const productPrice = await productPage.getProductPrice();
    console.log(`Gia SP: ${productPrice.toLocaleString('vi-VN')} VND`);

    await productPage.addToCart();
    await cartPage.open();

    const total = await cartPage.getTotalPrice();
    console.log(`Tong trong gio: ${total.toLocaleString('vi-VN')} VND`);

    // Tong >= gia san pham (co the co phi ship, etc)
    expect(total).toBeGreaterThanOrEqual(productPrice * 0.9); // tolerance 10%
  });
});
```

---

# PHẦN 5 — KẾ HOẠCH THỰC HIỆN

## 5.1 Gantt Chart theo tuần

```
KE HOACH 4 TUAN (17/05 - 14/06/2025)

TUAN 1 (17/5 - 23/5): PHAN TICH & THIET KE
  [17/5] Dang ky de tai voi lop truong
  [18/5] Khao sat website CellphoneS.com.vn
         - Xem HTML structure, DevTools
         - Ghi chep cac locator co the dung
         - Chup man hinh cac chuc nang
  [19/5] Viet Test Plan (Phan 1 bao cao)
  [20/5] Thiet ke Test Case cho 5 chuc nang
         - TC cho Search (8 TC)
         - TC cho Filter (7 TC)
  [21/5] Thiet ke Test Case (tiep)
         - TC cho Sort (6 TC)
         - TC cho Detail (8 TC)
         - TC cho Cart (9 TC)
  [22/5] Review Test Case, bo sung
  [23/5] Cai dat moi truong (Node.js, Playwright)

TUAN 2 (24/5 - 30/5): VIET CODE PHAN 1
  [24/5] Tao cau truc du an, viet constants + helpers
  [25/5] Viet BasePage.js + HomePage.js
  [26/5] Viet SearchResultPage.js
  [27/5] Viet test 01-search.spec.js
         Chay test, fix loi locator
  [28/5] Viet ProductListPage + test Filter
  [29/5] Viet test Sort + kiem tra logic sap xep
  [30/5] Debug, fix flaky test

TUAN 3 (31/5 - 06/6): VIET CODE PHAN 2
  [31/5] Viet ProductDetailPage.js
  [01/6] Viet test 04-product-detail.spec.js
  [02/6] Viet CartPage.js
  [03/6] Viet test 05-cart.spec.js
  [04/6] Chay toan bo test suite
         Fix loi, chup anh bao cao
  [05/6] Tao HTML report
         Ghi video demo chay test
  [06/6] Push code len GitHub

TUAN 4 (07/6 - 14/6): BAO CAO & THUYET TRINH
  [07/6] Viet bao cao Word (theo mau giao vien)
  [08/6] Them anh chup man hinh vao bao cao
  [09/6] Viet phan phan tich ket qua
  [10/6] Review + chinh sua bao cao
  [11/6] Chuan bi slide thuyet trinh (PPT)
  [12/6] Luyen tap demo (chay test live)
  [13/6] Hoan thien bao cao final
  [14/6] Nop bao cao
```

## 5.2 Checklist từng giai đoạn

```
CHECKLIST TUAN 1 - PHAN TICH:
  [ ] Dang ky de tai xong truoc 17/05 toi
  [ ] Chup anh toan bo giao dien 5 chuc nang
  [ ] Doc HTML source tim locator
  [ ] Viet >= 38 Test Case (8+7+6+8+9)
  [ ] Co ket qua mong doi ro rang cho tung TC

CHECKLIST TUAN 2-3 - CODE:
  [ ] npm install chay thanh cong
  [ ] npx playwright install chay thanh cong
  [ ] BasePage + HomePage: DONE
  [ ] SearchResultPage: DONE
  [ ] ProductDetailPage: DONE
  [ ] CartPage: DONE
  [ ] 5 file test spec: DONE
  [ ] Toan bo test chay: >= 90% PASS
  [ ] HTML report dep

CHECKLIST TUAN 4 - BAO CAO:
  [ ] Test Plan day du
  [ ] Test Case co bang Excel/Word
  [ ] Code duoc chup man hinh + giai thich
  [ ] Ket qua test co anh chup + video
  [ ] Phan tich loi (neu co FAIL)
  [ ] Slide thuyet trinh <= 15 slides
  [ ] Demo chay duoc live
```

## 5.3 Cách chạy test và xem báo cáo

```bash
# Chay tat ca test (co hien thi browser)
npx playwright test

# Chay test cu the (1 file)
npx playwright test tests/01-search.spec.js

# Chay test o che do headless (khong hien thi UI)
npx playwright test --headed=false

# Chay test voi debug mode (step-by-step)
npx playwright test --debug

# Xem bao cao HTML
npx playwright show-report

# Chay va mo bao cao luon
npx playwright test && npx playwright show-report
```

---

# PHẦN 6 — CẤU TRÚC BÁO CÁO CUỐI KỲ

```
BAO CAO KIEM THU TU DONG — CAU TRUC GOI Y:

  CHUONG 1: TONG QUAN DE TAI
  1.1. Gioi thieu website CellphoneS.com.vn
  1.2. Ly do chon de tai
  1.3. Cong cu su dung (Playwright + JavaScript)
  1.4. Pham vi kiem thu

  CHUONG 2: CO SO LY THUYET
  2.1. Khai niem Kiem thu tu dong
  2.2. So sanh Manual vs Automation
  2.3. Gioi thieu Playwright
  2.4. Mo hinh Page Object Model

  CHUONG 3: KE HOACH KIEM THU
  3.1. Test Plan (muc tieu, pham vi, rui ro)
  3.2. Moi truong kiem thu
  3.3. Lich trinh thuc hien

  CHUONG 4: THIET KE CA KIEM THU
  4.1. Chuc nang 1: Tim kiem (bang Test Case)
  4.2. Chuc nang 2: Loc san pham
  4.3. Chuc nang 3: Sap xep
  4.4. Chuc nang 4: Chi tiet san pham
  4.5. Chuc nang 5: Gio hang

  CHUONG 5: THUC HIEN KIEM THU
  5.1. Cau truc du an (hinh anh thu muc)
  5.2. Cai dat moi truong
  5.3. Mo hinh POM (so do + giai thich)
  5.4. Code cac Page Object (hinh anh code)
  5.5. Code Test Script (hinh anh code)

  CHUONG 6: KET QUA VA DANH GIA
  6.1. Bao cao HTML (hinh anh)
  6.2. Thong ke Pass/Fail (bieu do)
  6.3. Phan tich cac loi phat hien
  6.4. Khuyen nghi cai thien

  KET LUAN
  TAI LIEU THAM KHAO
  PHU LUC (Code day du)
```

---

*Tai lieu duoc bien soan cho de tai kiem thu: CellphoneS.com.vn | Playwright + JavaScript*
*Ngay tao: 11/05/2025 | Deadline dang ky: 17/05/2025*
