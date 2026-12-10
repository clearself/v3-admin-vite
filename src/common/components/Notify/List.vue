<script lang="ts" setup>
import type { NotifyItem } from "./type"

interface Props {
  data: NotifyItem[]
}

const props = defineProps<Props>()

/** 不同状态对应的标签颜色 */
const tagColorMap: Record<NonNullable<NotifyItem["status"]>, string | undefined> = {
  primary: "blue",
  success: "green",
  warning: "orange",
  danger: "red",
  info: undefined
}

/** 获取标签颜色 */
function getTagColor(status?: NotifyItem["status"]) {
  return status ? tagColorMap[status] : undefined
}
</script>

<template>
  <a-empty v-if="props.data.length === 0" />
  <template v-else>
    <a-card v-for="(item, index) in props.data" :key="index" :bordered="false" class="card-container">
      <div class="card-header">
        <div>
          <span>
            <span class="card-title">{{ item.title }}</span>
            <a-tag v-if="item.extra" :color="getTagColor(item.status)">{{ item.extra }}</a-tag>
          </span>
          <div class="card-time">
            {{ item.datetime }}
          </div>
        </div>
        <div v-if="item.avatar" class="card-avatar">
          <img :src="item.avatar" width="34">
        </div>
      </div>
      <div class="card-body">
        {{ item.description ?? "No Data" }}
      </div>
    </a-card>
  </template>
</template>

<style lang="scss" scoped>
.card-container {
  margin-bottom: 10px;
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .card-title {
      font-weight: bold;
      margin-right: 10px;
    }
    .card-time {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
    .card-avatar {
      display: flex;
      align-items: center;
    }
  }
  .card-body {
    font-size: 12px;
  }
}
</style>
