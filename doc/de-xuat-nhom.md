# PHÂN TÍCH & ĐỀ XUẤT HƯỚNG ĐI CHO NHÓM
## Môn: Kiểm thử Phần mềm | Deadline đăng ký: Tối CN 17/05/2025

---

## THÔNG TIN NHÓM

- **Tên thành viên chính:** Vũ Thị Hoài Thu
- **Kinh nghiệm thực tế:** Frontend Developer (React, TypeScript, Tailwind CSS, Ant Design)
- **Yêu cầu:** Tối thiểu 3 chức năng kiểm thử, không trùng website + chức năng với nhóm khác

---

## TÓM TẮT KINH NGHIỆM SẴN CÓ (Dựa vào stack dự án thực tế)

```
KY NANG FRONTEND DA CO (Loi the khi lam AT):

  React 19 + TypeScript     --> Viet test script TS de dang
  Vite + SWC                --> Hieu build system, env config
  Ant Design 6              --> Biet cach tim element UI phuc tap
  Tailwind CSS 4            --> Hieu CSS selector, locator chuan xac
  TanStack Query 5          --> Hieu async, loading state de test
  React Hook Form + Zod     --> Biet validation rules de thiet ke TC
  React Router 7            --> Biet routing de kiem tra navigation
  Axios + REST API          --> Biet API structure de test API

  KET LUAN: Nen dung PLAYWRIGHT + TYPESCRIPT
  (Phu hop 100% voi stack hien tai, khong can hoc them ngon ngu moi)
```

---

## YÊU CẦU BÀI TẬP (Phân tích)

```
RANG BUOC:
  [1] Mo ta ro: website nao, chuc nang nao, cong cu gi
  [2] Neu trung website -> chuc nang PHAI khac (toi thieu 3 CN)
  [3] Neu trung cong cu  -> web PHAI khac + chuc nang PHAI khac
  [4] Uu tien nhom dang ky truoc
  [5] Deadline: Toi CN 17/05/2025

  CHIEN LUOC:
  --> Chon website PHO BIEN, NHIEU CHUC NANG, CONG CU HIEN DAI
  --> De bao ve truoc nhom dang ky sau
  --> Dung diem manh Frontend/TypeScript cua ban
```

---

## CÁC PHƯƠNG ÁN ĐỀ XUẤT (Theo mức độ ưu tiên)

---

## PHƯƠNG ÁN 1 — TỐI ƯU NHẤT (Khuyến nghị mạnh)

### Website: Shopee.vn
### Công cụ: Playwright + TypeScript

```
LY DO CHON SHOPEE.VN:
  + Website lon, pho bien nhat Viet Nam
  + Rat nhieu chuc nang de kiem thu (>20 chuc nang chinh)
  + Kho trung voi nhom khac (vi co qua nhieu CN de chon)
  + Giao dien on dinh (it khi thay doi dot ngot)
  + Co the test ca mobile view (responsive)
  + Phong phu test case: positive, negative, boundary

LY DO CHON PLAYWRIGHT + TYPESCRIPT:
  + Phu hop 100% voi kinh nghiem Frontend TS cua ban
  + Hien dai nhat 2025 (vuot qua Selenium, Cypress)
  + Ho tro CSS selector giong React/Tailwind
  + Auto-wait: khong can viet wait thu cong
  + Built-in screenshot, video, trace viewer
  + Chay duoc tren Chrome, Firefox, Safari, Mobile
  + Bao cao dep (HTML report)
```

### 3 Chức năng đề xuất kiểm thử (+ Test Case mẫu):

---

#### Chức năng 1: Đăng ký / Đăng nhập tài khoản

```
MO TA:
  URL: https://shopee.vn/buyer/login
  Chuc nang: Kiem thu form dang ky & dang nhap
  Loai: Functional Testing (Black-box)

TEST SCENARIOS:
  TS01: Dang nhap thanh cong bang SĐT + mat khau
  TS02: Dang nhap that bai - sai mat khau
  TS03: Dang nhap that bai - tai khoan khong ton tai
  TS04: De trong cac truong bat buoc
  TS05: Kiem tra gioi han do dai mat khau (boundary)
  TS06: Kiem tra chuc nang "Quen mat khau"
  TS07: Dang nhap bang Facebook / Google (OAuth)
  TS08: Khoa tai khoan sau 5 lan sai mat khau
  TS09: Kiem tra "Ghi nho dang nhap"
  TS10: SQL Injection trong o nhap (security basic)
```

```typescript
// Vi du test script (Playwright + TypeScript)
import { test, expect } from '@playwright/test';

test.describe('Shopee - Dang nhap', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://shopee.vn/buyer/login');
  });

  test('TC01 - Dang nhap that bai voi mat khau sai', async ({ page }) => {
    await page.fill('input[name="loginKey"]', '0901234567');
    await page.fill('input[name="password"]', 'wrongpassword123');
    await page.click('button:has-text("Đăng nhập")');

    // Kiem tra thong bao loi hien thi
    await expect(page.locator('.shopee-alert')).toBeVisible();
    await expect(page).toHaveURL(/.*login/); // Van o trang login
  });

  test('TC02 - De trong o nhap hien thong bao validation', async ({ page }) => {
    await page.click('button:has-text("Đăng nhập")');

    await expect(page.locator('.error-message')).toBeVisible();
  });
});
```

---

#### Chức năng 2: Tìm kiếm và lọc sản phẩm

```
MO TA:
  URL: https://shopee.vn/search?keyword=...
  Chuc nang: Kiem thu thanh tim kiem, bo loc, sap xep
  Loai: Functional Testing + UI Testing

TEST SCENARIOS:
  TS01: Tim kiem voi tu khoa hop le (co ket qua)
  TS02: Tim kiem voi tu khoa khong ton tai (khong co ket qua)
  TS03: Tim kiem voi tu khoa trong (validation)
  TS04: Tim kiem voi ky tu dac biet (<script>alert(1)</script>)
  TS05: Loc san pham theo khoang gia
  TS06: Loc theo thuong hieu
  TS07: Sap xep ket qua (ban chay, gia tang, gia giam)
  TS08: Chuyen trang (pagination)
  TS09: Tim kiem voi tu khoa tieng Viet co dau
  TS10: Tim kiem bang voice (neu co)
```

```typescript
test.describe('Shopee - Tim kiem san pham', () => {

  test('TC01 - Tim kiem tra ve ket qua hop le', async ({ page }) => {
    await page.goto('https://shopee.vn');

    // Nhap tu khoa tim kiem
    await page.fill('input[placeholder*="tìm kiếm"]', 'iPhone 15');
    await page.keyboard.press('Enter');

    // Kiem tra co ket qua hien thi
    await expect(page.locator('.shopee-search-result-list')).toBeVisible();
    const products = page.locator('.col-xs-2-4'); // Grid san pham
    await expect(products).not.toHaveCount(0);
  });

  test('TC02 - Loc san pham theo khoang gia', async ({ page }) => {
    await page.goto('https://shopee.vn/search?keyword=ao+thun');

    // Nhap khoang gia
    await page.fill('input[placeholder="₫ Từ"]', '100000');
    await page.fill('input[placeholder="₫ Đến"]', '500000');
    await page.click('button:has-text("Áp dụng")');

    // Kiem tra URL cap nhat bo loc
    await expect(page).toHaveURL(/price_min=100000/);
    await expect(page).toHaveURL(/price_max=500000/);
  });

  test('TC03 - Sap xep ket qua theo gia tang dan', async ({ page }) => {
    await page.goto('https://shopee.vn/search?keyword=gau+bong');
    await page.click('text=Giá: Thấp → Cao');

    await expect(page).toHaveURL(/sortBy=price/);
    await expect(page).toHaveURL(/order=asc/);
  });
});
```

---

#### Chức năng 3: Giỏ hàng (Shopping Cart)

```
MO TA:
  URL: https://shopee.vn/cart
  Chuc nang: Kiem thu gio hang - them/xoa/cap nhat san pham
  Loai: Functional Testing (flow quan trong nhat)

TEST SCENARIOS:
  TS01: Them san pham vao gio hang (chua dang nhap)
  TS02: Them san pham vao gio hang (da dang nhap)
  TS03: Them san pham da het hang
  TS04: Tang so luong san pham trong gio hang
  TS05: Giam so luong san pham xuong 0 (xoa khoi gio)
  TS06: Nhap so luong vuot qua ton kho
  TS07: Xoa san pham khoi gio hang
  TS08: Chon tat ca san pham de mua
  TS09: Tinh tong tien dung sau khi thay doi so luong
  TS10: Luu gio hang sau khi dang xuat va dang nhap lai
```

---

### Cấu trúc dự án Playwright đề xuất:

```
shopee-automation/
├── playwright.config.ts      # Cau hinh du an
├── package.json
├── .env                      # TEST_USERNAME, TEST_PASSWORD
├── pages/                    # Page Object Model
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── SearchPage.ts
│   ├── ProductPage.ts
│   └── CartPage.ts
├── tests/
│   ├── auth/
│   │   └── login.spec.ts     # Chuc nang 1: Dang nhap
│   ├── search/
│   │   └── search.spec.ts    # Chuc nang 2: Tim kiem
│   └── cart/
│       └── cart.spec.ts      # Chuc nang 3: Gio hang
├── test-data/
│   ├── users.json            # Du lieu tai khoan test
│   └── products.json         # Du lieu san pham test
└── reports/                  # Bao cao tu dong
    └── html-report/
```

---

## PHƯƠNG ÁN 2 — DỰ PHÒNG (Nếu Shopee bị nhóm khác đăng ký trước)

### Website: Tiki.vn
### Công cụ: Playwright + TypeScript

```
LY DO CHON TIKI:
  + Cung la e-commerce lon, nhieu chuc nang
  + Giao dien sach hon Shopee, de lay locator
  + Co TikiNOW (giao hang nhanh) - chuc nang dac biet
  + It kha nang trung hon Shopee
```

**3 chức năng:**

| # | Chức năng | URL | Công cụ |
|---|-----------|-----|---------|
| 1 | Dang ky tai khoan moi | tiki.vn/register | Playwright TS |
| 2 | Tim kiem + loc san pham | tiki.vn/search | Playwright TS |
| 3 | Danh gia san pham (Review) | tiki.vn/product/... | Playwright TS |

---

## PHƯƠNG ÁN 3 — DỰ PHÒNG 2 (Nếu cả 2 đều bị chiếm)

### Website: Fahasa.com (Sách)
### Công cụ: Playwright + TypeScript

```
LY DO CHON FAHASA:
  + Website sach lon, it nhom chon hon
  + Chuc nang dac thu: tim kiem theo the loai, tac gia
  + Co gio hang, thanh toan
  + Giao dien on dinh
```

**3 chức năng:**

| # | Chức năng | Mô tả |
|---|-----------|-------|
| 1 | Tim kiem sach | Theo ten, tac gia, the loai, NXB |
| 2 | Dang nhap / Dang ky | Form xac thuc |
| 3 | Gio hang + Wishlist | Them, xoa, luu san pham yeu thich |

---

## PHƯƠNG ÁN 4 — Nếu muốn thủ công (Manual Testing)

### Website: VietJet Air (vietjetair.com)
### Công cụ: Manual Testing (không cần code)

```
CHU Y: Phuong an nay KHONG can code
  - Phu hop neu nhom muon manual testing
  - Nhung IT loi the hon nhom dung Automation

3 CHUC NANG:
  1. Tim kiem chuyen bay (nguon - dich, ngay, so HK)
  2. Dat ve may bay (Booking flow)
  3. Kiem tra bao cao gia ve (Price display & currency)

CONG CU:
  - Excel/Google Sheets: viet test case
  - Jira/Trello: quan ly bug
  - Snagit/LightShot: chup man hinh loi
```

---

## SO SÁNH CÁC PHƯƠNG ÁN

| Tieu chi | PA1 (Shopee+PW) | PA2 (Tiki+PW) | PA3 (Fahasa+PW) | PA4 (VietJet+Manual) |
|----------|----------------|--------------|----------------|---------------------|
| Phu hop ky nang | **10/10** | 9/10 | 9/10 | 6/10 |
| Kha nang bi trung | Thap (nhieu CN) | Thap | **Rat thap** | Trung binh |
| Do phuc tap | Trung binh | **De** | De | De |
| Diem bao ve | **Cao** | Cao | Cao | Trung binh |
| Hoc them gi | Khong | Khong | Khong | Phai hoc manual |
| Thoi gian hoan thanh | 2-3 tuan | 2-3 tuan | 2-3 tuan | 3-4 tuan |

---

## KẾ HOẠCH THỰC HIỆN (Nếu chọn Phương án 1)

```
TUAN 1 (17/5 - 24/5): SETUP & PHAN TICH
  [x] Dang ky de tai voi lop truong
  [x] Cai dat Playwright + TypeScript
  [x] Phan tich website Shopee.vn
  [x] Viet Test Plan (5-7 trang)
  [x] Thiet ke Test Case cho 3 chuc nang (15-30 TC)

TUAN 2 (25/5 - 31/5): VIET CODE
  [x] Tao cau truc du an (folder structure)
  [x] Viet Page Object cho LoginPage, SearchPage, CartPage
  [x] Viet test script cho Chuc nang 1 (Dang nhap)
  [x] Viet test script cho Chuc nang 2 (Tim kiem)

TUAN 3 (1/6 - 7/6): HOAN THIEN
  [x] Viet test script cho Chuc nang 3 (Gio hang)
  [x] Chay test, fix loi
  [x] Tao bao cao HTML
  [x] Viet bao cao Word/PDF

TUAN 4 (8/6 - ...): BAO VE
  [x] Chuan bi slide thuyet trinh
  [x] Demo chay test
  [x] Q&A
```

---

## CHECKLIST ĐĂNG KÝ ĐỀ TÀI (Nộp trước 17/05)

Khi đăng ký với lớp trưởng, cần ghi rõ:

```
THONG TIN DANG KY DE TAI:

  Nhom so:    ____
  Thanh vien: Vu Thi Hoai Thu, [ten thanh vien khac]

  Website:    Shopee.vn (https://shopee.vn)

  Cong cu:    Playwright + TypeScript

  Chuc nang kiem thu:
    1. Dang nhap / Xac thuc tai khoan
       (URL: https://shopee.vn/buyer/login)

    2. Tim kiem va loc san pham
       (URL: https://shopee.vn/search)

    3. Quan ly gio hang
       (URL: https://shopee.vn/cart)

  Loai kiem thu: Automation Testing (Functional)
  Ngon ngu:      TypeScript
```

---

## LỢI THẾ CỦA NHÓM KHI CHỌN PHƯƠNG ÁN 1

```
TAI SAO NHOM BAN SE LIEM KET QUA TOT:

  1. KINH NGHIEM THUC TE:
     - Da lam viec voi React + TypeScript trong du an thuc
     - Hieu UI component (Ant Design), biet cach tim locator
     - Quen voi DevTools de inspect element
     - Hieu async/await de xu ly Playwright

  2. CONG CU PHU HOP:
     - Playwright dung TypeScript (giong voi du an thuc te)
     - Khong mat thoi gian hoc them ngon ngu moi
     - Co the tan dung VS Code de viet test

  3. CO THE GAY AN TUONG:
     - Chay test tren nhieu browser (Chrome + Firefox + Mobile)
     - Tao HTML report dep
     - Demo video recording khi test fail
     - Su dung Page Object Model (chuyen nghiep)

  4. DIEM MANH:
     - Hieu validation rules (Zod) -> thiet ke negative TC tot
     - Hieu API (Axios/React Query) -> co the ket hop API test
     - Quen voi Git -> quan ly project sach dep
```

---

## CÂU HỎI HAY GẶP TRONG BẢO VỆ & GỢI Ý TRẢ LỜI

| Cau hoi | Goi y tra loi |
|---------|--------------|
| Tai sao chon Playwright ma khong phai Selenium? | Playwright hien dai hon, co auto-wait, chay nhanh hon 30-40%, ho tro TypeScript native, khong can driver rieng |
| Tai sao chon TypeScript? | Co kinh nghiem thuc te, TypeScript cho phep phat hien loi compile-time, IDE support tot hon |
| Tai sao chon Shopee? | Website lon, on dinh, pho bien, nhieu chuc nang de test, dat yeu cau toi thieu 3 CN |
| Page Object Model la gi? | Pattern tach locator va action khoi test script, giup tai su dung code, de bao tri khi UI thay doi |
| Tai sao test case cua ban tot? | Ap dung ky thuat Black-box: Equivalence Partitioning + Boundary Value Analysis, cover ca positive/negative case |
| Cach xu ly khi locator thay doi? | Dung data-testid hoac cac locator on dinh (by role, by label), tranh dung CSS phuc tap |

---

## GHI CHÚ QUAN TRỌNG

```
LUU Y TRUOC KHI DANG KY:

  1. Dang ky CANG SOM CANG TOT (truoc 17/05 toi CN)
     -> Nhom dang ky truoc duoc uu tien giu de tai

  2. Neu co nhom dung Shopee + Playwright truoc:
     -> Chuyen sang PA2 (Tiki + Playwright)
     -> Hoac giu Shopee nhung chon 3 CHUC NANG KHAC:
        * Chuong trinh khuyen mai / Flash Sale
        * Danh gia san pham (Review & Rating)
        * Theo doi don hang (Order Tracking)
        * Lich su mua hang
        * Shopee Live / Shopee Video

  3. Neu nhom khac dung cung Playwright:
     -> Khong sao, vi website khac nhau la OK (theo quy tac 3)

  4. Test tren STAGING hoac dung TAI KHOAN TEST
     -> Khong nen test tren tai khoan that (tranh bi khoa)
     -> Co the tao tai khoan Gmail moi de test

  5. Chup screenshot / Ghi video khi demo
     -> Playwright tu dong luu khi test fail
     -> Giu lai lam bang chung trong bao cao
```

---

*Phân tích được thực hiện dựa trên kinh nghiệm Frontend (React/TypeScript) thực tế và yêu cầu bài tập môn Kiểm thử Phần mềm.*
*Ngày: 11/05/2025 | Còn 6 ngày đến deadline đăng ký (17/05/2025)*
