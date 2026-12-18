<script setup lang="ts">
import userFilterOption from "@@/composables/userFilterOption"
import useTable from "@@/composables/useTable"
import { timeFormat } from "@@/utils/tools"
import { DeleteOutlined } from "@ant-design/icons-vue"

import { message } from "ant-design-vue"
import { getCurrentInstance, onMounted, reactive, ref } from "vue"
import { useList } from "./hooks/useIndexHooks"
import { deleteItem, emptyAll, init } from "./server"

// const { proxy } = getCurrentInstance() as any
// const { sys_common_status } = proxy.useDict("sys_common_status")
const { filterOption } = userFilterOption()
const { pagination, loading, scrollY, selectedRowKeys, rowSelection, gutter, getColSpan, labelCol } = useTable()

const { columns } = useList()

const tableData = ref<any[]>([])
const columnsList = ref<any[]>([])
const searchParams = reactive({
  ipaddr: "",
  userName: "",
  status: undefined
})
function resetForm() {
  searchParams.ipaddr = ""
  searchParams.userName = ""
  searchParams.status = undefined
}
// 初始化
onMounted(() => {
  initData()
})
function toDelete() {
  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve) => {
    const ids = selectedRowKeys.value.join(",")
    const res: ApiResponseData = await deleteItem(ids)
    if (res?.code === 200) {
      selectedRowKeys.value = []
      message.success("操作成功！")
      initData()
    }
    resolve(true)
  })
}
function toEmpty() {
  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve) => {
    const res: ApiResponseData = await emptyAll()
    if (res?.code === 200) {
      selectedRowKeys.value = []
      message.success("操作成功！")
      initData()
    }
    resolve(true)
  })
}
async function initData() {
  loading.value = true
  const params: Pagination & {
    ipaddr?: string
    userName?: string
    status?: number
  } = {
    ipaddr: searchParams.ipaddr,
    userName: searchParams.userName,
    status: searchParams.status,
    pageNum: pagination.current,
    pageSize: pagination.pageSize
  }
  const res: ApiResponseData = await init(params)
  console.log(res, "res")
  if (res?.code === 200) {
    loading.value = false
    const { total = 0, list = [] } = res.data
    pagination.total = total
    tableData.value = list
  } else {
    loading.value = false
  }
}

// 搜索
function search() {
  pagination.current = 1
  initData()
}

// 重置
function reset() {
  pagination.current = 1
  resetForm()
  initData()
}
// 改变页数
function handleTableChange(page: any) {
  pagination.current = page.current
  pagination.pageSize = page.pageSize
  initData()
}
</script>

<template>
  <div class="search-wrapper">
    <a-card size="small">
      <a-form :model="searchParams" class="search-form" layout="horizontal" label-wrap :label-col="labelCol()">
        <a-row :gutter="gutter" class="search-form-row">
          <a-col v-bind="getColSpan">
            <a-form-item label="登录地址">
              <a-input
                allow-clear
                v-model:value.trim="searchParams.ipaddr"
                placeholder="请输入"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col v-bind="getColSpan">
            <a-form-item label="用户名称">
              <a-input
                allow-clear
                v-model:value.trim="searchParams.userName"
                placeholder="请输入"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col v-bind="getColSpan">
            <a-form-item>
              <div>
                <a-button :loading="loading" type="primary" @click="search">
                  查询
                </a-button>
                <a-button :loading="loading" class="ml-1" @click="reset">
                  重置
                </a-button>
              </div>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </div>
  <a-card size="small" class="table-list">
    <div class="ub ub-ac top-opt w100">
      <div>
        <a-popconfirm
          title="提示"
          ok-text="确定"
          cancel-text="取消"
          @confirm="toEmpty"
        >
          <a-button size="small" type="primary" danger>
            <template #icon>
              <DeleteOutlined />
            </template>
            清空
          </a-button>
        </a-popconfirm>

        <a-button class="ml-1" :disabled="selectedRowKeys.length === 0" size="small" danger @click="toDelete">
          <template #icon>
            <DeleteOutlined />
          </template>
          删除
        </a-button>
      </div>
    </div>
    <div class="mt-1" id="logininforTable">
      <a-table
        bordered
        size="small"
        :columns="columns"
        :row-key="(record: any) => record.infoId"
        :data-source="tableData"
        :pagination="pagination"
        :row-selection="{ ...rowSelection('checkbox'), type: 'checkbox' as const }"
        :loading="loading"
        :scroll="{ y: scrollY }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.dataIndex === 'index'">
            <a>
              {{ (pagination.current - 1) * pagination.pageSize + index + 1 }}
            </a>
          </template>
          <template v-if="column.dataIndex === 'loginTime'">
            <span>{{ timeFormat(record.loginTime) }}</span>
          </template>
        </template>
      </a-table>
    </div>
  </a-card>
</template>

<style lang="scss" scoped></style>
