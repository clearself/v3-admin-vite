import type { App } from "vue"
import * as AntDesignIconsVue from "@ant-design/icons-vue"

/**
 * @name 安装 Ant Design Vue 图标
 * @description 全局注册所有图标，用于路由 meta.antIcon 通过组件名动态渲染图标
 */
export function installAntDesignIcons(app: App) {
  for (const [key, component] of Object.entries(AntDesignIconsVue)) {
    app.component(key, component)
  }
}
