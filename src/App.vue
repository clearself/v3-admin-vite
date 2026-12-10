<script lang="ts" setup>
import { useGreyAndColorWeakness } from "@@/composables/useGreyAndColorWeakness"
import { usePany } from "@@/composables/usePany"
import { useTheme } from "@@/composables/useTheme"
import { theme as antdTheme } from "ant-design-vue"
import zhCn from "ant-design-vue/es/locale/zh_CN" // Ant Design Vue 中文包

const { initTheme, activeThemeName } = useTheme()

const { initGreyAndColorWeakness } = useGreyAndColorWeakness()

const { initStarNotification, initStoreNotification, initMobileNotification } = usePany()

/** Ant Design Vue 主题配置，跟随项目主题模式切换 */
const themeConfig = computed(() => {
  const isDark = activeThemeName.value !== "normal"
  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: activeThemeName.value === "dark-blue" ? "#00bb99" : "#409eff"
    }
  }
})

// 初始化主题
initTheme()

// 初始化灰色模式和色弱模式
initGreyAndColorWeakness()

// #region 初始化通知
initStarNotification()

initStoreNotification()

initMobileNotification()
// #endregion
</script>

<template>
  <a-config-provider :locale="zhCn" :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>
