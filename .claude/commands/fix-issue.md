# Fix Issue Workflow

Khi được yêu cầu sửa bug hoặc fix issue, thực hiện đúng thứ tự sau.

---

## Step 1: Hiểu vấn đề

Trước khi đọc code, xác định rõ:

- **Triệu chứng**: Người dùng thấy gì? (lỗi UI, lỗi console, behavior sai)
- **Reproduce**: Làm gì để tái hiện lỗi?
- **Expected**: Đúng ra phải xảy ra gì?
- **Scope**: Feature/module nào bị ảnh hưởng?

> Nếu mô tả bug chưa rõ → Hỏi thêm trước, không đoán mò.

---

## Step 2: Xác định vị trí code

### Tìm theo luồng

```
Trang bị lỗi
  → src/features/{feature}/pages/         ← Page component
  → src/features/{feature}/hooks/         ← Logic hooks
  → src/features/{feature}/service/       ← API calls
  → src/core/api/{feature}/types.ts       ← Types
```

### Tìm nhanh

```bash
# Tìm component theo tên
grep -r "ComponentName" src/ --include="*.tsx"

# Tìm theo API endpoint
grep -r "api/Entity/GetById" src/

# Tìm theo query key
grep -r "entity-list" src/
```

### Đọc code trước khi sửa — bắt buộc

Đọc ít nhất: page component + hook liên quan + service. Hiểu context đầy đủ trước khi thay đổi bất cứ thứ gì.

---

## Step 3: Root Cause Analysis

Phân biệt **triệu chứng** và **nguyên nhân gốc**:

| Triệu chứng | Nguyên nhân gốc thường gặp |
|-------------|--------------------------|
| Data không load | `enabled` flag sai / query key sai / params undefined |
| Filter không hoạt động | Dùng `useState` thay `useQueryParams` / thiếu reset page |
| Form không submit | Validation error bị nuốt / `await form.validateFields()` thiếu try-catch |
| UI lỗi sau mutation | Quên `invalidateQueries` sau create/update/delete |
| TypeScript error | Type mismatch / `any` ẩn / response type sai |
| Màu hiển thị sai | Dùng màu hardcode thay theme class |
| Trang trắng | Lazy load error / route sai / import lỗi |

### Kiểm tra console và TypeScript

```bash
# Bắt buộc chạy để xem TypeScript errors
npx tsc --noEmit
```

---

## Step 4: Lên kế hoạch sửa

Trước khi sửa, liệt kê:

1. **Files cần sửa**: (chỉ files thực sự liên quan)
2. **Files KHÔNG sửa**: (tránh scope creep)
3. **Impact**: Sửa cái này có ảnh hưởng phần khác không?
4. **Approach**: Cách sửa ít rủi ro nhất

> **KHÔNG** sửa code không liên quan đến bug (dù thấy code xấu).
> **KHÔNG** refactor trong cùng một PR với bug fix.

---

## Step 5: Implement Fix

### Checklist khi sửa

- [ ] Chỉ sửa đúng phần gây ra bug
- [ ] Không dùng màu hardcode mới
- [ ] Không dùng `any` TypeScript mới
- [ ] Không thêm `useEffect + useState` để fetch data
- [ ] Toast thông báo dùng `toast` từ foundation (không phải `message` antd)

### Patterns fix thường gặp

**Bug: Data không load**
```typescript
// ❌ Thường gặp — query không chạy vì enabled sai
const { data } = useQuery({
  queryKey: ['entity', id],
  queryFn: () => entityService.getById(id),
  // enabled: !!id  ← Quên dòng này
});

// ✅ Fix
enabled: !!id,
```

**Bug: Filter reset page không hoạt động**
```typescript
// ❌ Quên reset pageNumber
const onFilterChange = (filter) => {
  updateParams({ ...filter });
};

// ✅ Fix
const onFilterChange = (filter) => {
  updateParams({ ...filter, pageNumber: 1 });
};
```

**Bug: Mutation không refresh data**
```typescript
// ❌ Quên invalidate
const mutation = useMutation({
  mutationFn: entityService.upsert,
  // Quên onSuccess
});

// ✅ Fix
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: [ENTITY_LIST_QUERY_KEY] });
},
```

**Bug: Form validation không bắt lỗi whitespace**
```typescript
// ❌ Chỉ check required, không check khoảng trắng
rules={[{ required: true, message: 'Bắt buộc' }]}

// ✅ Fix
import { requiredWithTrim } from '@/shared/utils/validation';
rules={[requiredWithTrim('Vui lòng nhập tên')]}
```

---

## Step 6: Verify

```bash
# 1. Kiểm tra TypeScript — BẮTBUỘC
npx tsc --noEmit

# 2. Không có lỗi? Kiểm tra trong browser:
#    - Bug đã được fix chưa?
#    - Các chức năng liên quan còn hoạt động không? (regression check)
#    - Console không có error mới nào không?
```

### Regression checklist

- [ ] Trang liên quan vẫn load bình thường
- [ ] CRUD operations vẫn hoạt động
- [ ] Filter/pagination vẫn hoạt động
- [ ] Không có TypeScript error mới

---

## Commit format cho bug fix

```bash
fix(scope): mô tả ngắn gọn vấn đề đã sửa

# Ví dụ:
fix(personnel): correct filter not resetting page on status change
fix(gantt): resolve task structure hook missing enabled flag
fix(auth): handle token refresh when session expires
```
