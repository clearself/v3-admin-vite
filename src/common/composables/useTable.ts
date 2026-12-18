// 防抖
import type { FormItemProps } from "ant-design-vue"
import { debounce } from "lodash-es"
import { storeToRefs } from "pinia"
import { computed, nextTick, onMounted, reactive, ref, toRefs } from "vue"
import { getTableScroll } from "@/common/utils/tools"
// 国际化
import { useUserStoreOutside } from "@/pinia/stores/user"
/*
  options  object属性 根据需求添加参数 目前有以下参数：
  @params pageSize number类型，自定义表格每页显示条数
  @params showSizeChanger boolean类型，自定义控制是否展示每页多少条的下拉空间
  @params showQuickJumper boolean类型，自定义控制是否展示跳转空间
  @params pageSizeOptions array类型，自定义表格size下拉选项
  @params disabledField string类型，可选中表格时不可选中的判断字段名称 该字段的值必须是true或者false
  @params tableKey string类型，表格全系统唯一标识
  @params extraHeight number类型，表格底部留白的额外高度
  @params delay number类型，表格随窗口变化高度重新计算的延迟时间毫秒
  用法示例：usetable({})作为参数传入
*/
export default function useTable(options?: Record<string, any>) {
  const userStore = useUserStoreOutside()
  const { userId } = storeToRefs(userStore)
  const loading = ref<boolean>(false)
  const scrollY = ref<any>("")
  const dataObj = reactive({
    selectedRowKeys: <any>[],
    selectedRows: <any>[]
  })
  const gutter = ref<number[]>([0, 0])
  const pagination = reactive({
    current: 1,
    pageSize: options?.pageSize ?? 30,
    showSizeChanger: options?.showSizeChanger ?? true, // 用于控制展示每页多少条的下拉
    showQuickJumper: options?.showQuickJumper ?? false,
    total: 0,
    pageSizeOptions: options?.pageSizeOptions ?? ["10", "20", "30", "40", "50", "100"],
    showTotal: (total: number) => `共${total}条`,
    onShowSizeChange: pageSizeChange,
    onChange: pageChange
  })
  // 页数改变的方法
  function pageSizeChange(_val: number, pageNum: number) {
    pagination.pageSize = pageNum // 修改每页显示的条数
    pagination.current = 1
  }
  // 点击上一页下一页的方法
  function pageChange(page: number) {
    pagination.current = page
  }
  // // 表单标签/内容区域布局（控制对齐）
  const labelCol = computed(() => {
    return (options?: Record<string, any>): FormItemProps["labelCol"] => {
      const width = options?.width ?? 90
      return {
        style: {
          width,
          flex: `0 0 ${width}px`, // 固定标签宽度，核心对齐逻辑
          textAlign: "right"
        }
      }
    }
  })
  // 搜索条件宽度自适应
  const getColSpan = computed(() => {
    const xs = 3
    const sm = 3
    const md = 3
    const lg = 3
    const xl = 3
    const xxl = 4
    return {
      xs: 24 / xs,
      sm: 24 / sm,
      md: 24 / md,
      lg: 24 / lg,
      xl: 24 / xl,
      xxl: 24 / xxl
    }
  })
  // 选中处理
  const rowSelection = computed(() => (type: string = "radio", disabledField?: string) => {
    const { selectedRowKeys } = dataObj
    return {
      preserveSelectedRowKeys: true, // 跨页选中
      type,
      columnWidth: 80,
      columnTitle: type === "radio" ? "选择" : "",
      selectedRowKeys, // 取消选中（必须加上不然无效）
      onChange: (selectedRowKeys: (string | number)[], selectedRows: any[]) => {
        dataObj.selectedRowKeys = selectedRowKeys
        dataObj.selectedRows = selectedRows
      },
      getCheckboxProps: (record: any) => {
        // disabledField接搜不可选中字段
        if (options?.disabledField) {
          return {
            disabled: record[options.disabledField]
          }
        }
        if (disabledField) {
          return {
            disabled: record[disabledField]
          }
        }
        return {
          disabled: false
        }
      }
    }
  })
  const handleResizeColumn = (w: number, col: any) => {
    col.width = w
  }
  // 取消表格选中方法
  const clearTableSelected = () => {
    dataObj.selectedRowKeys = []
    dataObj.selectedRows = []
  }
  const refreshScrollY = () => {
    nextTick(() => {
      scrollY.value = getTableScroll(options?.extraHeight ?? 0, options?.tableKey ?? "").height
    })
  }
  onMounted(() => {
    nextTick(() => {
      const offsetBottom = getTableScroll(options?.extraHeight ?? 0, options?.tableKey ?? "").offsetBottom
      scrollY.value
        = offsetBottom <= 300 ? 300 : getTableScroll(options?.extraHeight ?? 0, options?.tableKey ?? "").height
      window.onresize = debounce(() => {
        scrollY.value = getTableScroll(options?.extraHeight ?? 0, options?.tableKey ?? "").height
      }, options?.delay ?? 50)
    })
  })
  const canHandel = (record: any) => {
    if (record?.handleBy === userId.value) {
      return true
    } else {
      return false
    }
  }
  return {
    ...toRefs(dataObj),
    pagination,
    loading,
    scrollY,
    rowSelection,
    clearTableSelected,
    handleResizeColumn,
    canHandel,
    gutter,
    getColSpan,
    labelCol,
    refreshScrollY
  }
}
