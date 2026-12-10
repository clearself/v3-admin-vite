<script lang="ts" setup>
import type { NotifyItem } from "./type"
import { BellOutlined } from "@ant-design/icons-vue"
import { message } from "ant-design-vue"
import { messageData, notifyData, todoData } from "./data"
import List from "./List.vue"

type TabName = "通知" | "消息" | "待办"

interface DataItem {
  name: TabName
  type: "primary" | "success" | "warning" | "danger" | "info"
  list: NotifyItem[]
}

/** 角标当前值 */
const badgeValue = computed(() => data.value.reduce((sum, item) => sum + item.list.length, 0))

/** 角标最大值 */
const badgeMax = 99

/** 面板宽度 */
const popoverWidth = 350

/** 当前 Tab */
const activeName = ref<TabName>("通知")

/** 所有数据 */
const data = ref<DataItem[]>([
  // 通知数据
  {
    name: "通知",
    type: "primary",
    list: notifyData
  },
  // 消息数据
  {
    name: "消息",
    type: "danger",
    list: messageData
  },
  // 待办数据
  {
    name: "待办",
    type: "warning",
    list: todoData
  }
])

/** 不同类型对应的角标颜色 */
const badgeColorMap = {
  primary: "#409eff",
  success: "#67c23a",
  warning: "#e6a23c",
  danger: "#f56c6c",
  info: "#909399"
}

/** 获取角标颜色 */
function getBadgeColor(type: DataItem["type"]) {
  return badgeColorMap[type]
}

function handleHistory() {
  message.success(`跳转到${activeName.value}历史页面`)
}
</script>

<template>
  <div class="notify">
    <a-popover
      placement="bottom"
      trigger="click"
      :overlay-style="{ width: `${popoverWidth}px` }"
    >
      <a-badge :count="badgeValue" :overflow-count="badgeMax" :show-zero="false">
        <a-tooltip title="消息通知" placement="bottom">
          <BellOutlined class="notify-bell" />
        </a-tooltip>
      </a-badge>
      <template #content>
        <div class="notify-panel">
          <a-tabs v-model:active-key="activeName" class="demo-tabs">
            <a-tab-pane v-for="item in data" :key="item.name">
              <template #tab>
                {{ item.name }}
                <a-badge :count="item.list.length" :overflow-count="badgeMax" :color="getBadgeColor(item.type)" />
              </template>
              <div class="notify-list">
                <List :data="item.list" />
              </div>
            </a-tab-pane>
          </a-tabs>
          <div class="notify-history">
            <a-button type="link" @click="handleHistory">
              查看{{ activeName }}历史
            </a-button>
          </div>
        </div>
      </template>
    </a-popover>
  </div>
</template>

<style lang="scss" scoped>
.notify-bell {
  font-size: 20px;
}

.notify-panel {
  .notify-list {
    max-height: 400px;
    overflow-y: auto;
  }
  :deep(.ant-tabs-nav-list) {
    display: flex;
    width: 100%;
  }
  :deep(.ant-tabs-tab) {
    flex: 1;
    justify-content: center;
  }
}

.notify-history {
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color);
}
</style>
