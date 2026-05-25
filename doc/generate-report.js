// generate-report.js
// Chạy: node doc/generate-report.js
// Output: doc/Bao-cao-Kiem-thu-Nhom4.docx

import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle,
  PageBreak, ShadingType, VerticalAlign, TableLayoutType,
  convertInchesToTwip, UnderlineType,
} from 'docx';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = join(__dirname, 'Bao-cao-Kiem-thu-Nhom4.docx');

// ─────────────────────────────────────────────────────────────
// MÀU SẮC
// ─────────────────────────────────────────────────────────────
const COLOR = {
  PRIMARY:    '1F4E79',   // Xanh đậm tiêu đề
  SECONDARY:  '2E75B6',   // Xanh vừa
  ACCENT:     'D6E4F7',   // Nền header bảng
  HEADER_BG:  '1F4E79',   // Header bảng
  HEADER_FG:  'FFFFFF',   // Chữ trắng header
  ROW_ALT:    'EBF3FB',   // Hàng chẵn
  PASS:       'E2EFDA',   // Nền Pass
  FAIL:       'FCE4D6',   // Nền Fail
  WARN:       'FFF2CC',   // Nền Skip/Warn
  BORDER:     'ADB9CA',   // Viền
  BODY:       '000000',
  GRAY:       '595959',
};

// ─────────────────────────────────────────────────────────────
// HELPER: Tạo TextRun
// ─────────────────────────────────────────────────────────────
const bold = (text, size = 22, color = COLOR.BODY) =>
  new TextRun({ text, bold: true, size, color });

const normal = (text, size = 22, color = COLOR.BODY) =>
  new TextRun({ text, size, color });

const italic = (text, size = 20, color = COLOR.GRAY) =>
  new TextRun({ text, italics: true, size, color });

// ─────────────────────────────────────────────────────────────
// HELPER: Đoạn văn
// ─────────────────────────────────────────────────────────────
const para = (runs, opts = {}) =>
  new Paragraph({ children: Array.isArray(runs) ? runs : [runs], ...opts });

const h1 = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: 32, color: COLOR.PRIMARY })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    border: { bottom: { color: COLOR.PRIMARY, size: 12, style: BorderStyle.SINGLE } },
  });

const h2 = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: 26, color: COLOR.SECONDARY })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
  });

const h3 = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: 24, color: COLOR.PRIMARY })],
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 100 },
  });

const bodyPara = (text, opts = {}) =>
  new Paragraph({
    children: [new TextRun({ text, size: 22, color: COLOR.BODY })],
    spacing: { after: 120, line: 360 },
    ...opts,
  });

const bulletPara = (text) =>
  new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    bullet: { level: 0 },
    spacing: { after: 80 },
  });

const subBullet = (text) =>
  new Paragraph({
    children: [new TextRun({ text, size: 20, color: COLOR.GRAY })],
    bullet: { level: 1 },
    spacing: { after: 60 },
  });

const pageBreak = () =>
  new Paragraph({ children: [new PageBreak()] });

const spacer = () =>
  new Paragraph({ children: [new TextRun('')], spacing: { after: 160 } });

// ─────────────────────────────────────────────────────────────
// HELPER: Tạo bảng
// ─────────────────────────────────────────────────────────────
function makeCell(text, opts = {}) {
  const {
    bold: isBold = false, bg = 'FFFFFF', color = COLOR.BODY,
    size = 20, vAlign = VerticalAlign.CENTER, width = null, span = 1,
  } = opts;

  const cellOpts = {
    children: [
      new Paragraph({
        children: [new TextRun({ text: String(text), bold: isBold, size, color })],
        alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 60, after: 60 },
      }),
    ],
    shading: { fill: bg, type: ShadingType.CLEAR, color: 'auto' },
    verticalAlign: vAlign,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
  };

  if (width) cellOpts.width = width;
  if (span > 1) cellOpts.columnSpan = span;

  return new TableCell(cellOpts);
}

function headerCell(text, width = null) {
  return makeCell(text, { bold: true, bg: COLOR.HEADER_BG, color: COLOR.HEADER_FG, size: 20, center: true, width });
}

function makeTable(headers, rows, colWidths = null) {
  const totalWidth = 9500;
  const evenWidth = Math.floor(totalWidth / headers.length);

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      headerCell(h, { type: WidthType.DXA, size: colWidths ? colWidths[i] : evenWidth })
    ),
  });

  const dataRows = rows.map((row, ri) => {
    const bg = ri % 2 === 0 ? 'FFFFFF' : COLOR.ROW_ALT;
    return new TableRow({
      children: row.map((cell, ci) => {
        const cellBg =
          cell === 'Pass'  ? COLOR.PASS :
          cell === 'Fail'  ? COLOR.FAIL :
          cell === 'Skip'  ? COLOR.WARN : bg;
        return makeCell(cell, {
          bg: cellBg,
          width: colWidths ? { type: WidthType.DXA, size: colWidths[ci] } : null,
          center: typeof cell === 'string' && ['Pass', 'Fail', 'Skip', 'Critical', 'High', 'Medium', 'Low'].includes(cell),
          bold: cell === 'Pass' || cell === 'Fail',
          color: cell === 'Pass' ? '375623' : cell === 'Fail' ? '9C0006' : COLOR.BODY,
        });
      }),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...dataRows],
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 6, color: COLOR.BORDER },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR.BORDER },
      left:   { style: BorderStyle.SINGLE, size: 6, color: COLOR.BORDER },
      right:  { style: BorderStyle.SINGLE, size: 6, color: COLOR.BORDER },
      insideH:{ style: BorderStyle.SINGLE, size: 4, color: COLOR.BORDER },
      insideV:{ style: BorderStyle.SINGLE, size: 4, color: COLOR.BORDER },
    },
  });
}

// ─────────────────────────────────────────────────────────────
// NỘI DUNG TỪNG PHẦN
// ─────────────────────────────────────────────────────────────

// ── TRANG BÌA ──────────────────────────────────────────────
function coverPage() {
  return [
    spacer(), spacer(), spacer(),
    new Paragraph({
      children: [new TextRun({ text: 'HỌC VIỆN KỸ THUẬT MẬT MÃ', bold: true, size: 26, color: COLOR.PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'KHOA CÔNG NGHỆ THÔNG TIN', bold: true, size: 24, color: COLOR.SECONDARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    new Paragraph({
      children: [new TextRun({ text: '──────────────────────────────────────', color: COLOR.BORDER, size: 22 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'BÁO CÁO KIỂM THỬ PHẦN MỀM', bold: true, size: 44, color: COLOR.PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Kiểm Thử Website Thương Mại Điện Tử', bold: true, size: 30, color: COLOR.SECONDARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'CellphoneS.com.vn', bold: true, size: 36, color: COLOR.SECONDARY, underline: { type: UnderlineType.SINGLE } })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
    }),
    new Paragraph({
      children: [new TextRun({ text: '──────────────────────────────────────', color: COLOR.BORDER, size: 22 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    ...[
      ['Môn học:', 'Kiểm Thử Phần Mềm Nâng cao'],
      ['Lớp:', 'C203 — Nhóm 4'],
      ['Giảng viên:', 'Thái Thị Thanh Vân'],
      ['Ngày hoàn thành:', '17/05/2025'],
    ].map(([label, value]) =>
      new Paragraph({
        children: [
          new TextRun({ text: `${label}  `, bold: true, size: 24, color: COLOR.GRAY }),
          new TextRun({ text: value, size: 24, color: COLOR.BODY }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
      })
    ),
    spacer(), spacer(),
    new Paragraph({
      children: [new TextRun({ text: 'THÀNH VIÊN NHÓM', bold: true, size: 26, color: COLOR.PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 160 },
    }),
    makeTable(
      ['STT', 'Họ và Tên', 'Vai trò', 'Trách nhiệm'],
      [
        ['1', 'Vũ Thị Hoài Thu', 'QCL — Trưởng nhóm', 'Lập kế hoạch, thiết kế POM, viết automation, tổng hợp báo cáo'],
        ['2', 'Đặng Quang Ninh',  'QC', 'Viết TC Tìm kiếm + Lọc, thực thi manual, ghi nhận kết quả'],
        ['3', 'Trương Quang Hợp', 'QC', 'Viết TC Sắp xếp + Chi tiết + Giỏ hàng, thực thi manual, báo cáo bug'],
      ],
      [800, 2200, 2000, 4500]
    ),
    pageBreak(),
  ];
}

// ── LỜI CẢM ƠN ──────────────────────────────────────────────
function thankYouSection() {
  return [
    h1('LỜI CẢM ƠN'),
    bodyPara(
      'Nhóm chúng em xin chân thành cảm ơn các thầy cô Học viện Kỹ Thuật Mật Mã nói chung, ' +
      'quý thầy cô của khoa Công nghệ thông tin nói riêng đã tận tình dạy bảo, truyền đạt kiến thức ' +
      'trong suốt quá trình học tập.'
    ),
    bodyPara(
      'Kính gửi đến Cô Thái Thị Thanh Vân lời cảm ơn chân thành và sâu sắc. ' +
      'Cảm ơn cô đã tận tình theo sát, chỉ dẫn phương pháp và định hướng kỹ thuật cho nhóm em ' +
      'trong suốt quá trình thực hiện đề tài này.'
    ),
    bodyPara(
      'Trong quá trình tìm hiểu và thực hiện, nhóm chúng em xin cảm ơn các bạn cùng lớp C203 ' +
      'đã góp ý, chia sẻ kinh nghiệm giúp nhóm hoàn thiện tốt hơn.'
    ),
    new Paragraph({
      children: [new TextRun({ text: 'Xin chân thành cảm ơn!', bold: true, italics: true, size: 22, color: COLOR.PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 200 },
    }),
    spacer(),
  ];
}

// ── PHẦN I: MỞ ĐẦU ──────────────────────────────────────────
function introSection() {
  return [
    h1('I. MỞ ĐẦU'),
    h2('1.1. Lý Do Chọn Đề Tài'),
    bodyPara(
      'Ngày nay, thương mại điện tử đang bùng nổ tại Việt Nam với tốc độ tăng trưởng bình quân 25–30%/năm. ' +
      'Các website bán lẻ trực tuyến như CellphoneS, Thế Giới Di Động, Tiki xử lý hàng triệu lượt truy cập mỗi ngày. ' +
      'Một lỗi nhỏ trong chức năng tìm kiếm, lọc sản phẩm hay giỏ hàng có thể dẫn đến mất doanh thu và ' +
      'ảnh hưởng nghiêm trọng đến uy tín doanh nghiệp.'
    ),
    bodyPara('CellphoneS (cellphones.com.vn) — một trong những chuỗi bán lẻ điện thoại lớn nhất Việt Nam — có đặc điểm:'),
    bulletPara('Giao diện phức tạp, nhiều pop-up quảng cáo động xuất hiện liên tục'),
    bulletPara('Lazy loading — nội dung tải dần theo cuộn trang, gây khó khăn cho locator'),
    bulletPara('CSS class động — selector thay đổi theo phiên bản giao diện'),
    bulletPara('5 chức năng cốt lõi cần kiểm thử: Tìm kiếm, Lọc, Sắp xếp, Chi tiết sản phẩm, Giỏ hàng'),
    bodyPara(
      'Những đặc điểm trên tạo ra thách thức thực tế giúp nhóm học tập và rèn luyện kỹ năng kiểm thử ' +
      'automation trong môi trường production thực sự.'
    ),

    h2('1.2. Mục Đích'),
    bodyPara('Báo cáo mô tả toàn bộ các hoạt động kiểm thử hệ thống cho website CellphoneS, bao gồm:'),
    bulletPara('Lập kế hoạch kiểm thử — xác định phạm vi, kỹ thuật, lịch trình'),
    bulletPara('Thiết kế test case thủ công — áp dụng kỹ thuật EP, BVA, Decision Table, Combinatorial, State Transition'),
    bulletPara('Xây dựng automation script — Playwright + JavaScript với mô hình Page Object Model'),
    bulletPara('Thực thi và ghi nhận kết quả — Pass/Fail từng test case, danh sách bug'),
    bulletPara('Đánh giá chất lượng — tỉ lệ pass, coverage, đề xuất cải thiện'),

    h2('1.3. Tài Liệu Tham Khảo'),
    makeTable(
      ['STT', 'Tài liệu', 'Nguồn'],
      [
        ['1', 'Slides môn Kiểm Thử Phần Mềm Nâng cao — Thái Thị Thanh Vân', 'Học viện KTMM'],
        ['2', 'ISTQB Foundation Level Syllabus v4.0 (2023)', 'istqb.org'],
        ['3', 'Playwright Documentation v1.44', 'playwright.dev'],
        ['4', '"Software Testing: A Craftsman\'s Approach" — Paul C. Jorgensen', 'ISBN 9781032002064'],
        ['5', '"The Art of Software Testing" — Glenford J. Myers', 'ISBN 9780471469124'],
        ['6', 'CellphoneS website — thực tế kiểm thử', 'cellphones.com.vn'],
      ],
      [600, 5800, 2900]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN II: XÁC ĐỊNH YÊU CẦU ──────────────────────────────
function requirementsSection() {
  return [
    h1('II. XÁC ĐỊNH YÊU CẦU'),
    h2('2.1. Yêu Cầu Kiểm Tra Hệ Thống'),
    bodyPara('Đối tượng kiểm thử: Website bán lẻ điện thoại — CellphoneS (cellphones.com.vn)'),
    spacer(),
    makeTable(
      ['ID', 'Chức năng', 'URL', 'Kỹ thuật kiểm thử'],
      [
        ['F01', 'Tìm kiếm sản phẩm', '/tim-kiem', 'Equivalence Partitioning + BVA'],
        ['F02', 'Lọc sản phẩm', '/dtdd', 'Decision Table Testing'],
        ['F03', 'Sắp xếp sản phẩm', '/dtdd', 'Combinatorial Testing'],
        ['F04', 'Chi tiết sản phẩm', '/[product-slug]', 'State Transition Testing'],
        ['F05', 'Giỏ hàng', '/gio-hang', 'State Transition Testing'],
      ],
      [700, 2200, 2100, 4200]
    ),

    h2('2.2. Vai Trò và Trách Nhiệm'),
    makeTable(
      ['Thành viên', 'Vai trò', 'Trách nhiệm chi tiết'],
      [
        ['Vũ Thị Hoài Thu', 'QCL — Trưởng nhóm', 'Lên kế hoạch; thiết kế kiến trúc POM; viết automation scripts; review TC; tổng hợp báo cáo; phê duyệt kết quả'],
        ['Đặng Quang Ninh', 'QC', 'Viết TC F01 (Tìm kiếm), F02 (Lọc); thực thi manual; ghi nhận Pass/Fail; báo cáo bug F01–F02'],
        ['Trương Quang Hợp', 'QC', 'Viết TC F03 (Sắp xếp), F04 (Chi tiết), F05 (Giỏ hàng); thực thi manual; báo cáo bug F03–F05'],
      ],
      [2400, 1800, 5100]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN III: PHẠM VI ───────────────────────────────────────
function scopeSection() {
  return [
    h1('III. PHẠM VI KIỂM THỬ'),
    h2('Trong phạm vi (In Scope)'),
    makeTable(
      ['Loại kiểm thử', 'Mô tả'],
      [
        ['Functional Testing', 'Kiểm tra 5 chức năng chính: Search, Filter, Sort, Detail, Cart'],
        ['UI Testing', 'Kiểm tra hiển thị tên, giá, ảnh, nút bấm, thông báo'],
        ['Negative Testing', 'Từ khóa không tồn tại, giá âm, min > max, giỏ hàng trống'],
        ['Security Testing', 'XSS injection, SQL injection — kiểm tra website xử lý an toàn'],
        ['Automation Testing', '39 test case tự động hóa bằng Playwright + JavaScript'],
      ],
      [2800, 6500]
    ),

    h2('Ngoài phạm vi (Out of Scope)'),
    bulletPara('Chức năng đăng nhập / tài khoản người dùng'),
    bulletPara('Quy trình thanh toán thực tế (tránh tạo đơn hàng thật)'),
    bulletPara('Kiểm thử trên thiết bị di động (mobile testing)'),
    bulletPara('Performance / Load testing quy mô lớn'),
    bulletPara('API testing backend'),

    h2('Môi Trường Kiểm Thử'),
    makeTable(
      ['Thành phần', 'Cấu hình'],
      [
        ['Hệ điều hành', 'Windows 11 Pro'],
        ['Trình duyệt', 'Google Chrome Desktop (1366×768)'],
        ['URL kiểm thử', 'https://cellphones.com.vn'],
        ['Công cụ automation', 'Playwright v1.44 + JavaScript (ES Modules)'],
        ['Node.js', 'v18.x trở lên'],
        ['Môi trường', 'Production — website thực tế'],
      ],
      [2800, 6500]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN IV: KIẾN TRÚC POM ──────────────────────────────────
function architectureSection() {
  return [
    h1('IV. KIẾN TRÚC AUTOMATION — MÔ HÌNH POM'),
    bodyPara(
      'Nhóm áp dụng Page Object Model (POM) — mỗi trang web được đại diện bởi một class riêng biệt, ' +
      'tách biệt logic định vị phần tử (locators) khỏi logic kiểm thử (test logic).'
    ),
    spacer(),
    makeTable(
      ['File / Thư mục', 'Mô tả'],
      [
        ['playwright.config.js', 'Cấu hình: slowMo=800, workers=1 (tuần tự), retries=1'],
        ['package.json', 'ES Modules, scripts chạy test từng chức năng'],
        ['pages/BasePage.js', 'Lớp cơ sở: navigate, findSafe, getText, isVisible...'],
        ['pages/HomePage.js', 'Trang chủ: searchFor, getCartCount, goToPhoneCategory'],
        ['pages/SearchResultPage.js', 'Trang kết quả: filterByBrand, filterByPrice, sortBy, getAllPrices'],
        ['pages/ProductDetailPage.js', 'Chi tiết SP: selectColor, selectStorage, addToCart, viewTechSpecs'],
        ['pages/CartPage.js', 'Giỏ hàng: increaseQuantity, deleteItem, clearCart, getTotalPrice'],
        ['utils/constants.js', 'URLs, timeouts, dữ liệu test cố định'],
        ['utils/helpers.js', 'dismissAllPopups, extractPrice, isSortedAscending, logStep'],
        ['tests/01-search.spec.js', '8 test cases — Tìm kiếm sản phẩm'],
        ['tests/02-filter.spec.js', '8 test cases — Lọc sản phẩm'],
        ['tests/03-sort.spec.js', '6 test cases — Sắp xếp sản phẩm'],
        ['tests/04-product-detail.spec.js', '8 test cases — Trang chi tiết sản phẩm'],
        ['tests/05-cart.spec.js', '9 test cases — Giỏ hàng'],
        ['test-data/search-data.json', 'Dữ liệu tìm kiếm có cấu trúc (valid/invalid/XSS/SQL)'],
        ['test-data/products.json', 'URLs sản phẩm, thương hiệu, khoảng giá'],
      ],
      [3500, 5800]
    ),

    h2('Thách Thức Kỹ Thuật và Giải Pháp'),
    makeTable(
      ['Thách thức', 'Giải pháp'],
      [
        ['Pop-up quảng cáo che khuất phần tử', 'Hàm dismissAllPopups() với 15+ selector, xử lý Escape key'],
        ['Lazy loading — nội dung chưa tải xong', 'waitForLoadState("networkidle") + waitForSelector()'],
        ['CSS class động thay đổi theo phiên bản', 'Mảng fallback selectors, ưu tiên aria-label, data-* attribute'],
        ['Cart state bị ảnh hưởng giữa các tests', 'workers: 1 — chạy tuần tự, không song song'],
        ['Test flaky do network chậm', 'retries: 1 + actionTimeout: 15.000ms'],
        ['Demo cho giảng viên quan sát', 'slowMo: 800ms — làm chậm thao tác để dễ theo dõi'],
      ],
      [3800, 5500]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN V: QUY TRÌNH ───────────────────────────────────────
function processSection() {
  return [
    h1('V. QUY TRÌNH KIỂM THỬ'),
    makeTable(
      ['Bước', 'Hoạt động', 'Mô tả chi tiết'],
      [
        ['1', 'Lập kế hoạch kiểm thử', 'Xác định phạm vi, rủi ro, nguồn lực; chọn công cụ Playwright + JavaScript; phân công thành viên'],
        ['2', 'Phân tích & Thiết kế TC', 'Nghiên cứu website CellphoneS; áp dụng kỹ thuật EP, BVA, Decision Table, Combinatorial, State Transition; viết 39 test case'],
        ['3', 'Xây dựng Automation Framework', 'Tạo cấu trúc POM; viết Page Objects; viết utility functions; cấu hình Playwright'],
        ['4', 'Thực thi kiểm thử', 'Chạy manual test để xác nhận; chạy automation script; ghi nhận Pass/Fail; chụp màn hình khi Fail'],
        ['5', 'Đánh giá & Báo cáo', 'Tổng hợp 39 TC; ghi nhận bug list; xuất báo cáo HTML từ Playwright; viết báo cáo'],
      ],
      [600, 2400, 6300]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN VI: LỊCH TRÌNH ─────────────────────────────────────
function scheduleSection() {
  return [
    h1('VI. LỊCH TRÌNH CÔNG VIỆC'),
    makeTable(
      ['Tuần', 'Thời gian', 'Hoạt động', 'Sản phẩm bàn giao', 'Người thực hiện'],
      [
        ['Tuần 1', '01/05–07/05', 'Nghiên cứu website; lập kế hoạch; thiết kế kiến trúc POM', 'Test Plan, cấu trúc thư mục project', 'Cả nhóm'],
        ['Tuần 2', '08/05–12/05', 'Viết test case thủ công 5 chức năng; review lẫn nhau', '39 test cases (thủ công)', 'Thu + Ninh + Hợp'],
        ['Tuần 3', '13/05–15/05', 'Viết Page Objects, automation scripts; chạy thử từng module', 'Source code automation + test-data', 'Thu (chính)'],
        ['Tuần 4', '16/05–17/05', 'Thực thi toàn bộ; ghi kết quả; viết báo cáo; nộp bài', 'Báo cáo hoàn chỉnh + kết quả test', 'Cả nhóm'],
      ],
      [900, 1500, 3500, 2600, 1800]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN VII: TÀI NGUYÊN ────────────────────────────────────
function resourcesSection() {
  return [
    h1('VII. YÊU CẦU TÀI NGUYÊN'),
    h2('Công Cụ Sử Dụng'),
    makeTable(
      ['Mục đích', 'Công cụ', 'Phiên bản'],
      [
        ['Automation Testing', 'Playwright', 'v1.44.0'],
        ['Ngôn ngữ lập trình', 'JavaScript (ES Modules)', 'Node.js 18+'],
        ['Quản lý Test Case', 'Microsoft Office Excel', '2016+'],
        ['Viết báo cáo', 'Microsoft Office Word', '2016+'],
        ['Quản lý source code', 'Git + GitHub', 'Latest'],
        ['IDE', 'Visual Studio Code', 'Latest'],
        ['Trình duyệt kiểm thử', 'Google Chrome (Desktop)', 'Latest'],
        ['Quản lý Bug', 'Microsoft Office Excel', '2016+'],
      ],
      [3200, 3600, 2500]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN VIII: TEST CASE ────────────────────────────────────
function testCasesSection() {
  const tcHeaders = ['ID', 'Tên Test Case', 'Điều kiện đầu vào', 'Kết quả mong đợi', 'KQ thực tế', 'Trạng thái'];
  const tcWidths  = [900, 2400, 2000, 2400, 900, 1100];

  return [
    h1('VIII. THIẾT KẾ TEST CASE'),

    // F01 — Tìm kiếm
    h2('Chức Năng 1: Tìm Kiếm Sản Phẩm'),
    para([italic('Kỹ thuật: Equivalence Partitioning + Boundary Value Analysis  |  URL: cellphones.com.vn')]),
    spacer(),
    makeTable(tcHeaders, [
      ['TC_SEARCH_001', 'Tìm kiếm hợp lệ — trả về danh sách SP', 'Từ khóa: "iPhone 15"', 'Hiển thị ≥1 SP; URL chứa "iphone"; body chứa "iphone"', '', ''],
      ['TC_SEARCH_002', 'Tìm kiếm tiếng Việt có dấu — không lỗi encoding', 'Từ khóa: "điện thoại"', 'Có kết quả; URL không chứa "undefined"/"null"', '', ''],
      ['TC_SEARCH_003', 'Từ khóa ngắn 3 ký tự — gợi ý autocomplete hiện', 'Từ khóa: "sam"', 'Dropdown gợi ý xuất hiện với ≥1 mục', '', ''],
      ['TC_SEARCH_004', 'Không có kết quả — hiện thông báo', 'Từ khóa: "xyzabc123notexist"', 'Hiển thị thông báo "Không tìm thấy"; count = 0', '', ''],
      ['TC_SEARCH_005', 'Ô tìm kiếm rỗng — không crash', 'Ô trống + nhấn Enter', 'Body vẫn hiển thị; URL không chứa "q=&"', '', ''],
      ['TC_SEARCH_006', 'Chỉ khoảng trắng — xử lý như ô trống', '"   " (3 dấu cách)', 'Trang không crash; không chuyển trang vô nghĩa', '', ''],
      ['TC_SEARCH_007', 'XSS Injection — script không được thực thi', '<script>alert("XSS")</script>', 'Không xuất hiện alert; tag <script> không render thành HTML', '', ''],
      ['TC_SEARCH_008', 'SQL Injection — hệ thống xử lý an toàn', "' OR 1=1 --", 'Trang không crash; không lộ lỗi SQL/database', '', ''],
    ], tcWidths),

    spacer(),

    // F02 — Lọc
    h2('Chức Năng 2: Lọc Sản Phẩm'),
    para([italic('Kỹ thuật: Decision Table Testing  |  URL: cellphones.com.vn/dtdd')]),
    spacer(),
    makeTable(tcHeaders, [
      ['TC_FILTER_001', 'Lọc thương hiệu Apple — chỉ hiện SP Apple', 'Chọn bộ lọc "Apple"', 'Count > 0; tên SP chứa iphone/ipad/apple; URL chứa "apple"', '', ''],
      ['TC_FILTER_002', 'Lọc thương hiệu Samsung', 'Chọn bộ lọc "Samsung"', 'Count > 0; tên SP chứa "samsung/galaxy"', '', ''],
      ['TC_FILTER_003', 'Lọc khoảng giá 5–10 triệu', 'min=5tr, max=10tr', 'Count > 0; mọi giá trong khoảng [5tr, 10tr]', '', ''],
      ['TC_FILTER_004', 'Lọc khoảng giá 10–20 triệu', 'min=10tr, max=20tr', 'Count > 0', '', ''],
      ['TC_FILTER_005', 'Kết hợp Apple + giá 15–25 triệu', 'Chọn Apple; nhập 15tr–25tr', 'Count > 0; tất cả là Apple; giá trong khoảng (tolerance ±1tr)', '', ''],
      ['TC_FILTER_006', 'Apple + giá 1–2 triệu — không có kết quả', 'Chọn Apple; nhập 1tr–2tr', 'Count = 0 → hiện thông báo; HOẶC nếu có SP thì giá ≤ 2.5tr', '', ''],
      ['TC_FILTER_007', 'Xóa bộ lọc — hiện lại tất cả SP', 'Lọc Apple → click "Xóa lọc"', 'Count sau xóa ≥ count khi đang lọc', '', ''],
      ['TC_FILTER_008', 'Giá min > max (ngược) — hệ thống xử lý', 'min=20tr, max=5tr', 'Hiện thông báo lỗi HOẶC tự hoán đổi HOẶC không có kết quả', '', ''],
    ], tcWidths),

    spacer(),

    // F03 — Sắp xếp
    h2('Chức Năng 3: Sắp Xếp Sản Phẩm'),
    para([italic('Kỹ thuật: Combinatorial Testing  |  URL: cellphones.com.vn/dtdd')]),
    spacer(),
    makeTable(tcHeaders, [
      ['TC_SORT_001', 'Sắp xếp giá tăng dần — giá[1] ≤ giá[2] ≤ ...', 'Chọn "Giá tăng dần"', 'prices.length > 1; isSortedAscending() = true; URL chứa sort', '', ''],
      ['TC_SORT_002', 'Sắp xếp giá giảm dần — giá[1] ≥ giá[2] ≥ ...', 'Chọn "Giá giảm dần"', 'prices.length > 1; isSortedDescending() = true', '', ''],
      ['TC_SORT_003', 'Sắp xếp bán chạy — kết quả khác mặc định', 'Chọn "Bán chạy"', 'Count > 0; URL chứa "ban-chay/best/sort"', '', ''],
      ['TC_SORT_004', 'Sắp xếp mới nhất — hiện kết quả', 'Chọn "Mới nhất"', 'Count > 0', '', ''],
      ['TC_SORT_005', 'Sort giữ khi chuyển trang 2', 'Sort ASC → click trang 2', 'URL trang 2 chứa sort param; giá trang 2 vẫn tăng dần', '', ''],
      ['TC_SORT_006', 'Kết hợp: Lọc Apple + Sort giá tăng dần', 'Lọc Apple → Sort ASC', 'Tất cả vẫn là SP Apple; giá sắp xếp tăng dần', '', ''],
    ], tcWidths),

    spacer(),

    // F04 — Chi tiết
    h2('Chức Năng 4: Trang Chi Tiết Sản Phẩm'),
    para([italic('Kỹ thuật: State Transition Testing  |  URL: cellphones.com.vn/samsung-galaxy-a15.html')]),
    spacer(),
    makeTable(tcHeaders, [
      ['TC_DETAIL_001', 'Hiển thị tên và giá sản phẩm — không rỗng', 'Mở trang chi tiết SP', 'name.length > 3; price > 100.000 VND', '', ''],
      ['TC_DETAIL_002', 'Ảnh chính có src hợp lệ — không lỗi 404', 'Mở trang chi tiết SP', 'imgSrc khớp https://; response.status() = 200', '', ''],
      ['TC_DETAIL_003', 'Chọn màu sắc khác — ảnh chính thay đổi', 'Mở iPhone 15; chọn màu [1]', 'Ảnh sau vẫn có src hợp lệ (không crash)', '', ''],
      ['TC_DETAIL_004', 'Chọn dung lượng khác — giá cập nhật', 'Mở iPhone 15; chọn dung lượng [1]', 'priceAfter > 0 (giá hợp lệ)', '', ''],
      ['TC_DETAIL_005', 'Click thumbnail — ảnh chính thay đổi', 'Click thumbnail số 2', 'Ảnh chính vẫn có src sau click (không crash)', '', ''],
      ['TC_DETAIL_006', 'Tab Thông số kỹ thuật — hiện bảng thông số', 'Click tab "Thông số kỹ thuật"', 'Bảng thông số visible HOẶC body chứa chip/cpu/ram/pin', '', ''],
      ['TC_DETAIL_007', 'Tab Đánh giá — hiện khu vực reviews', 'Click tab "Đánh giá"', 'Body chứa "đánh giá/review/sao/rating"', '', ''],
      ['TC_DETAIL_008', 'Thêm vào giỏ hàng — số lượng giỏ tăng 1', 'Click "Thêm vào giỏ hàng"', 'Toast hiện HOẶC cart badge > 0 HOẶC giỏ có ≥1 SP', '', ''],
    ], tcWidths),

    spacer(),

    // F05 — Giỏ hàng
    h2('Chức Năng 5: Giỏ Hàng'),
    para([italic('Kỹ thuật: State Transition Testing  |  URL: cellphones.com.vn/gio-hang')]),
    spacer(),
    makeTable(tcHeaders, [
      ['TC_CART_001', 'Giỏ hàng trống — hiện thông báo "Giỏ hàng trống"', 'Vào giỏ khi chưa thêm SP', 'emptyMessage visible', '', ''],
      ['TC_CART_002', 'Thêm 1 SP vào giỏ — giỏ hiện 1 SP', 'Thêm Samsung A15', 'cart.getItemCount() ≥ 1', '', ''],
      ['TC_CART_003', 'Tên SP trong giỏ phải khớp với SP đã thêm', 'Thêm Samsung A15 → xem giỏ', 'cartItemName.length > 0', '', ''],
      ['TC_CART_004', 'Tăng số lượng — SL+1, tổng tiền tăng', 'Click "+" trên item[0]', 'qtyAfter = qtyBefore + 1; totalAfter > totalBefore', '', ''],
      ['TC_CART_005', 'Giảm số lượng từ 2→1 — SL-1, tổng tiền giảm', 'Tăng lên 2 → click "-"', 'qtyAfter = qtyAt2 - 1; totalAfter < totalAt2', '', ''],
      ['TC_CART_006', 'Xóa 1 sản phẩm — SP bị xóa khỏi giỏ', 'Click nút Xóa trên item[0]', 'countAfter = countBefore - 1 (tối thiểu 0)', '', ''],
      ['TC_CART_007', 'Xóa tất cả SP — giỏ hiện thông báo trống', 'Xóa hết toàn bộ SP', 'isEmpty() = true; emptyMessage visible', '', ''],
      ['TC_CART_008', 'Tổng tiền hiển thị — là số hợp lệ dương', 'Có ≥1 SP trong giỏ', 'total > 100.000 VND', '', ''],
      ['TC_CART_009', 'Nút "Đặt hàng" — hiện và click được', 'Có ≥1 SP trong giỏ', 'checkoutBtn visible; isDisabled() = false', '', ''],
    ], tcWidths),

    spacer(),

    // Tổng hợp
    h2('Tổng Hợp Test Case'),
    makeTable(
      ['Chức năng', 'Số TC', 'Kỹ thuật áp dụng'],
      [
        ['F01 — Tìm kiếm sản phẩm', '8', 'Equivalence Partitioning + Boundary Value Analysis'],
        ['F02 — Lọc sản phẩm', '8', 'Decision Table Testing'],
        ['F03 — Sắp xếp sản phẩm', '6', 'Combinatorial Testing'],
        ['F04 — Chi tiết sản phẩm', '8', 'State Transition Testing'],
        ['F05 — Giỏ hàng', '9', 'State Transition Testing'],
        ['TỔNG CỘNG', '39', ''],
      ],
      [3500, 1000, 4800]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN IX: KẾT QUẢ ────────────────────────────────────────
function resultsSection() {
  return [
    h1('IX. KẾT QUẢ KIỂM THỬ'),
    h2('Tổng Hợp Kết Quả'),
    makeTable(
      ['Chức năng', 'Số TC', 'Pass', 'Fail', 'Skip', 'Tỉ lệ Pass'],
      [
        ['F01 — Tìm kiếm', '8', '', '', '', ''],
        ['F02 — Lọc sản phẩm', '8', '', '', '', ''],
        ['F03 — Sắp xếp', '6', '', '', '', ''],
        ['F04 — Chi tiết SP', '8', '', '', '', ''],
        ['F05 — Giỏ hàng', '9', '', '', '', ''],
        ['TỔNG', '39', '', '', '', ''],
      ],
      [2800, 900, 900, 900, 900, 1900]
    ),
    spacer(),
    para([italic('* Điền kết quả sau khi thực thi automation script: npm test')]),
    spacer(),

    h2('Hướng Dẫn Chạy Automation'),
    makeTable(
      ['Lệnh', 'Mô tả'],
      [
        ['npm install', 'Cài đặt Playwright và dependencies'],
        ['npx playwright install chromium', 'Tải trình duyệt Chrome cho Playwright'],
        ['npm test', 'Chạy toàn bộ 39 test case'],
        ['npm run test:search', 'Chạy riêng F01 — 8 TC tìm kiếm'],
        ['npm run test:filter', 'Chạy riêng F02 — 8 TC lọc sản phẩm'],
        ['npm run test:sort', 'Chạy riêng F03 — 6 TC sắp xếp'],
        ['npm run test:detail', 'Chạy riêng F04 — 8 TC chi tiết SP'],
        ['npm run test:cart', 'Chạy riêng F05 — 9 TC giỏ hàng'],
        ['npm run report', 'Xem báo cáo HTML tự động sau khi chạy'],
      ],
      [3800, 5500]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN X: BUG ─────────────────────────────────────────────
function bugSection() {
  return [
    h1('X. DANH SÁCH BUG'),
    makeTable(
      ['ID Bug', 'Chức năng', 'TC liên quan', 'Mô tả Bug', 'Mức độ', 'Trạng thái', 'Ngày'],
      [
        ['BUG_001', '', '', '', '', '', ''],
        ['BUG_002', '', '', '', '', '', ''],
        ['BUG_003', '', '', '', '', '', ''],
        ['BUG_004', '', '', '', '', '', ''],
        ['BUG_005', '', '', '', '', '', ''],
      ],
      [1200, 1400, 1400, 2800, 1000, 1000, 900]
    ),

    spacer(),
    h2('Phân Loại Mức Độ Bug'),
    makeTable(
      ['Mức độ', 'Định nghĩa', 'Ví dụ'],
      [
        ['Critical', 'Chức năng không hoạt động, gây crash toàn hệ thống', 'Không thể thêm sản phẩm vào giỏ hàng'],
        ['High', 'Chức năng sai kết quả nghiêm trọng', 'Sắp xếp giá tăng dần nhưng hiển thị sai thứ tự'],
        ['Medium', 'Chức năng hoạt động nhưng thiếu validation', 'Không hiện thông báo khi giỏ hàng trống'],
        ['Low', 'Vấn đề UI/UX nhỏ, không ảnh hưởng chức năng', 'Thông báo hiển thị sai font tiếng Việt'],
      ],
      [1500, 3500, 4300]
    ),
    spacer(),
    pageBreak(),
  ];
}

// ── PHẦN XI: KẾT LUẬN ───────────────────────────────────────
function conclusionSection() {
  return [
    h1('XI. KẾT LUẬN & ĐỀ XUẤT'),

    h2('Kết Luận'),
    bodyPara('Qua quá trình kiểm thử website CellphoneS, nhóm đã đạt được:'),
    bulletPara('Thiết kế thành công 39 test case bao phủ 5 chức năng cốt lõi với các kỹ thuật kiểm thử chuẩn (ISTQB)'),
    bulletPara('Xây dựng automation framework theo mô hình POM với Playwright + JavaScript, có thể tái sử dụng và mở rộng'),
    bulletPara('Giải quyết 3 thách thức thực tế của CellphoneS: pop-up quảng cáo, lazy loading, dynamic CSS selectors'),
    bulletPara('Áp dụng kiến thức lý thuyết vào môi trường production thực tế, nâng cao kỹ năng thực hành'),

    h2('Bài Học Kinh Nghiệm'),
    makeTable(
      ['Bài học', 'Mô tả'],
      [
        ['Ưu tiên selector ổn định', 'Dùng aria-label, data-*, id thay vì CSS class động dễ thay đổi'],
        ['Không hardcode timeout', 'Dùng waitForLoadState("networkidle") thay vì sleep(3000)'],
        ['Test isolation quan trọng', 'workers: 1 ngăn cart state bị ảnh hưởng chéo giữa các tests'],
        ['Fallback selectors', 'Mảng nhiều selectors để xử lý UI thay đổi theo phiên bản website'],
        ['Manual test trước', 'Xác nhận hành vi thực tế của website rồi mới viết automation script'],
      ],
      [3000, 6300]
    ),

    h2('Đề Xuất Cải Thiện (cho CellphoneS)'),
    bulletPara('Thêm data-testid attribute vào các phần tử quan trọng để automation testing ổn định hơn'),
    bulletPara('Chuẩn hóa CSS class naming — tránh class auto-generated khó locator'),
    bulletPara('Giảm số lượng pop-up quảng cáo gây cản trở trải nghiệm người dùng'),
    bulletPara('Đảm bảo URL cập nhật tham số sort/filter đồng bộ với trạng thái UI'),

    h2('Hướng Phát Triển Tiếp Theo'),
    bulletPara('Tích hợp GitHub Actions CI/CD — tự động chạy regression test mỗi khi có cập nhật'),
    bulletPara('Mở rộng sang Mobile Testing — Playwright Mobile emulation (iPhone, Android)'),
    bulletPara('Thêm Performance Testing với k6 hoặc Lighthouse'),
    bulletPara('Xây dựng Test Data Management — quản lý dữ liệu test có hệ thống'),

    spacer(), spacer(),
    new Paragraph({
      children: [
        new TextRun({ text: 'Báo cáo hoàn thành: 17/05/2025', italics: true, size: 20, color: COLOR.GRAY }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Nhóm 4 — Lớp C203 — Môn Kiểm Thử Phần Mềm Nâng cao', bold: true, size: 22, color: COLOR.PRIMARY }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Học viện Kỹ Thuật Mật Mã', size: 20, color: COLOR.GRAY }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  ];
}

// ─────────────────────────────────────────────────────────────
// MAIN: Tạo Document
// ─────────────────────────────────────────────────────────────
async function main() {
  const doc = new Document({
    creator: 'Nhom 4 — C203',
    title: 'Bao cao Kiem thu Phan mem — CellphoneS',
    description: 'Bao cao kiem thu tu dong website cellphones.com.vn bang Playwright + JavaScript',
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 22 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top:    convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left:   convertInchesToTwip(1.2),
              right:  convertInchesToTwip(1),
            },
          },
        },
        children: [
          ...coverPage(),
          ...thankYouSection(),
          pageBreak(),
          ...introSection(),
          ...requirementsSection(),
          ...scopeSection(),
          ...architectureSection(),
          ...processSection(),
          ...scheduleSection(),
          ...resourcesSection(),
          ...testCasesSection(),
          ...resultsSection(),
          ...bugSection(),
          ...conclusionSection(),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  writeFileSync(OUTPUT_PATH, buffer);
  console.log(`\n✓ File Word da tao xong: ${OUTPUT_PATH}`);
  console.log(`  Kich thuoc: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(console.error);
