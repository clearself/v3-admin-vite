<script lang="ts" setup>
import { useLayoutMode } from "@@/composables/useLayoutMode"
import { LayoutModeEnum } from "@@/constants/app-key"

const { isLeft, isTop, isLeftTop, setLayoutMode } = useLayoutMode()
</script>

<template>
  <div class="select-layout-mode">
    <a-tooltip title="左侧模式">
      <a-layout class="layout-mode left" :class="{ active: isLeft }" @click="setLayoutMode(LayoutModeEnum.Left)">
        <a-layout-sider />
        <a-layout>
          <a-layout-header />
          <a-layout-content />
        </a-layout>
      </a-layout>
    </a-tooltip>
    <a-tooltip title="顶部模式">
      <a-layout class="layout-mode top" :class="{ active: isTop }" @click="setLayoutMode(LayoutModeEnum.Top)">
        <a-layout-header />
        <a-layout-content />
      </a-layout>
    </a-tooltip>
    <a-tooltip title="混合模式">
      <a-layout
        class="layout-mode left-top"
        :class="{ active: isLeftTop }"
        @click="setLayoutMode(LayoutModeEnum.LeftTop)"
      >
        <a-layout-header />
        <a-layout>
          <a-layout-sider />
          <a-layout-content />
        </a-layout>
      </a-layout>
    </a-tooltip>
  </div>
</template>

<style lang="scss" scoped>
.select-layout-mode {
  display: flex;
  justify-content: space-between;
}

.layout-mode {
  width: 60px;
  height: 48px;
  flex-grow: 0;
  flex-shrink: 0;
  overflow: hidden;
  cursor: pointer;
  border-radius: 6px;
  border: 2px solid transparent;
  background-color: transparent;
  &:hover {
    border-color: var(--el-color-primary);
  }
  > .ant-layout {
    flex: 1;
    min-width: 0;
    background-color: transparent;
  }
  .ant-layout-header {
    height: 12px !important;
    line-height: 12px !important;
    padding: 0 !important;
  }
  .ant-layout-sider {
    width: 16px !important;
    min-width: 16px !important;
    max-width: 16px !important;
    flex: none !important;
  }
  .ant-layout-content {
    min-height: 0;
  }
}

.active {
  border-color: var(--el-color-primary);
}

.left {
  .ant-layout-header {
    background-color: var(--el-fill-color-darker);
  }
  .ant-layout-sider {
    background-color: var(--el-color-primary);
  }
  .ant-layout-content {
    background-color: var(--el-fill-color-lighter);
  }
}

.top {
  .ant-layout-header {
    background-color: var(--el-color-primary);
  }
  .ant-layout-content {
    background-color: var(--el-fill-color-lighter);
  }
}

.left-top {
  .ant-layout-header {
    background-color: var(--el-fill-color-darker);
  }
  .ant-layout-sider {
    background-color: var(--el-color-primary);
  }
  .ant-layout-content {
    background-color: var(--el-fill-color-lighter);
  }
}
</style>
