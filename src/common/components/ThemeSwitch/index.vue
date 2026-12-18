<script lang="ts" setup>
import type { ThemeName } from "@@/composables/useTheme"
import type { MenuInfo } from "ant-design-vue/es/menu/src/interface"
import { useTheme } from "@@/composables/useTheme"
import { BulbOutlined } from "@ant-design/icons-vue"

const { themeList, activeThemeName, setTheme } = useTheme()

/** 主题菜单点击 */
function handleThemeMenuClick({ key, domEvent }: MenuInfo) {
  if (activeThemeName.value === key) return
  setTheme(domEvent as MouseEvent, key as ThemeName)
}
</script>

<template>
  <div>
    <a-dropdown trigger="click">
      <a-tooltip title="主题模式" placement="bottom">
        <BulbOutlined class="theme-icon" />
      </a-tooltip>
      <template #overlay>
        <a-menu :selected-keys="[activeThemeName]" @click="handleThemeMenuClick">
          <a-menu-item
            v-for="theme in themeList"
            :key="theme.name"
            :disabled="activeThemeName === theme.name"
          >
            <span>{{ theme.title }}</span>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>

<style lang="scss" scoped>
.theme-icon {
  font-size: 20px;
}
</style>
