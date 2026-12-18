<script lang="ts" setup>
import type { Component, VNode } from "vue"
import type { RouteRecordRaw } from "vue-router"
import type { SvgName } from "~virtual/svg-component"
import IconSvg from "@@/components/IconSvg/index.vue"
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
  if (meta?.icon) return h(SvgIcon, { name: String(meta.icon) as SvgName, class: "menu-icon" })
  return undefined
}

const menuTransform = ref<any>(
  {
    "fly.menu.home": "首页",
    "fly.menu.vue-super-ui": "Vue Super UI官网",
    "fly.menu.example": "功能示例展示",
    "fly.menu.example.enumer": "前端实现导入导出",
    "fly.menu.example.table": "表格数据展示",
    "fly.menu.example.components": "组件展示",
    "fly.menu.example.workFlow": "工作流BPMN",
    "fly.menu.example.report": "Super UI访问统计",
    "fly.menu.example.gantt": "甘特图",
    "fly.menu.example.deepseek": "AI助手",
    "fly.menu.example.three": "3D模型",
    "fly.menu.example.markmap": "Markdown转思维导图",
    "fly.menu.example.print": "打印",
    "fly.menu.three": "3D场景",
    "fly.menu.three.init": "初始化",
    "fly.menu.main.category": "主类目",
    "fly.menu.system": "系统管理",
    "fly.menu.system.user": "用户管理",
    "fly.menu.system.role": "角色管理",
    "fly.menu.system.menu": "菜单管理",
    "fly.menu.system.dept": "部门管理",
    "fly.menu.system.post": "岗位管理",
    "fly.menu.system.dict": "字典管理",
    "fly.menu.system.config": "参数管理",
    "fly.menu.system.notice": "通知公告",
    "fly.menu.system.logs": "日志管理",
    "fly.menu.system.logs.login": "登录日志",
    "fly.menu.example.knowledge": "知识库",
    "fly.menu.example.cesiumMap": "天地图"
  }
)
</script>

<template>
  <template v-if="!alwaysShowRootMenu && theOnlyOneChild && !theOnlyOneChild.children">
    <a-menu-item
      v-if="theOnlyOneChild.meta"
      :key="resolvePath(theOnlyOneChild.path)"
      :icon="renderIcon(theOnlyOneChild.meta)"
    >
      <span v-if="theOnlyOneChild.meta.title" class="title">{{ menuTransform[theOnlyOneChild.meta.title] }}</span>
    </a-menu-item>
  </template>
  <a-sub-menu v-else :key="resolvePath(item.path)" :icon="renderIcon(item.meta)">
    <template #title>
      <span v-if="item.meta?.title" class="title">{{ menuTransform[item.meta.title] }}</span>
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
  font-size: 14px !important;
}

.title {
  @extend %ellipsis;
}
</style>
