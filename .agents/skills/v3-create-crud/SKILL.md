---
name: v3-create-crud
description: 创建增删改查（CRUD）页面，基于 Ant Design Vue 组件库，包含表格、搜索、分页、新增/编辑弹窗、删除确认等功能。当用户提到以下任何场景时都应触发：创建管理页面、创建列表页、创建表格页。即使用户没有明确说 CRUD，只要意图是创建带表格和表单操作的后台页面就应该使用此 Skill。使用时需提供模块名称和字段信息。
metadata:
  author: Glittering Ma & pany
  version: "2026.12.10"
---

# 创建 CRUD 页面

根据用户提供的模块名称和字段信息，生成增删改查页面。

本 Skill 定义的是默认 CRUD 模式，当用户的实际需求与本 Skill 约定冲突时，以用户需求为准，灵活调整。

## 输入要求

用户需提供：
1. **模块名称**（如 `product`、`order`）— 用于目录名和命名
2. **字段列表** — 每个字段需明确：
   - 字段名（英文，camelCase）
   - 中文标签
   - 类型（string / number / boolean / enum / date 等）
   - 是否必填
   - 是否作为搜索条件
   - 是否需要自定义渲染（如 tag 状态展示）

如果用户信息不完整，主动询问补全后再生成。

## 生成文件

在 `src/pages/<模块路径>/` 下生成：

1. `index.vue` — 页面主文件
2. `apis/index.ts` — 接口文件
3. `apis/type.ts` — 类型定义

## 设计决策指引

生成代码时需要做出的判断（不要机械套用，根据具体场景决定）：

**弹窗宽度** — 默认用 `width="520"`，有复杂布局用 `width="720"` 或更大的像素值。

**工具栏按钮** — 按需组合，不必全部包含：
- "新增" 几乎总是需要的
- "批量删除" 仅在有批量操作需求时添加（对应表格 row-selection）
- "下载/导出" 仅在有导出需求时添加
- "刷新当前页" 推荐保留，方便调试和手动刷新

**删除确认文案** — 选择对用户最有辨识度的字段作为确认提示（如用户名、订单编号、商品名称），而不是 id。

**搜索参数传递** — 保持简单，避免类型体操：
- 字段少（2-3 个）时可以逐个列出
- 字段多时用 `...searchData` 展开更简洁
- 核心原则：不要出现 `as any`，除非明确要求

**表单字段 vs 表格列** — 不是所有字段都同时出现在两处：
- 仅创建时需要的字段（如密码）：表单中有，表格中无
- 系统生成的字段（如创建时间）：表格中有，表单中无
- 用 `v-if="formData.id === undefined"` 控制仅新增时显示的字段

## 页面结构规范

页面整体包裹在 `<div class="app-container">` 中，由搜索区域、表格区域、弹窗三部分组成。

### 1. 搜索区域

- `a-card`：`:bordered="false"` + `class="search-wrapper"`
- 内含 `a-form`：`ref="searchFormRef"` + `layout="inline"` + `:model="searchData"`
- 每个搜索字段设置 `name`（`resetFields` 依赖它）和 `label`
- 末尾放查询按钮（`type="primary"` + `SearchOutlined` 图标）和重置按钮（`ReloadOutlined` 图标）

### 2. 表格区域

- `a-card`：`:bordered="false"`
- 工具栏（`div.toolbar-wrapper`）分左右两侧：
  - 左侧：文字按钮（新增、批量删除等）
  - 右侧：图标按钮 + `a-tooltip`（下载、刷新当前页等）
- 表格（`div.table-wrapper` > `a-table`）：
  - 基础属性：`:columns="columns"` + `:data-source="tableData"` + `:loading="loading"` + `:pagination="false"` + `row-key="id"`
  - 需要批量操作时加 `:row-selection`
  - 数据列：`{ title, dataIndex, align: "center" }`
  - 操作列：`{ title: "操作", key: "action", fixed: "right", width: 150, align: "center" }`，通过 `#bodyCell` 插槽放修改/删除按钮（`type="link" size="small"`）
  - 操作列按钮将 `record` 传给强类型 handler 时，使用 `record as XxxData` 明确行类型，不要使用 `as any`
- 分页（`div.pager-wrapper` > `a-pagination`）

### 3. 弹窗

- `a-modal`：`v-model:open="dialogVisible"` + 通过 `formData.id === undefined` 判断新增/修改标题 + `@afterClose="resetForm"`
- 使用 `@afterClose` 而非 `@cancel`（确保关闭动画结束后再重置，避免用户看到表单内容闪烁）
- 表单：`ref="formRef"` + `:model="formData"` + `:rules="formRules"` + `:label-col="{ style: { width: '90px' } }"`
- footer 插槽：取消按钮 + 确认按钮（`type="primary"` + `:loading="loading"`）

## 代码组织规范

使用 `<script lang="ts" setup>` + `defineOptions({ name: "PascalCase 模块名" })`。

顶部声明共享的 `loading` `ref` 和 `usePagination` 解构，分页请求统一通过 `callback`、`resetCurrentPage`、`watchPagination` 组织。

逻辑按增删改查分区，用 `// #region` 和 `// #endregion` 标记：

### 增（Create）

```ts
const DEFAULT_FORM_DATA: CreateOrUpdateXxxRequestData = {
  id: undefined,
  // ... 所有表单字段的初始值
}
const dialogVisible = ref<boolean>(false)
const formRef = useTemplateRef<FormInstance>("formRef")
const formData = ref<CreateOrUpdateXxxRequestData>(cloneDeep(DEFAULT_FORM_DATA))
const formRules: Record<string, Rule[]> = { /* 验证规则 */ }

async function handleCreateOrUpdate() {
  try {
    await formRef.value?.validate()
  } catch {
    message.error("表单校验不通过")
    return
  }
  loading.value = true
  const api = formData.value.id === undefined ? createXxxApi : updateXxxApi
  api(formData.value).then(() => {
    message.success("操作成功")
    dialogVisible.value = false
  }).finally(() => {
    loading.value = false
    getTableData()
  })
}

function resetForm() {
  formRef.value?.clearValidate()
  formData.value = cloneDeep(DEFAULT_FORM_DATA)
}
```

**为什么新增和编辑共用一个弹窗**：减少重复代码，通过 `id` 是否存在区分状态，共享验证规则和提交逻辑。

**注意**：Ant Design Vue 的 `validate()` 返回 Promise，校验失败时 reject（没有回调里的 `valid` 参数），因此用 `try/catch` 处理校验失败。

### 删（Delete）

```ts
function handleDelete(row: XxxData) {
  Modal.confirm({
    title: "提示",
    content: `正在删除${模块中文名}：${row.辨识字段}，确认删除？`,
    okText: "确定",
    cancelText: "取消",
    onOk: () => {
      loading.value = true
      // 返回 Promise，弹窗的确定按钮会自动进入 loading 状态直到 resolve
      return deleteXxxApi(row.id).then(() => {
        message.success("删除成功")
      }).finally(() => {
        loading.value = false
        getTableData()
      })
    }
  })
}
```

### 改（Update）

```ts
function handleUpdate(row: XxxData) {
  dialogVisible.value = true
  formData.value = cloneDeep(row)
}
```

**为什么用 `cloneDeep`**：避免编辑时直接修改表格行数据（引用类型），用户取消编辑时表格数据不会被污染。

### 查（Read）

```ts
const tableData = ref<XxxData[]>([])
const searchFormRef = useTemplateRef<FormInstance>("searchFormRef")
const searchData = reactive({ /* 搜索字段，初始值为空字符串 */ })

function getTableData() {
  loading.value = true
  getXxxApi({
    currentPage: paginationData.currentPage,
    size: paginationData.pageSize,
    ...searchData
  }).then(({ data }) => {
    paginationData.total = data.total
    tableData.value = data.list
  }).catch(() => {
    tableData.value = []
  }).finally(() => { loading.value = false })
}

function handleSearch() {
  resetCurrentPage()
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
```

**`handleSearch` 的逻辑**：直接调用 `resetCurrentPage`。`resetCurrentPage` 会在当前已是第 1 页时直接请求，否则重置页码并由分页监听触发请求，避免重复调用。

### 分页监听

```ts
watchPagination()
```

**为什么用 `watchPagination` 而不是 `onMounted`**：让分页变化和初始加载共享同一个入口，数据获取逻辑只写一处。

## usePagination 用法

```ts
import { usePagination } from "@@/composables/usePagination"

const { paginationData, resetCurrentPage, watchPagination } = usePagination({
  callback: getTableData
})
```

`paginationData` 是 `reactive` 对象，包含：`total`、`currentPage`、`pageSizes`、`pageSize`。Ant Design Vue 的分页组件没有 `layout` 概念，功能通过布尔属性组合。模板中使用 `v-model` 双向绑定页码和每页条数：

```ts
// a-pagination 的 page-size-options 需要 string[]，提前转换一次
const pageSizeOptions = computed(() => paginationData.pageSizes.map(String))
```

```html
<a-pagination
  v-model:current="paginationData.currentPage"
  v-model:page-size="paginationData.pageSize"
  :page-size-options="pageSizeOptions"
  :total="paginationData.total"
  :show-total="(total: number) => `共 ${total} 条`"
  show-size-changer
  show-quick-jumper
/>
```

## 表格列的自定义渲染

列配置使用 `TableColumnsType`，自定义渲染统一走 `#bodyCell` 插槽，通过 `column.key` 分支。对于需要视觉区分的字段（状态、角色、类型等），使用 `a-tag` 渲染。思路是：突出重要/异常值，其余用温和颜色兜底。

```ts
const columns: TableColumnsType<XxxData> = [
  { title: "状态", dataIndex: "status", key: "status", align: "center" },
  { title: "角色", dataIndex: "roles", key: "roles", align: "center" },
  { title: "操作", key: "action", align: "center", fixed: "right", width: 150 }
]
```

```html
<a-table :columns="columns" :data-source="tableData" :loading="loading" :pagination="false" row-key="id">
  <template #bodyCell="{ column, record }">
    <!-- boolean：二元对立，可以用 success / error 对比 -->
    <template v-if="column.key === 'status'">
      <a-tag :color="record.status ? 'success' : 'error'">{{ record.status ? "启用" : "禁用" }}</a-tag>
    </template>
    <!-- enum：值高亮 -->
    <template v-else-if="column.key === 'roles'">
      <a-tag :color="record.roles === 'admin' ? 'processing' : 'warning'">{{ record.roles }}</a-tag>
    </template>
    <!-- 操作列 -->
    <template v-else-if="column.key === 'action'">
      <a-button type="link" size="small" @click="handleUpdate(record as XxxData)">修改</a-button>
      <a-button type="link" size="small" danger @click="handleDelete(record as XxxData)">删除</a-button>
    </template>
  </template>
</a-table>
```

当 enum 值需要明确区分时，逐个用 `v-if / v-else-if` 列出，最后用 `v-else` 兜底。

## 表单字段组件选择

根据字段语义选择组件：

| 字段类型 | 组件 | 备注 |
|---------|------|------|
| string（短文本）| `a-input` | `v-model:value` |
| string（长文本）| `a-textarea` | 描述、备注等 |
| string（密码）| `a-input-password` | |
| number | `a-input-number` | `:min` / `:max` 根据业务约束设定 |
| boolean | `a-switch` | 用 `v-model:checked` 绑定 |
| enum | `a-select` + `a-select-option` | 搜索区域加 `allow-clear` |
| date | `a-date-picker value-format="YYYY-MM-DD"` | |
| datetime | `a-date-picker show-time value-format="YYYY-MM-DD HH:mm:ss"` | |

验证规则的 `trigger`：输入型组件（input、textarea）用 `"blur"`，选择型组件（select、date-picker、switch）用 `"change"`。

**注意**：Ant Design Vue 表单项用 `name` 指定字段（不是 `prop`），`v-model:value` 绑定值（不是 `v-model`）。

## 接口规范

接口文件使用命名空间导入类型：`import type * as Xxx from "./type"`

导出四个函数（注释用"增删改查"标记）：

- `createXxxApi` — POST
- `deleteXxxApi` — DELETE，参数为 id
- `updateXxxApi` — PUT
- `getXxxApi` — GET，参数为分页 + 搜索条件

使用 `import { request } from "@/http/axios"` 发起请求。查询接口需指定泛型：`request<Xxx.XxxResponseData>({ ... })`。

## 类型规范

类型文件导出（`ApiResponseData` 是全局类型，无需导入）：

- `CreateOrUpdateXxxRequestData` — 表单提交数据（`id?: number` + 各表单字段）
- `XxxRequestData` — 列表查询参数（`currentPage: number` + `size: number` + 搜索字段用 `?:` 可选标记）
- `XxxData` — 表格行数据（`id: number` + 各展示字段）
- `XxxResponseData` — `ApiResponseData<{ list: XxxData[]; total: number }>`

搜索字段在 `XxxRequestData` 中默认用 `string` 类型（除非明确指定类型），因为搜索框传递的默认是字符串值（除非明确指定类型），需直接保持类型正常，不要随意使用类型断言。

页面中使用具名导入：`import type { CreateOrUpdateXxxRequestData, XxxData } from "./apis/type"`

## 导入规范

```ts
// 类型导入
import type { CreateOrUpdateXxxRequestData, XxxData } from "./apis/type"
import type { FormInstance, TableColumnsType } from "ant-design-vue"
import type { Rule } from "ant-design-vue/es/form"

// API 导入
import { createXxxApi, deleteXxxApi, getXxxApi, updateXxxApi } from "./apis"

// Composable 导入
import { usePagination } from "@@/composables/usePagination"

// 命令式 API（Ant Design Vue 组件按需自动导入，但 message / Modal 需要手动导入）
import { message, Modal } from "ant-design-vue"

// 图标导入（按需，只导入实际使用的）
import { DeleteOutlined, DownloadOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, SyncOutlined } from "@ant-design/icons-vue"

// 工具导入
import { cloneDeep } from "lodash-es"
```

以下为自动导入，无需手动引入：`ref`、`reactive`、`computed`、`useTemplateRef`，以及模板中的 `a-xxx` 组件。

## 样式规范

使用 `<style lang="scss" scoped>`，以下为推荐的基础样式：

```scss
.search-wrapper {
  margin-bottom: 20px;
  :deep(.ant-card-body) {
    padding-bottom: 2px;
  }
}

.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}
```

## 命名约定

模块名为 `product` 时：

| 位置 | 命名 |
|------|------|
| 目录 | `src/pages/.../product/` |
| 组件 name | `Product` |
| API 函数 | `createProductApi` / `deleteProductApi` / `updateProductApi` / `getProductApi` |
| 类型 | `CreateOrUpdateProductRequestData` / `ProductRequestData` / `ProductData` / `ProductResponseData` |
| 命名空间 | `import type * as Product from "./type"` |

## 路由提示

生成代码后，提醒用户在路由配置中添加对应路由。
