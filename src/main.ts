/* eslint-disable perfectionist/sort-imports */

// core
import { pinia } from "@/pinia"
import { router } from "@/router"
import { installPlugins } from "@/plugins"
import App from "@/App.vue"
import globalComponent from "@/common/components/index"
// css
import "normalize.css"
import "nprogress/nprogress.css"
import "ant-design-vue/dist/reset.css"
import "vxe-table/lib/style.css"
import "@@/assets/styles/index.scss"
// import "virtual:uno.css"

import "@@/assets/iconfont/iconfont.css"
import "@@/assets/styles/global.scss"
// 创建应用实例
const app = createApp(App)

// 安装插件（全局组件、自定义指令等）
installPlugins(app)

// 安装 pinia 和 router
app.use(pinia).use(router).use(globalComponent)

// router 准备就绪后挂载应用
router.isReady().then(() => {
  app.mount("#app")
})
