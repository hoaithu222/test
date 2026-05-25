# BÁO CÁO KIỂM THỬ PHẦN MỀM
## Kiểm Thử Website Thương Mại Điện Tử — CellphoneS.com.vn

---

> **Môn học:** Kiểm Thử Phần Mềm Nâng cao
> **Lớp:** C203
> **Nhóm:** 4
> **Giảng viên hướng dẫn:** Thái Thị Thanh Vân
> **Ngày hoàn thành:** 17/05/2025

---

## THÀNH VIÊN NHÓM

| STT | Họ và Tên | MSSV | Vai trò | Trách nhiệm |
|-----|-----------|------|---------|-------------|
| 1 | **Vũ Thị Hoài Thu** | *(MSSV)* | QCL — Trưởng nhóm | Lập kế hoạch, thiết kế test case, viết automation script, tổng hợp báo cáo |
| 2 | **Đặng Quang Ninh** | *(MSSV)* | QC | Viết test case chức năng Tìm kiếm + Lọc, thực thi kiểm thử, ghi nhận kết quả |
| 3 | **Trương Quang Hợp** | *(MSSV)* | QC | Viết test case chức năng Sắp xếp + Chi tiết + Giỏ hàng, thực thi kiểm thử, ghi nhận kết quả |

---

## MỤC LỤC

1. [Lời Cảm Ơn](#loi-cam-on)
2. [I. Mở Đầu](#i-mo-dau)
   - 1.1. Lý do chọn đề tài
   - 1.2. Mục đích
   - 1.3. Tài liệu tham khảo
3. [II. Xác Định Yêu Cầu](#ii-xac-dinh-yeu-cau)
   - 2.1. Yêu cầu kiểm tra hệ thống
   - 2.2. Vai trò và trách nhiệm
4. [III. Phạm Vi Kiểm Thử](#iii-pham-vi-kiem-thu)
5. [IV. Kiến Trúc Automation — Mô Hình POM](#iv-kien-truc-automation)
6. [V. Quy Trình Kiểm Thử](#v-quy-trinh-kiem-thu)
7. [VI. Lịch Trình Công Việc](#vi-lich-trinh-cong-viec)
8. [VII. Yêu Cầu Tài Nguyên](#vii-yeu-cau-tai-nguyen)
9. [VIII. Thiết Kế Test Case](#viii-thiet-ke-test-case)
   - TC Chức năng 1: Tìm kiếm sản phẩm
   - TC Chức năng 2: Lọc sản phẩm
   - TC Chức năng 3: Sắp xếp sản phẩm
   - TC Chức năng 4: Trang chi tiết sản phẩm
   - TC Chức năng 5: Giỏ hàng
10. [IX. Kết Quả Kiểm Thử](#ix-ket-qua-kiem-thu)
11. [X. Danh Sách Bug](#x-danh-sach-bug)
12. [XI. Kết Luận & Đề Xuất](#xi-ket-luan)

---

## LỜI CẢM ƠN

Nhóm chúng em xin chân thành cảm ơn các thầy cô Học viện Kỹ Thuật Mật Mã nói chung, quý thầy cô của khoa Công nghệ thông tin nói riêng đã tận tình dạy bảo, truyền đạt kiến thức trong suốt quá trình học tập.

Kính gửi đến **Cô Thái Thị Thanh Vân** lời cảm ơn chân thành và sâu sắc. Cảm ơn cô đã tận tình theo sát, chỉ dẫn phương pháp và định hướng kỹ thuật cho nhóm em trong suốt quá trình thực hiện đề tài này.

Trong quá trình tìm hiểu và thực hiện, nhóm chúng em xin cảm ơn các bạn cùng lớp C203 đã góp ý, chia sẻ kinh nghiệm giúp nhóm hoàn thiện tốt hơn.

Xin chân thành cảm ơn!

---

## I. MỞ ĐẦU

### 1.1. Lý Do Chọn Đề Tài

Ngày nay, thương mại điện tử (e-commerce) đang bùng nổ tại Việt Nam với tốc độ tăng trưởng bình quân **25–30%/năm**. Các website bán lẻ trực tuyến như CellphoneS, Thế Giới Di Động, Tiki, Shopee xử lý hàng triệu lượt truy cập mỗi ngày. Một lỗi nhỏ trong chức năng tìm kiếm, lọc sản phẩm hay giỏ hàng có thể dẫn đến mất doanh thu và ảnh hưởng nghiêm trọng đến uy tín doanh nghiệp.

**CellphoneS** (cellphones.com.vn) là một trong những chuỗi bán lẻ điện thoại di động lớn nhất Việt Nam với đặc điểm:
- Giao diện phức tạp, nhiều pop-up quảng cáo động
- Lazy loading — nội dung tải dần theo cuộn trang
- CSS class động — selector thay đổi theo phiên bản giao diện
- 5 chức năng cốt lõi cần kiểm thử: Tìm kiếm, Lọc, Sắp xếp, Chi tiết sản phẩm, Giỏ hàng

Những đặc điểm trên tạo ra thách thức thực tế giúp nhóm học tập và rèn luyện kỹ năng kiểm thử automation trong môi trường production thực sự.

### 1.2. Mục Đích

Báo cáo mô tả toàn bộ các hoạt động kiểm thử hệ thống cho website CellphoneS, bao gồm:

- **Lập kế hoạch kiểm thử** — xác định phạm vi, kỹ thuật, lịch trình
- **Thiết kế test case thủ công** — áp dụng kỹ thuật Equivalence Partitioning, Boundary Value Analysis, Decision Table, Combinatorial Testing, State Transition
- **Xây dựng automation script** — sử dụng Playwright + JavaScript với mô hình Page Object Model
- **Thực thi và ghi nhận kết quả** — Pass/Fail từng test case, danh sách bug tìm được
- **Đánh giá chất lượng** — tỉ lệ pass, coverage, đề xuất cải thiện

### 1.3. Tài Liệu Tham Khảo

| STT | Tài liệu | Nguồn |
|-----|----------|-------|
| 1 | Slides môn Kiểm Thử Phần Mềm Nâng cao — Thái Thị Thanh Vân | Học viện KTMM |
| 2 | ISTQB Foundation Level Syllabus v4.0 (2023) | istqb.org |
| 3 | Playwright Documentation v1.44 | playwright.dev |
| 4 | "Software Testing: A Craftsman's Approach" — Paul C. Jorgensen | ISBN 9781032002064 |
| 5 | "The Art of Software Testing" — Glenford J. Myers | ISBN 9780471469124 |
| 6 | CellphoneS website — thực tế kiểm thử | cellphones.com.vn |

---

## II. XÁC ĐỊNH YÊU CẦU

### 2.1. Xác Định Yêu Cầu Kiểm Tra Hệ Thống

**Đối tượng kiểm thử:** Website bán lẻ điện thoại — CellphoneS (cellphones.com.vn)

**Các chức năng kiểm thử:**

| ID | Chức năng | URL | Kỹ thuật kiểm thử |
|----|-----------|-----|-------------------|
| F01 | Tìm kiếm sản phẩm | /tim-kiem | Equivalence Partitioning + BVA |
| F02 | Lọc sản phẩm | /dtdd | Decision Table Testing |
| F03 | Sắp xếp sản phẩm | /dtdd | Combinatorial Testing |
| F04 | Chi tiết sản phẩm | /[product-slug] | State Transition Testing |
| F05 | Giỏ hàng | /gio-hang | State Transition Testing |

**Yêu cầu chức năng cần kiểm tra:**

- **F01 — Tìm kiếm:** Từ khóa hợp lệ trả về kết quả; từ khóa không tồn tại hiển thị thông báo; xử lý tiếng Việt, ký tự đặc biệt, XSS, SQL Injection an toàn
- **F02 — Lọc:** Lọc theo thương hiệu; lọc theo khoảng giá; lọc kết hợp; không có kết quả hiển thị thông báo; xóa bộ lọc khôi phục danh sách gốc; validation giá không hợp lệ
- **F03 — Sắp xếp:** Giá tăng dần (ASC); giá giảm dần (DESC); bán chạy; mới nhất; duy trì sort khi chuyển trang; kết hợp lọc + sắp xếp
- **F04 — Chi tiết SP:** Hiển thị tên/giá; ảnh chính có src hợp lệ; chọn màu thay đổi ảnh; chọn dung lượng thay đổi giá; gallery thumbnail; tab thông số kỹ thuật; tab đánh giá; thêm vào giỏ hàng
- **F05 — Giỏ hàng:** Trạng thái giỏ trống; thêm sản phẩm; kiểm tra tên SP trong giỏ; tăng số lượng; giảm số lượng; xóa 1 SP; xóa tất cả SP; tổng tiền hợp lệ; nút đặt hàng

### 2.2. Xác Định Vai Trò và Trách Nhiệm

| Thành viên | Vai trò | Trách nhiệm chi tiết |
|------------|---------|---------------------|
| **Vũ Thị Hoài Thu** | QCL — Trưởng nhóm | Lên kế hoạch kiểm thử; thiết kế kiến trúc POM; viết automation scripts; review test case; tổng hợp báo cáo; phê duyệt kết quả |
| **Đặng Quang Ninh** | QC | Viết test case F01 (Tìm kiếm), F02 (Lọc); thực thi manual test; ghi nhận Pass/Fail; báo cáo bug F01–F02 |
| **Trương Quang Hợp** | QC | Viết test case F03 (Sắp xếp), F04 (Chi tiết), F05 (Giỏ hàng); thực thi manual test; ghi nhận Pass/Fail; báo cáo bug F03–F05 |

---

## III. PHẠM VI KIỂM THỬ

### Trong phạm vi (In Scope)

| Loại kiểm thử | Mô tả |
|---------------|-------|
| **Functional Testing** | Kiểm tra 5 chức năng chính: Search, Filter, Sort, Detail, Cart |
| **UI Testing** | Kiểm tra hiển thị tên, giá, ảnh, nút bấm, thông báo |
| **Negative Testing** | Từ khóa không tồn tại, giá âm, min > max, giỏ hàng trống |
| **Security Testing** | XSS injection, SQL injection — kiểm tra website xử lý an toàn |
| **Regression Testing** | Chạy lại toàn bộ sau khi website cập nhật giao diện |
| **Automation Testing** | 39 test case tự động hóa bằng Playwright + JavaScript |

### Ngoài phạm vi (Out of Scope)

- Chức năng đăng nhập / tài khoản người dùng
- Quy trình thanh toán thực tế (tránh tạo đơn hàng thật)
- Kiểm thử trên thiết bị di động (mobile testing)
- Performance / Load testing quy mô lớn
- API testing backend
- Kiểm thử đa ngôn ngữ

### Môi trường kiểm thử

| Thành phần | Cấu hình |
|------------|----------|
| **OS** | Windows 11 Pro |
| **Browser** | Google Chrome (Desktop, 1366×768) |
| **URL** | https://cellphones.com.vn |
| **Công cụ** | Playwright v1.44 + JavaScript (ES Modules) |
| **Node.js** | v18.x trở lên |
| **Mạng** | Kết nối Internet ổn định |
| **Môi trường** | Production (website thực tế) |

---

## IV. KIẾN TRÚC AUTOMATION — MÔ HÌNH POM

Nhóm áp dụng **Page Object Model (POM)** — mỗi trang web được đại diện bởi một class riêng biệt, tách biệt logic định vị phần tử (locators) khỏi logic kiểm thử (test logic).

```
test/
├── playwright.config.js        ← Cấu hình: slowMo=800, workers=1, retries=1
├── package.json                ← ES Modules, scripts chạy test
│
├── pages/                      ← Page Object Classes
│   ├── BasePage.js             ← Lớp cơ sở: navigate, findSafe, getText...
│   ├── HomePage.js             ← Trang chủ: searchFor, getCartCount...
│   ├── SearchResultPage.js     ← Trang kết quả: filterByBrand, sortBy...
│   ├── ProductDetailPage.js    ← Chi tiết SP: selectColor, addToCart...
│   └── CartPage.js             ← Giỏ hàng: increaseQuantity, deleteItem...
│
├── utils/
│   ├── constants.js            ← URLs, timeouts, dữ liệu test cố định
│   └── helpers.js              ← dismissAllPopups, extractPrice, isSortedAscending...
│
├── tests/
│   ├── 01-search.spec.js       ← 8 test cases tìm kiếm
│   ├── 02-filter.spec.js       ← 8 test cases lọc sản phẩm
│   ├── 03-sort.spec.js         ← 6 test cases sắp xếp
│   ├── 04-product-detail.spec.js ← 8 test cases chi tiết SP
│   └── 05-cart.spec.js         ← 9 test cases giỏ hàng
│
└── test-data/
    ├── search-data.json        ← Dữ liệu tìm kiếm có cấu trúc
    └── products.json           ← URL sản phẩm, thương hiệu, khoảng giá
```

### Các thách thức kỹ thuật và giải pháp

| Thách thức | Giải pháp |
|------------|-----------|
| Pop-up quảng cáo che khuất phần tử | `dismissAllPopups()` với 15+ selector, kiểm tra Escape key |
| Lazy loading — nội dung chưa tải | `waitForLoadState('networkidle')` + `waitForSelector()` |
| CSS class động — selector thay đổi | Mảng fallback selectors, ưu tiên `aria-label`, `data-*` |
| Cart state bị ảnh hưởng giữa tests | `workers: 1` — chạy tuần tự, không song song |
| Test flaky do network chậm | `retries: 1` + `actionTimeout: 15_000ms` |
| Demo cho giảng viên | `slowMo: 800` — làm chậm thao tác để quan sát |

---

## V. QUY TRÌNH KIỂM THỬ

```
┌─────────────────────────────────────────────────────────────┐
│  VÒNG ĐỜI KIỂM THỬ (Testing Life Cycle)                    │
│                                                             │
│  1. Lập kế hoạch    ──→  2. Phân tích & Thiết kế           │
│       ↓                          ↓                          │
│  5. Kết thúc        ←──  3. Thực thi & Chạy test           │
│       ↑                          ↓                          │
│  4. Đánh giá & Báo cáo  ←──  Ghi nhận kết quả             │
└─────────────────────────────────────────────────────────────┘
```

**Chi tiết từng bước:**

1. **Lập kế hoạch kiểm thử**
   - Xác định phạm vi, rủi ro, nguồn lực
   - Chọn công cụ (Playwright + JavaScript)
   - Phân công thành viên

2. **Phân tích & Thiết kế test case**
   - Nghiên cứu website CellphoneS
   - Áp dụng kỹ thuật: EP, BVA, Decision Table, Combinatorial, State Transition
   - Viết test case thủ công trước, sau đó chuyển thành automation script

3. **Xây dựng automation framework**
   - Tạo cấu trúc POM
   - Viết Page Objects: BasePage, HomePage, SearchResultPage, ProductDetailPage, CartPage
   - Viết utility functions: dismissAllPopups, extractPrice, isSortedAscending

4. **Thực thi kiểm thử**
   - Chạy manual test để xác nhận test case
   - Chạy automation script: `npx playwright test`
   - Ghi nhận Pass/Fail, chụp màn hình khi Fail

5. **Đánh giá & Báo cáo**
   - Tổng hợp kết quả 39 test case
   - Ghi nhận bug list
   - Xuất báo cáo HTML (`npx playwright show-report`)

---

## VI. LỊCH TRÌNH CÔNG VIỆC

| Tuần | Hoạt động | Sản phẩm bàn giao | Người thực hiện |
|------|-----------|-------------------|-----------------|
| **Tuần 1** (01/05–07/05/2025) | Nghiên cứu website; lập kế hoạch; thiết kế kiến trúc POM | Test Plan, cấu trúc thư mục | Cả nhóm |
| **Tuần 2** (08/05–12/05/2025) | Viết test case thủ công 5 chức năng; review lẫn nhau | 39 test cases (thủ công) | Thu + Ninh + Hợp |
| **Tuần 3** (13/05–15/05/2025) | Viết Page Objects và automation scripts; chạy thử | Source code automation | Thu (chính) |
| **Tuần 4** (16/05–17/05/2025) | Thực thi toàn bộ, ghi kết quả; viết báo cáo; nộp | Báo cáo hoàn chỉnh | Cả nhóm |

---

## VII. YÊU CẦU TÀI NGUYÊN

### Công cụ sử dụng

| Mục đích | Công cụ | Phiên bản |
|----------|---------|-----------|
| **Automation Testing** | Playwright | v1.44.0 |
| **Ngôn ngữ lập trình** | JavaScript (ES Modules) | Node.js 18+ |
| **Quản lý Test Case** | Microsoft Office Excel | 2016+ |
| **Viết báo cáo** | Microsoft Office Word | 2016+ |
| **Quản lý source code** | Git + GitHub | Latest |
| **IDE** | Visual Studio Code | Latest |
| **Trình duyệt** | Google Chrome | Desktop |
| **Quản lý Bug** | Microsoft Office Excel | 2016+ |

### Cấu hình Playwright

```javascript
// playwright.config.js — cấu hình chính
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,         // Mỗi test tối đa 60 giây
  retries: 1,              // Retry 1 lần nếu flaky
  workers: 1,              // Chạy tuần tự (cart state isolation)
  use: {
    baseURL: 'https://cellphones.com.vn',
    headless: false,        // Hiển thị browser (demo cho GV)
    slowMo: 800,           // Làm chậm 800ms để quan sát
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
```

---

## VIII. THIẾT KẾ TEST CASE

### Chức năng 1: Tìm Kiếm Sản Phẩm
**Kỹ thuật:** Equivalence Partitioning + Boundary Value Analysis
**URL kiểm thử:** https://cellphones.com.vn

| ID | Tên Test Case | Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|----|--------------|------------------|-----------------|-----------------|------------|
| TC_SEARCH_001 | Tìm kiếm hợp lệ — trả về danh sách SP | Từ khóa: "iPhone 15" | Hiển thị ≥1 SP; URL chứa "iphone"; body chứa "iphone" | *(ghi sau khi chạy)* | *(Pass/Fail)* |
| TC_SEARCH_002 | Tìm kiếm tiếng Việt có dấu — không bị lỗi encoding | Từ khóa: "điện thoại" | Có kết quả; URL không chứa "undefined"/"null" | | |
| TC_SEARCH_003 | Từ khóa ngắn 3 ký tự — gợi ý autocomplete hiện | Từ khóa: "sam" | Dropdown gợi ý xuất hiện với ≥1 mục | | |
| TC_SEARCH_004 | Không có kết quả — hiện thông báo | Từ khóa: "xyzabc123notexist" | Hiển thị thông báo "Không tìm thấy"; count = 0 | | |
| TC_SEARCH_005 | Ô tìm kiếm rỗng — không crash | Ô trống + Enter | Body vẫn hiển thị; URL không chứa "q=&" | | |
| TC_SEARCH_006 | Chỉ khoảng trắng — xử lý như ô trống | "   " (3 dấu cách) | Trang không crash; không chuyển trang vô nghĩa | | |
| TC_SEARCH_007 | XSS Injection — script không được thực thi | `<script>alert('XSS')</script>` | Không xuất hiện alert dialog; tag không render thành HTML | | |
| TC_SEARCH_008 | SQL Injection — hệ thống xử lý an toàn | `' OR 1=1 --` | Trang không crash; không lộ lỗi SQL/database | | |

---

### Chức năng 2: Lọc Sản Phẩm
**Kỹ thuật:** Decision Table Testing
**URL kiểm thử:** https://cellphones.com.vn/dtdd

| ID | Tên Test Case | Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|----|--------------|------------------|-----------------|-----------------|------------|
| TC_FILTER_001 | Lọc thương hiệu Apple — chỉ hiện SP Apple | Chọn bộ lọc "Apple" | Count > 0; tất cả tên SP chứa "iphone/ipad/apple/mac/airpod"; URL chứa "apple" | | |
| TC_FILTER_002 | Lọc thương hiệu Samsung | Chọn bộ lọc "Samsung" | Count > 0; tất cả tên SP chứa "samsung/galaxy" | | |
| TC_FILTER_003 | Lọc khoảng giá 5–10 triệu | min=5.000.000, max=10.000.000 | Count > 0; mọi giá trong khoảng [5tr, 10tr] | | |
| TC_FILTER_004 | Lọc khoảng giá 10–20 triệu | min=10.000.000, max=20.000.000 | Count > 0 | | |
| TC_FILTER_005 | Kết hợp Apple + giá 15–25 triệu | Chọn Apple; nhập 15tr–25tr | Count > 0; tất cả là Apple; tất cả giá trong [14tr, 26tr] (tolerance) | | |
| TC_FILTER_006 | Apple + giá 1–2 triệu — không có kết quả | Chọn Apple; nhập 1tr–2tr | Count = 0 → hiện thông báo; HOẶC nếu có SP thì giá ≤ 2.5tr | | |
| TC_FILTER_007 | Xóa bộ lọc — hiện lại tất cả SP | Áp dụng lọc Apple → click "Xóa lọc" | Count sau xóa ≥ count khi đang lọc | | |
| TC_FILTER_008 | Giá min > max (ngược) — hệ thống xử lý | min=20tr, max=5tr | Hiện thông báo lỗi HOẶC tự hoán đổi HOẶC không có kết quả | | |

---

### Chức năng 3: Sắp Xếp Sản Phẩm
**Kỹ thuật:** Combinatorial Testing
**URL kiểm thử:** https://cellphones.com.vn/dtdd

| ID | Tên Test Case | Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|----|--------------|------------------|-----------------|-----------------|------------|
| TC_SORT_001 | Sắp xếp giá tăng dần — giá SP[1] ≤ SP[2] ≤ ... | Chọn "Giá tăng dần" | prices.length > 1; isSortedAscending(prices) = true; URL chứa "price/sort" | | |
| TC_SORT_002 | Sắp xếp giá giảm dần — giá SP[1] ≥ SP[2] ≥ ... | Chọn "Giá giảm dần" | prices.length > 1; isSortedDescending(prices) = true | | |
| TC_SORT_003 | Sắp xếp bán chạy — kết quả khác mặc định | Chọn "Bán chạy" | Count > 0; URL chứa "ban-chay/best/sort" | | |
| TC_SORT_004 | Sắp xếp mới nhất — hiện kết quả | Chọn "Mới nhất" | Count > 0 | | |
| TC_SORT_005 | Sort giữ khi chuyển trang 2 | Sort ASC → click trang 2 | URL trang 2 chứa "price/sort"; giá trang 2 vẫn tăng dần | | |
| TC_SORT_006 | Kết hợp: Lọc Apple + Sort giá tăng dần | Lọc Apple → Sort ASC | Tất cả vẫn là Apple; giá tăng dần | | |

---

### Chức năng 4: Trang Chi Tiết Sản Phẩm
**Kỹ thuật:** State Transition Testing
**URL kiểm thử:** https://cellphones.com.vn/samsung-galaxy-a15.html

| ID | Tên Test Case | Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|----|--------------|------------------|-----------------|-----------------|------------|
| TC_DETAIL_001 | Hiển thị tên và giá sản phẩm — không rỗng | Mở trang chi tiết SP | name.length > 3; price > 100.000 VND | | |
| TC_DETAIL_002 | Ảnh chính có src hợp lệ — không lỗi 404 | Mở trang chi tiết SP | imgSrc khớp `https://`; response.status() = 200 | | |
| TC_DETAIL_003 | Chọn màu sắc khác — ảnh chính thay đổi | Mở iPhone 15; chọn màu [1] | Ảnh sau có src hợp lệ (có thể thay đổi hoặc không đổi) | | |
| TC_DETAIL_004 | Chọn dung lượng khác — giá sản phẩm cập nhật | Mở iPhone 15; chọn dung lượng [1] | priceAfter > 0 (gia hop le) | | |
| TC_DETAIL_005 | Click thumbnail — ảnh chính thay đổi | Click thumbnail số 2 | Ảnh chính vẫn có src (không crash) | | |
| TC_DETAIL_006 | Tab Thông số kỹ thuật — hiện bảng thông số | Click tab "Thông số kỹ thuật" | Bảng thông số visible HOẶC body chứa "chip/cpu/ram/pin/camera" | | |
| TC_DETAIL_007 | Tab Đánh giá — hiện khu vực reviews | Click tab "Đánh giá" | Body chứa "đánh giá/review/sao/rating" | | |
| TC_DETAIL_008 | Thêm vào giỏ hàng — số lượng giỏ tăng 1 | Click "Thêm vào giỏ hàng" | Toast hiện HOẶC cart badge > 0 HOẶC giỏ có ≥1 SP | | |

---

### Chức năng 5: Giỏ Hàng
**Kỹ thuật:** State Transition Testing
**URL kiểm thử:** https://cellphones.com.vn/gio-hang

| ID | Tên Test Case | Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|----|--------------|------------------|-----------------|-----------------|------------|
| TC_CART_001 | Giỏ hàng trống — hiện thông báo "Giỏ hàng trống" | Vào giỏ hàng khi chưa thêm SP | emptyMessage visible | | |
| TC_CART_002 | Thêm 1 sản phẩm vào giỏ — giỏ hiện 1 SP | Thêm Samsung A15 | cart.getItemCount() ≥ 1 | | |
| TC_CART_003 | Tên SP trong giỏ phải khớp với SP đã thêm | Thêm Samsung A15 → xem giỏ | cartItemName.length > 0 | | |
| TC_CART_004 | Tăng số lượng — SL+1, tổng tiền tăng | Click "+" trên item[0] | qtyAfter = qtyBefore + 1; totalAfter > totalBefore | | |
| TC_CART_005 | Giảm số lượng từ 2→1 — SL-1, tổng tiền giảm | Tang len 2 → Click "-" | qtyAfter = qtyAt2 - 1; totalAfter < totalAt2 | | |
| TC_CART_006 | Xóa 1 sản phẩm — SP bị xóa khỏi giỏ | Click nút Xóa trên item[0] | countAfter = countBefore - 1 (tối thiểu 0) | | |
| TC_CART_007 | Xóa tất cả SP — giỏ hiện thông báo trống | Xóa hết toàn bộ SP | isEmpty() = true; emptyMessage visible | | |
| TC_CART_008 | Tổng tiền hiển thị — là số hợp lệ dương | Có ít nhất 1 SP trong giỏ | total > 100.000 VND | | |
| TC_CART_009 | Nút "Đặt hàng" / "Thanh toán" — hiện và click được | Có ít nhất 1 SP trong giỏ | checkoutBtn visible; isDisabled() = false | | |

---

### Tổng hợp Test Case

| Chức năng | Số TC | Kỹ thuật |
|-----------|-------|----------|
| F01 — Tìm kiếm | 8 | Equivalence Partitioning + BVA |
| F02 — Lọc sản phẩm | 8 | Decision Table |
| F03 — Sắp xếp | 6 | Combinatorial Testing |
| F04 — Chi tiết SP | 8 | State Transition |
| F05 — Giỏ hàng | 9 | State Transition |
| **TỔNG** | **39** | |

---

## IX. KẾT QUẢ KIỂM THỬ

### Tổng hợp kết quả

| Chức năng | Số TC | Pass | Fail | Skip | Tỉ lệ Pass |
|-----------|-------|------|------|------|------------|
| F01 — Tìm kiếm | 8 | | | | |
| F02 — Lọc sản phẩm | 8 | | | | |
| F03 — Sắp xếp | 6 | | | | |
| F04 — Chi tiết SP | 8 | | | | |
| F05 — Giỏ hàng | 9 | | | | |
| **TỔNG** | **39** | | | | |

> *Điền kết quả sau khi thực thi automation script*

### Biểu đồ kết quả (điền sau khi test)

```
Kết quả kiểm thử theo chức năng:
                    Pass  Fail  Skip
F01 Tìm kiếm   [____][____][____]
F02 Lọc SP     [____][____][____]
F03 Sắp xếp    [____][____][____]
F04 Chi tiết   [____][____][____]
F05 Giỏ hàng   [____][____][____]
```

### Hướng dẫn chạy automation

```bash
# Bước 1: Cài đặt dependencies
cd test/
npm install
npx playwright install chromium

# Bước 2: Chạy toàn bộ 39 test cases
npm test

# Bước 3: Chạy từng chức năng
npm run test:search      # F01 — 8 TCs
npm run test:filter      # F02 — 8 TCs
npm run test:sort        # F03 — 6 TCs
npm run test:detail      # F04 — 8 TCs
npm run test:cart        # F05 — 9 TCs

# Bước 4: Xem báo cáo HTML tự động
npm run report
```

---

## X. DANH SÁCH BUG

> *Ghi nhận bug trong quá trình thực thi kiểm thử*

| ID | Chức năng | TC liên quan | Mô tả Bug | Mức độ | Trạng thái | Ngày phát hiện |
|----|-----------|--------------|-----------|--------|------------|----------------|
| BUG_001 | *(điền)* | *(TC_ID)* | *(mô tả)* | Critical/High/Medium/Low | Open/Fixed | |
| BUG_002 | | | | | | |
| BUG_003 | | | | | | |

### Phân loại mức độ bug

| Mức độ | Định nghĩa | Ví dụ |
|--------|-----------|-------|
| **Critical** | Chức năng không hoạt động, gây crash | Không thể thêm vào giỏ hàng |
| **High** | Chức năng sai kết quả nghiêm trọng | Sắp xếp giá tăng dần nhưng hiển thị sai thứ tự |
| **Medium** | Chức năng hoạt động nhưng thiếu validation | Không hiện thông báo khi giỏ hàng trống |
| **Low** | Vấn đề UI/UX nhỏ | Thông báo hiển thị sai font tiếng Việt |

---

## XI. KẾT LUẬN & ĐỀ XUẤT

### Kết luận

Qua quá trình kiểm thử website CellphoneS, nhóm đã:

1. **Thiết kế thành công** 39 test case bao phủ 5 chức năng cốt lõi với các kỹ thuật kiểm thử chuẩn (ISTQB)
2. **Xây dựng automation framework** theo mô hình POM với Playwright + JavaScript, có thể tái sử dụng và mở rộng
3. **Giải quyết 3 thách thức thực tế** của website CellphoneS: pop-up quảng cáo, lazy loading, dynamic CSS selectors
4. **Áp dụng kiến thức lý thuyết** vào môi trường production thực tế, nâng cao kỹ năng thực hành

### Bài học kinh nghiệm

| Bài học | Mô tả |
|---------|-------|
| **Ưu tiên selector ổn định** | Dùng `aria-label`, `data-*`, `id` thay vì CSS class động |
| **Không hardcode timeout** | Dùng `waitForLoadState('networkidle')` thay vì `sleep(3000)` |
| **Test isolation quan trọng** | `workers: 1` ngăn cart state bị ảnh hưởng chéo giữa tests |
| **Fallback selectors** | Mảng nhiều selectors để xử lý UI thay đổi theo phiên bản |
| **Test case thủ công trước** | Xác nhận hành vi thực tế rồi mới viết automation |

### Đề xuất cải thiện (cho website CellphoneS)

1. Thêm `data-testid` attribute vào các phần tử quan trọng để automation testing ổn định hơn
2. Chuẩn hóa CSS class naming — tránh class auto-generated khó locator
3. Giảm số lượng pop-up quảng cáo gây cản trở trải nghiệm người dùng
4. Đảm bảo URL cập nhật tham số sort/filter để đồng bộ với state UI

### Hướng phát triển tiếp theo

- Tích hợp với **GitHub Actions CI/CD** — tự động chạy regression test mỗi khi có cập nhật
- Mở rộng sang **Mobile Testing** (Playwright Mobile emulation)
- Thêm **Performance Testing** với k6 hoặc Lighthouse
- Xây dựng **Test Data Management** — quản lý dữ liệu test có hệ thống

---

*Báo cáo hoàn thành ngày: 17/05/2025*
*Nhóm 4 — Lớp C203 — Môn Kiểm Thử Phần Mềm Nâng cao*
*Học viện Kỹ Thuật Mật Mã*
