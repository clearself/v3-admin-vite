<script lang="ts" setup>
import { useDevice } from "@@/composables/useDevice"
import { useLayoutMode } from "@@/composables/useLayoutMode"
import { getCssVar } from "@@/utils/css"
import { isExternal } from "@@/utils/validate"
import { useAppStore } from "@/pinia/stores/app"
import { usePermissionStore } from "@/pinia/stores/permission"
import { useSettingsStore } from "@/pinia/stores/settings"
import { Logo } from "../index"
import Item from "./Item.vue"

const v3SidebarMenuBgColor = getCssVar("--v3-sidebar-menu-bg-color")

const v3SidebarMenuTextColor = getCssVar("--v3-sidebar-menu-text-color")

const v3SidebarMenuActiveTextColor = getCssVar("--v3-sidebar-menu-active-text-color")

const { isMobile } = useDevice()

const { isLeft, isTop } = useLayoutMode()

const route = useRoute()

const router = useRouter()

const appStore = useAppStore()

const permissionStore = usePermissionStore()

const settingsStore = useSettingsStore()

const activeMenu = computed(() => route.meta.activeMenu || route.path)

const noHiddenRoutes = computed(() => permissionStore.routes.filter(item => !item.meta?.hidden))

const isCollapse = computed(() => !appStore.sidebar.opened)

const isLogo = computed(() => isLeft.value && settingsStore.showLogo)

const menuMode = computed(() => (isTop.value && !isMobile.value ? "horizontal" : "inline"))

const inlineCollapsed = computed(() => isCollapse.value && !isTop.value)

const menuTheme = computed(() => (isLeft.value ? "dark" : "light"))

const backgroundColor = computed(() => (isLeft.value ? v3SidebarMenuBgColor : undefined))

const textColor = computed(() => (isLeft.value ? v3SidebarMenuTextColor : undefined))

const activeTextColor = computed(() => (isLeft.value ? v3SidebarMenuActiveTextColor : undefined))

const sidebarMenuItemHeight = computed(() => !isTop.value ? "var(--v3-sidebar-menu-item-height)" : "var(--v3-navigationbar-height)")

const sidebarMenuHoverBgColor = computed(() => !isTop.value ? "var(--v3-sidebar-menu-hover-bg-color)" : "transparent")

const tipLineWidth = computed(() => !isTop.value ? "2px" : "0px")

/** 点击菜单项后进行导航 */
function handleMenuClick({ key }: { key: string | number }) {
  const path = String(key)
  if (isExternal(path)) {
    window.open(path, "_blank", "noopener,noreferrer")
    return
  }
  if (route.path !== path) {
    router.push(path)
  }
}
</script>

<template>
  <div :class="{ 'has-logo': isLogo }">
    <Logo v-if="isLogo" :collapse="isCollapse" />
    <div class="sidebar-scrollbar">
      <a-menu
        class="sidebar-menu"
        :selected-keys="[activeMenu]"
        :mode="menuMode"
        :inline-collapsed="inlineCollapsed"
        :theme="menuTheme"
        :style="{ backgroundColor, color: textColor }"
        @click="handleMenuClick"
      >
        <Item
          v-for="noHiddenRoute in noHiddenRoutes"
          :key="noHiddenRoute.path"
          :item="noHiddenRoute"
          :base-path="noHiddenRoute.path"
        />
      </a-menu>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.has-logo {
  .sidebar-scrollbar {
    height: calc(100% - var(--v3-header-height));
  }
}

.sidebar-scrollbar {
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

.sidebar-menu {
  user-select: none;
  border: none;
  width: 100%;
  :deep(.ant-menu-item),
  :deep(.ant-menu-submenu-title) {
    height: v-bind(sidebarMenuItemHeight);
    line-height: v-bind(sidebarMenuItemHeight);
  }
  :deep(.ant-menu-item:hover),
  :deep(.ant-menu-submenu-title:hover) {
    background-color: v-bind(sidebarMenuHoverBgColor);
  }
}

// 仅垂直模式：去掉 Ant Design Vue 默认的两侧留白与圆角，让高亮背景撑满整行
// 水平模式保持默认宽度，避免单个菜单项撑满整行导致选中边框过长
.sidebar-menu.ant-menu-inline {
  :deep(.ant-menu-item),
  :deep(.ant-menu-submenu-title) {
    position: relative;
    width: 100%;
    margin-inline: 0;
    margin-block: 0;
    border-radius: 0;
  }
}

// 左侧模式（深色菜单）的选中态：整行高亮 + 左侧主题色描边
.sidebar-menu.ant-menu-dark {
  background-color: transparent;
  // 覆盖 AntDV dark 主题按下态的默认主色实心背景（colorItemBgSelected = colorPrimary），
  // 否则点击菜单时 :active 会闪一下亮蓝色块再渐隐，表现为"高亮一下"。
  // 仅作用于 .ant-menu-dark（左侧模式），顶部/混合模式的 light 菜单不受影响。
  :deep(.ant-menu-item:not(.ant-menu-item-selected):active),
  :deep(.ant-menu-submenu-title:active) {
    background-color: v-bind(sidebarMenuHoverBgColor) !important;
  }
  :deep(.ant-menu-item-selected) {
    background-color: v-bind(sidebarMenuHoverBgColor) !important;
    color: v-bind(activeTextColor) !important;
    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      width: v-bind(tipLineWidth);
      height: 100%;
      background-color: var(--v3-sidebar-menu-tip-line-bg-color);
    }
  }
  :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) {
    color: v-bind(activeTextColor);
  }
}

// 折叠状态：Ant Design Vue 折叠时 mergedMode 会变为 vertical，inline 作用域的覆盖会失效，这里需要自给自足
// 菜单宽度跟随容器（58px），用 flex 让图标水平居中
.sidebar-menu.ant-menu-inline-collapsed {
  width: 100% !important;
  :deep(.ant-menu-item),
  :deep(.ant-menu-submenu-title) {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 0 !important;
    height: v-bind(sidebarMenuItemHeight);
    line-height: v-bind(sidebarMenuItemHeight);
  }
  // 折叠时隐藏标题文字，避免占位影响图标居中
  :deep(.ant-menu-title-content) {
    display: none !important;
  }
  :deep(.ant-menu-item-icon) {
    margin-inline-end: 0 !important;
  }
  // 折叠时子菜单箭头不参与布局（AntDV 默认仅 opacity 0，仍占位）
  :deep(.ant-menu-submenu-arrow),
  :deep(.ant-menu-submenu-expand-icon) {
    display: none !important;
  }
  :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) {
    background-color: v-bind(sidebarMenuHoverBgColor);
    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      width: v-bind(tipLineWidth);
      height: 100%;
      background-color: var(--v3-sidebar-menu-tip-line-bg-color);
    }
  }
}
</style>
