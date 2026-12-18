<script lang="ts" setup>
import { useGreyAndColorWeakness } from "@@/composables/useGreyAndColorWeakness"
import { usePany } from "@@/composables/usePany"
import { useTheme } from "@@/composables/useTheme"
import { theme as antdTheme } from "ant-design-vue"
import zhCn from "ant-design-vue/es/locale/zh_CN" // Ant Design Vue 中文包

const { initTheme, activeThemeName } = useTheme()

const { initGreyAndColorWeakness } = useGreyAndColorWeakness()

const { initStarNotification, initStoreNotification, initMobileNotification } = usePany()

/**
 * dark-blue 主题下需要覆写的 Ant Design Vue 设计令牌
 * 取值与 design-tokens.css 中的 html.dark-blue 变量保持一致：
 * darkAlgorithm 默认基于纯黑派生中性色，只会得到 #141414 系深灰，
 * 不会读取项目自身的 --el-* 变量，所以必须在这里显式对齐
 */
const DARK_BLUE_TOKEN = {
  // Seed Token：让暗色算法基于深蓝派生整套中性色（边框、浮层、填充等）
  colorBgBase: "#001b44",
  // Alias Token：精确对齐容器背景，影响 Input / Card / Table 等组件
  colorBgLayout: "#001535",
  colorBgContainer: "#001b44",
  colorBgElevated: "#002359",
  colorBorder: "#003380",
  colorBorderSecondary: "#003380"
}

/** Ant Design Vue 主题配置，跟随项目主题模式切换 */
const themeConfig = computed(() => {
  const name = activeThemeName.value
  const isDarkBlue = name === "dark-blue"
  return {
    algorithm: name === "normal" ? antdTheme.defaultAlgorithm : antdTheme.darkAlgorithm,
    token: {
      colorPrimary: isDarkBlue ? "#00bb99" : "#409eff",
      // 仅深蓝主题覆写背景令牌，normal / dark 保持暗色算法默认派生结果
      ...(isDarkBlue ? DARK_BLUE_TOKEN : {})
    }
  }
})

// 初始化主题
initTheme()

// 初始化灰色模式和色弱模式
initGreyAndColorWeakness()

// #region 初始化通知
// initStarNotification()

// initStoreNotification()

// initMobileNotification()
// #endregion
</script>

<template>
  <a-config-provider :locale="zhCn" :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>
