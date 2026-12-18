<script setup lang="ts">
import type { FormInstance, FormItemProps } from "ant-design-vue"
import { ReloadOutlined, SearchOutlined } from "@ant-design/icons-vue"
import { computed, ref, watch } from "vue"

// 定义 props
const props = withDefaults(
  defineProps<{
    // 初始搜索条件
    initialValues?: Record<string, any>
    // 标签宽度（控制对齐核心）
    labelWidth?: string | number
    // 每行显示的表单项数量（响应式）
    itemsPerRow?: {
      xs?: number
      sm?: number
      md?: number
      lg?: number
    }
    // 表单实例（用于外部控制）
    formInstance?: FormInstance
  }>(),
  {
    labelWidth: 80, // 默认标签宽度80px，保证所有标签对齐
    initialValues: () => ({}),
    itemsPerRow: () => ({
      xs: 1, // 移动端每行1个
      sm: 2, // 平板每行2个
      md: 3, // 小屏电脑每行3个
      lg: 4 // 大屏电脑每行4个
    })
  }
)

// 定义事件
const emit = defineEmits<{
  // 搜索事件
  search: [values: Record<string, any>]
  // 重置事件
  reset: []
}>()

// 计算表单项栅格列数（根据每行数量自动分配）
const getColSpan = computed(() => {
  const { xs, sm, md, lg } = props.itemsPerRow
  return {
    xs: 24 / (xs || 1),
    sm: 24 / (sm || 2),
    md: 24 / (md || 3),
    lg: 24 / (lg || 4)
  }
})

// 表单标签/内容区域布局（控制对齐）
const labelCol = computed<FormItemProps["labelCol"]>(() => ({
  span: 6, // 标签占6格
  style: {
    width: props.labelWidth,
    flex: `0 0 ${props.labelWidth}px`, // 固定标签宽度，核心对齐逻辑
    textAlign: "right"
  }
}))

const wrapperCol = computed<FormItemProps["wrapperCol"]>(() => ({
  span: 18 // 内容占18格
}))

// 提供给插槽的表单项属性（简化使用）
function getFormItemProps() {
  return {
    labelCol: labelCol.value,
    wrapperCol: wrapperCol.value
  }
}

// 搜索表单数据
const searchForm = ref<Record<string, any>>({ ...props.initialValues })

// 监听初始值变化
watch(
  () => props.initialValues,
  (newVal) => {
    searchForm.value = { ...newVal }
  },
  { deep: true }
)

// 处理搜索
function handleSearch() {
  // 过滤空值，避免无效查询
  const filterValues = Object.entries(searchForm.value).reduce(
    (acc, [key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        acc[key] = val
      }
      return acc
    },
    {} as Record<string, any>
  )

  emit("search", filterValues)
}

// 处理重置
function handleReset() {
  searchForm.value = { ...props.initialValues }
  emit("reset")
}

// 暴露方法给父组件
defineExpose({
  handleSearch,
  handleReset,
  searchForm
})
</script>

<template>
  <div class="search-form-container">
    <a-form
      :model="searchForm"
      layout="horizontal"
      @finish="handleSearch"
      class="search-form"
      :label-col="labelCol"
      :wrapper-col="wrapperCol"
    >
      <!-- 栅格容器：保证表单项整齐排列 -->
      <a-row :gutter="[16, 16]" class="search-form-row">
        <!-- 插槽：自定义搜索项（自动继承对齐样式） -->
        <slot v-bind="{ searchForm, getFormItemProps }" />

        <!-- 操作按钮区域：固定在一行末尾，对齐表单项 -->
        <a-col :xs="24" :sm="24" :md="24" :lg="8" class="search-form-actions-col">
          <div class="search-form-actions">
            <a-button type="primary" html-type="submit" class="search-btn">
              <template #icon>
                <SearchOutlined />
              </template>
              搜索
            </a-button>
            <a-button @click="handleReset" class="reset-btn">
              <template #icon>
                <ReloadOutlined />
              </template>
              重置
            </a-button>

            <!-- 扩展按钮插槽 -->
            <slot name="actions" />
          </div>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<style scoped lang="scss">
.search-form-container {
  padding: 20px;
  // 跟随主题背景色，避免暗色/深蓝主题下出现白底
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 20px;

  .search-form {
    :deep(.ant-form-item) {
      margin-bottom: 0; // 移除默认间距，由栅格gutter控制
    }

    .search-form-row {
      align-items: flex-end; // 保证行内所有表单项底部对齐
    }

    .search-form-actions-col {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding-left: calc(80px + 16px) !important; // 与标签宽度对齐，核心！
    }

    .search-form-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
    }

    .search-btn {
      background: #1677ff;
      border-color: #1677ff;
      height: 32px;
      padding: 0 16px;
      &:hover {
        background: #4096ff;
        border-color: #4096ff;
      }
    }

    .reset-btn {
      border-color: #d9d9d9;
      height: 32px;
      padding: 0 16px;
      &:hover {
        border-color: #b3b3b3;
      }
    }
  }
}

// 确保标签文字不会换行，保持对齐
:deep(.ant-form-item-label > label) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 响应式适配
@media (max-width: 768px) {
  .search-form-container {
    .search-form {
      .search-form-actions-col {
        padding-left: 0 !important; // 移动端取消左偏移
        margin-top: 8px;
      }

      :deep(.ant-form-item-label) {
        text-align: left !important; // 移动端标签左对齐
      }
    }
  }
}
</style>
