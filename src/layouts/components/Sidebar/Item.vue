<script lang="ts" setup>
import type { Component, VNode } from "vue"
import type { RouteRecordRaw } from "vue-router"
import { isExternal } from "@@/utils/validate"
import path from "path-browserify"
import { h, resolveDynamicComponent } from "vue"
import SvgIcon from "~virtual/svg-component"

interface Props {
  item: RouteRecordRaw
  basePath?: string
}

const { item, basePath = "" } = defineProps<Props>()

/** 是否始终显示根菜单 */
const alwaysShowRootMenu = computed(() => item.meta?.alwaysShow)

/** 显示的子菜单 */
const showingChildren = computed(() => item.children?.filter(child => !child.meta?.hidden) ?? [])

/** 显示的子菜单数量 */
const showingChildNumber = computed(() => showingChildren.value.length)

/** 唯一的子菜单项 */
const theOnlyOneChild = computed(() => {
  const number = showingChildNumber.value
  switch (true) {
    case number > 1:
      return null
    case number === 1:
      return showingChildren.value[0]
    default:
      return { ...item, path: "" }
  }
})

/** 解析路径 */
function resolvePath(routePath: string) {
  switch (true) {
    case isExternal(routePath):
      return routePath
    case isExternal(basePath):
      return basePath
    default:
      return path.resolve(basePath, routePath)
  }
}

/** 渲染菜单图标（优先 svgIcon，其次 antIcon），交给 a-menu 的 icon 机制保证对齐与折叠居中 */
function renderIcon(meta: RouteRecordRaw["meta"]): VNode | undefined {
  if (meta?.svgIcon) return h(SvgIcon, { name: meta.svgIcon, class: "menu-icon" })
  if (meta?.antIcon) return h(resolveDynamicComponent(meta.antIcon) as Component, { class: "menu-icon" })
  return undefined
}
</script>

<template>
  <template v-if="!alwaysShowRootMenu && theOnlyOneChild && !theOnlyOneChild.children">
    <a-menu-item
      v-if="theOnlyOneChild.meta"
      :key="resolvePath(theOnlyOneChild.path)"
      :icon="renderIcon(theOnlyOneChild.meta)"
    >
      <span v-if="theOnlyOneChild.meta.title" class="title">{{ theOnlyOneChild.meta.title }}</span>
    </a-menu-item>
  </template>
  <a-sub-menu v-else :key="resolvePath(item.path)" :icon="renderIcon(item.meta)">
    <template #title>
      <span v-if="item.meta?.title" class="title">{{ item.meta.title }}</span>
    </template>
    <template v-if="item.children">
      <Item
        v-for="child in showingChildren"
        :key="child.path"
        :item="child"
        :base-path="resolvePath(child.path)"
      />
    </template>
  </a-sub-menu>
</template>

<style lang="scss" scoped>
@import "@@/assets/styles/mixins.scss";

.menu-icon {
  font-size: 18px;
}

.title {
  @extend %ellipsis;
}
</style>
