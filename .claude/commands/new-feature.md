# New Feature Workflow

Khi được yêu cầu tạo tính năng mới, thực hiện đúng thứ tự sau.

---

## Step 0: Thu thập thông tin (trước khi viết code)

<!-- Thêm chú thíchs -->
Xác nhận với user/ticket:

- [ ] **Entity name**: Tên đối tượng quản lý (ví dụ: `PersonnelRecord`, `Contract`)
- [ ] **Feature path**: Vị trí trong project (ví dụ: `management-human/personnel-records`)
- [ ] **Fields**: Các fields của entity (tên, type, bắt buộc?)
- [ ] **API endpoints**: Paths và HTTP methods
- [ ] **Filter fields**: Người dùng có thể lọc theo gì?
- [ ] **Permissions**: Ai được xem/tạo/sửa/xóa?

> Nếu thiếu thông tin → Hỏi trước, không tự đoán.

---

## Step 1: Generate boilerplate

```bash
# Feature đơn
npm run generate:feature {feature-path} {entity-name}

# Sub-feature
npm run generate:feature {parent}/{child} {entity-name}

# Interactive mode (chọn từ danh sách)
npm run generate:feature:interactive
```

Ví dụ:
```bash
npm run generate:feature management-human/personnel-records PersonnelRecord
```

Xem chi tiết generator: [`.claude/docs/feature-generator.md`](../docs/feature-generator.md)

---

## Step 2: API Layer (`src/core/api/{feature}/`)

### 2.1 Định nghĩa API paths (`index.ts`)

```typescript
export const personnelRecordPaths = {
  getList: '/api/PersonnelRecord/GetPaging',
  getById: (id: string) => `/api/PersonnelRecord/GetById/${id}`,
  getAll: '/api/PersonnelRecord/GetAll',
  upsert: '/api/PersonnelRecord/Upsert',
};
```

### 2.2 Định nghĩa Types (`types.ts`)

```typescript
import type { BaseResponse, PaginationResponse } from '@/core/base/http-client.types';

// Request
export interface GetPersonnelRecordPagingRequest {
  Keyword?: string;
  PageNumber: number;
  PageSize: number;
  Status?: number;
  DepartmentId?: string;
}

export interface UpsertPersonnelRecordRequest {
  id: string | null;
  fullName: string;
  code: string;
  departmentId: string;
  status: number;
  action: 0 | 1 | 2;  // 0=create, 1=update, 2=delete
}

// Response
export type ResponseGetPersonnelRecordPaging = PaginationResponse<PersonnelRecordItem>;
export type ResponseGetPersonnelRecordById = BaseResponse & { data: PersonnelRecordItem };
export type ResponseUpsertPersonnelRecord = BaseResponse;

// Entity
export interface PersonnelRecordItem {
  id: string;
  code: string;
  fullName: string;
  departmentId: string;
  departmentName: string;
  status: number;
  createdAt: string;
}
```

---

## Step 3: Feature Types (`src/features/{feature}/types/form.types.ts`)

```typescript
// Filter form state
export interface PersonnelRecordFilterFormData {
  keyword?: string;
  status?: number;
  departmentId?: string;
}

// Form submission state
export interface PersonnelRecordFormData {
  fullName: string;
  code: string;
  departmentId: string;
  status: number;
}
```

---

## Step 4: Form Mapper (`src/features/{feature}/utils/form-mapper.ts`)

```typescript
import type { PersonnelRecordFilterFormData, PersonnelRecordFormData } from '../types/form.types';
import type { GetPersonnelRecordPagingRequest, UpsertPersonnelRecordRequest } from '@/core/api/.../types';

export const mapFilterToRequest = (
  filter: PersonnelRecordFilterFormData,
  page: number = 1,
  pageSize: number = 20
): GetPersonnelRecordPagingRequest => ({
  PageNumber: page,
  PageSize: pageSize,
  Keyword: filter.keyword || undefined,
  Status: filter.status,
  DepartmentId: filter.departmentId || undefined,
});

export const mapEntityToFormData = (record: PersonnelRecordItem): PersonnelRecordFormData => ({
  fullName: record.fullName,
  code: record.code,
  departmentId: record.departmentId,
  status: record.status,
});

export const mapFormDataToCreateRequest = (data: PersonnelRecordFormData): UpsertPersonnelRecordRequest => ({
  id: null,
  ...data,
  action: 0,
});

export const mapFormDataToUpdateRequest = (id: string, data: PersonnelRecordFormData): UpsertPersonnelRecordRequest => ({
  id,
  ...data,
  action: 1,
});
```

---

## Step 5: Service (`src/features/{feature}/service/index.ts`)

```typescript
import { httpClient } from '@/core/base/http-client';
import { personnelRecordPaths } from '@/core/api/{feature}';
import type { GetPersonnelRecordPagingRequest, UpsertPersonnelRecordRequest } from '@/core/api/{feature}/types';

export const personnelRecordService = {
  getList: (params: GetPersonnelRecordPagingRequest) =>
    httpClient.get(personnelRecordPaths.getList, { params }),

  getById: (id: string) =>
    httpClient.get(personnelRecordPaths.getById(id)),

  getAll: () =>
    httpClient.get(personnelRecordPaths.getAll),

  upsert: (data: UpsertPersonnelRecordRequest) =>
    httpClient.patch(personnelRecordPaths.upsert, data),
};
```

---

## Step 6: Hooks (`src/features/{feature}/hooks/`)

### 6.1 useFilterForm.ts — BẮT BUỘC dùng useQueryParams

```typescript
import { useMemo, useCallback } from 'react';
import { useQueryParams } from '@/shared/hooks/useQueryParams';
import { mapFilterToRequest } from '../utils/form-mapper';

const PARAM_KEYWORD = 'keyword';
const PARAM_STATUS = 'status';
const PARAM_DEPARTMENT = 'departmentId';

export const useFilterForm = () => {
  const { page, pageSize, getParam, updateParams } = useQueryParams({
    page: 'pageNumber',
    pageSize: 'pageSize',
  });

  const filters = useMemo(() => ({
    keyword: getParam(PARAM_KEYWORD),
    status: getParam(PARAM_STATUS) ? Number(getParam(PARAM_STATUS)) : undefined,
    departmentId: getParam(PARAM_DEPARTMENT),
  }), [getParam]);

  const listParams = useMemo(
    () => mapFilterToRequest(filters, page, pageSize),
    [filters, page, pageSize]
  );

  const onPageChange = useCallback((newPage: number) => {
    updateParams({ pageNumber: newPage });
  }, [updateParams]);

  const onPageSizeChange = useCallback((_: number, newPageSize: number) => {
    updateParams({ pageNumber: 1, pageSize: newPageSize });
  }, [updateParams]);

  const onFilterChange = useCallback((changed: Partial<typeof filters>) => {
    updateParams({ ...changed, pageNumber: 1 });
  }, [updateParams]);

  return { filters, listParams, page, pageSize, onPageChange, onPageSizeChange, onFilterChange };
};
```

### 6.2 useGetPersonnelRecordList.ts

```typescript
const PERSONNEL_RECORD_LIST_KEY = 'personnel-record-list';

export const useGetPersonnelRecordList = (params: GetPersonnelRecordPagingRequest) => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [PERSONNEL_RECORD_LIST_KEY, params],
    queryFn: () => personnelRecordService.getList(params),
  });

  const response = data?.data as unknown as ResponseGetPersonnelRecordPaging;
  const items = useMemo(() => response?.items ?? [], [response]);
  const total = useMemo(() => response?.totalCount ?? 0, [response]);

  return { items, total, isLoading, isFetching, refetch };
};
```

### 6.3 useFormAction.ts

```typescript
export const useFormAction = () => {
  const queryClient = useQueryClient();
  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: [PERSONNEL_RECORD_LIST_KEY] });

  const createMutation = useMutation({
    mutationFn: (data: UpsertPersonnelRecordRequest) =>
      personnelRecordService.upsert({ ...data, action: 0 }),
    onSuccess: invalidateList,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpsertPersonnelRecordRequest) =>
      personnelRecordService.upsert({ ...data, action: 1 }),
    onSuccess: invalidateList,
  });

  const deleteMutation = useMutation({
    mutationFn: (data: UpsertPersonnelRecordRequest) =>
      personnelRecordService.upsert({ ...data, action: 2 }),
    onSuccess: invalidateList,
  });

  return {
    createRecord: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateRecord: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteRecord: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
};
```

### 6.4 hooks/index.ts — Re-export tất cả

```typescript
export { useFilterForm } from './useFilterForm';
export { useGetPersonnelRecordList } from './useGetPersonnelRecordList';
export { useGetPersonnelRecordById } from './useGetPersonnelRecordById';
export { useFormAction } from './useFormAction';
```

---

## Step 7: Components

### 7.1 FilterForm.tsx

Xem pattern: [`rules/filter-pattern.md`](../rules/filter-pattern.md)

```tsx
export const FilterForm: React.FC<FilterFormProps> = React.memo(({ filters, onFilterChange }) => (
  <div className="flex flex-wrap items-center gap-4">
    <DebouncedInput
      placeholder="Tìm kiếm mã, tên..."
      value={filters.keyword}
      onFilterChange={(value) => onFilterChange({ keyword: value })}
      className="w-64"
    />
    <Select
      placeholder="Trạng thái"
      value={filters.status}
      onChange={(value) => onFilterChange({ status: value })}
      allowClear
      className="w-40"
      options={STATUS_OPTIONS}
    />
  </div>
));
FilterForm.displayName = 'FilterForm';
```

### 7.2 TablePersonnelRecord.tsx

Xem pattern: [`rules/component-patterns.md`](../rules/component-patterns.md)

- `columns` phải được `useMemo`
- Dùng `<DataTable>` từ foundation
- Dùng `<LinkCell>` cho clickable cells
- Dùng `<StatusTag>` cho status column

---

## Step 8: Pages

Xem layout chuẩn: [`rules/page-layout-patterns.md`](../rules/page-layout-patterns.md)

- `{Entity}Page.tsx` — List page (FilterForm + DataTable)
- `Add{Entity}.tsx` — Add/Copy form page
- `View{Entity}.tsx` — View/Edit page (dùng location.state cho mode)

---

## Step 9: Router

### 9.1 Thêm paths (`src/app/router/paths.ts`)

```typescript
PERSONNEL_RECORD_LIST: '/management-human/personnel-records',
PERSONNEL_RECORD_ADD: '/management-human/personnel-records/add',
PERSONNEL_RECORD_VIEW: '/management-human/personnel-records/:id',
```

### 9.2 Tạo route module (`src/app/router/modules/management-human.tsx`)

```typescript
const PersonnelRecordPage = lazy(() =>
  import('@/features/management-human/personnel-records/pages/PersonnelRecordPage')
);
const AddPersonnelRecord = lazy(() =>
  import('@/features/management-human/personnel-records/pages/AddPersonnelRecord')
);
const ViewPersonnelRecord = lazy(() =>
  import('@/features/management-human/personnel-records/pages/ViewPersonnelRecord')
);

export const managementHumanRoutes = [
  { path: PATHS.PERSONNEL_RECORD_LIST, element: <PersonnelRecordPage /> },
  { path: PATHS.PERSONNEL_RECORD_ADD, element: <AddPersonnelRecord /> },
  { path: PATHS.PERSONNEL_RECORD_VIEW, element: <ViewPersonnelRecord /> },
];
```

### 9.3 Đăng ký trong `routes.tsx`

Import và spread route module vào router config.

---

## Step 10: Kiểm tra cuối

```bash
# TypeScript check — KHÔNG ĐƯỢC có lỗi
npx tsc --noEmit
```

- [ ] KHÔNG có màu hardcode (hex/rgb) — chỉ dùng Tailwind theme classes
- [ ] Filter sync với URL (`useQueryParams`)
- [ ] Pagination reset về 1 khi filter thay đổi
- [ ] `useMemo` cho table columns
- [ ] `displayName` cho React.memo components
- [ ] Pages được lazy load trong router
- [ ] `toast.success/error` (không phải `message` antd)
- [ ] Validation dùng `requiredWithTrim()`

---

## Commit format cho feature mới

```bash
feat(scope): mô tả tính năng

# Ví dụ:
feat(personnel-records): add list page with filter and pagination
feat(personnel-records): add create and edit form
feat(personnel-records): add delete confirmation modal
```

> Nên chia nhỏ commit theo từng phần: API layer → hooks → components → pages → router.
