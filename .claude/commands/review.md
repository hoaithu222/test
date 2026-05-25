# Code Review Checklist

Khi được yêu cầu review code, kiểm tra tuần tự theo 8 categories sau. Báo cáo vi phạm cụ thể (file:line) và đề xuất fix.

---

## 1. Color System (CRITICAL)

Vi phạm ở đây → **reject ngay**, không cần check thêm.

- [ ] **KHÔNG** có màu hardcode trong `className`: `bg-white`, `text-gray-500`, `border-gray-200`, `bg-[#...]`
- [ ] **KHÔNG** có `style={{ color: '#...' }}` hoặc `style={{ backgroundColor: '#...' }}`
- [ ] Status colors dùng đúng pattern: `bg-status-{type}-bg text-status-{type}-text`
- [ ] Inline style dùng CSS variables: `style={{ color: 'var(--color-text-primary)' }}`

```tsx
// ❌ Vi phạm
<div className="bg-white text-gray-500 border-gray-200">
<span style={{ color: '#059669' }}>

// ✅ Đúng
<div className="bg-bg-paper text-text-secondary border-border-main">
<span className="text-status-success-text">
```

---

## 2. Filter & Pagination Pattern

- [ ] Filter state KHÔNG dùng `useState` — phải dùng `useQueryParams`
- [ ] Có hook `useFilterForm.ts` riêng trong `hooks/`
- [ ] `onFilterChange` luôn reset `pageNumber: 1`
- [ ] Search input dùng `DebouncedInput` (không phải `Input` thường với custom debounce)
- [ ] `filters` và `listParams` được `useMemo`
- [ ] `onPageChange`, `onPageSizeChange`, `onFilterChange` được `useCallback`

```typescript
// ❌ Vi phạm
const [keyword, setKeyword] = useState('');
const [page, setPage] = useState(1);

// ✅ Đúng
const { page, pageSize, getParam, updateParams } = useQueryParams({...});
```

---

## 3. API & Data Fetching Pattern

- [ ] **KHÔNG** có `useEffect` + `useState` để fetch data
- [ ] **KHÔNG** gọi `httpClient` trực tiếp trong component hay hook ngoài service
- [ ] Tất cả API call đi qua service layer (`entityService.getList(...)`)
- [ ] `useQuery` hooks có `queryKey` đúng format: `[KEY, params]`
- [ ] `useMutation` có `onSuccess` invalidate queries liên quan
- [ ] Conditional queries có `enabled: !!id` flag
- [ ] Response data được `useMemo`: `const items = useMemo(() => response?.items ?? [], [response])`

```typescript
// ❌ Vi phạm
useEffect(() => {
  httpClient.get('/api/Entity/GetPaging').then(setData);
}, []);

// ✅ Đúng
const { items, total, isLoading } = useGetEntityList(listParams);
```

---

## 4. TypeScript

- [ ] **KHÔNG** có `any` type (dùng `unknown` nếu cần type không xác định)
- [ ] **KHÔNG** có relative path dài: `../../../` — dùng `@/`
- [ ] `import type` cho type-only imports
- [ ] Props của component có interface riêng (không dùng inline type)
- [ ] Response types được define trong `src/core/api/{feature}/types.ts`
- [ ] Không có `ts-ignore` hoặc `ts-expect-error` không có giải thích

```typescript
// ❌ Vi phạm
import { SomeType } from '../../../core/api/feature/types';
const data: any = response.data;

// ✅ Đúng
import type { SomeType } from '@/core/api/feature/types';
const data: unknown = response.data;
```

---

## 5. Component Quality

- [ ] `React.memo` cho table components, filter form components
- [ ] `useMemo` cho table `columns` array (bắt buộc)
- [ ] `displayName` set cho mọi `React.memo` component
- [ ] `useCallback` cho handlers truyền xuống children (tránh re-render)
- [ ] Default values cho optional props trong destructuring
- [ ] Optional chaining cho optional callbacks: `onEdit?.(record)`

```tsx
// ❌ Vi phạm — columns không được memoize
const columns = [ ... ]; // Tạo mới mỗi render

// ✅ Đúng
const columns = useMemo(() => [ ... ], [onView, onEdit]);

// ❌ Vi phạm — thiếu displayName
export const TableEntity = React.memo(({ ... }) => { ... });

// ✅ Đúng
TableEntity.displayName = 'TableEntity';
```

---

## 6. Shared Utilities (BẮT BUỘC dùng lại)

- [ ] Date formatting dùng `formatDateToDDMMYYYY` từ `@/shared/utils/dateFormat`
- [ ] Required validation dùng `requiredWithTrim()` từ `@/shared/utils/validation`
- [ ] Toast notification dùng `toast` từ `@/foundation/widgets/toast/useToast` (không phải `message` antd)
- [ ] Status display dùng `<StatusTag>` (không tự tạo badge)
- [ ] Table dùng `<DataTable>` từ foundation (không tự build)
- [ ] Search input dùng `<DebouncedInput>` từ foundation

```typescript
// ❌ Vi phạm
import { message } from 'antd';
message.success('Lưu thành công');
dayjs(date).format('DD/MM/YYYY');

// ✅ Đúng
import { toast } from '@/foundation/widgets/toast/useToast';
toast.success('Lưu thành công');
import { formatDateToDDMMYYYY } from '@/shared/utils/dateFormat';
formatDateToDDMMYYYY(date);
```

---

## 7. Feature Structure & Architecture

- [ ] Đúng cấu trúc thư mục: `components/`, `hooks/`, `pages/`, `service/`, `types/`, `utils/`
- [ ] `hooks/index.ts` re-export tất cả hooks của feature
- [ ] `form-mapper.ts` có các hàm: `mapFilterToRequest`, `mapEntityToFormData`, `mapFormDataToRequest`
- [ ] Pages được lazy load trong router
- [ ] API paths định nghĩa trong `src/core/api/{feature}/index.ts`
- [ ] **KHÔNG** import từ feature khác trực tiếp (dùng shared hooks/components)

---

## 8. UI/UX & Page Layout

- [ ] Page layout đúng chuẩn: Header (`bg-bg-paper rounded-lg p-4`) → Content (`bg-bg-paper rounded-lg p-4`)
- [ ] Header có back button (`LeftOutlined`) và title (`text-lg text-text-primary font-semibold`)
- [ ] Loading states có Skeleton hoặc `isLoading` spinner
- [ ] Empty states được xử lý (không hiển thị bảng trống không có thông báo)
- [ ] Form có validation và hiển thị lỗi rõ ràng
- [ ] Delete actions có `ConfirmModal` xác nhận
- [ ] Tailwind classes dùng rem-based (không dùng `h-[42px]`, `w-[420px]` fixed px)

```tsx
// ❌ Vi phạm — Fixed px, không scale theo viewport
<div className="h-[42px] w-[420px]">

// ✅ Đúng — Rem-based, scale theo viewport
<div className="h-10 w-full max-w-sm">
```

---

## Báo cáo kết quả review

Sau khi kiểm tra, báo cáo theo format:

```
## Kết quả Review

### ❌ Vi phạm cần fix trước khi merge
1. [COLOR] `src/features/xxx/components/Table.tsx:45` — Dùng `text-gray-500`, thay bằng `text-text-secondary`
2. [PATTERN] `src/features/xxx/pages/ListPage.tsx:12` — Dùng `useState` cho filter, cần refactor sang `useQueryParams`

### ⚠️ Cảnh báo (nên fix)
1. [PERF] `src/features/xxx/components/Table.tsx:23` — `columns` không được memoize
2. [TYPE] `src/features/xxx/hooks/useGet.ts:8` — Nên dùng `import type` thay `import`

### ✅ Đạt (không cần thay đổi)
- API pattern đúng chuẩn
- Git commit message đúng format
```
