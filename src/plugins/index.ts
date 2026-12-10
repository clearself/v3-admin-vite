import type { App } from "vue"
import { installAntDesignIcons } from "./ant-design-icons"
import { installPermissionDirective } from "./permission-directive"
import { installSvgIcon } from "./svg-icon"
import { installVxeTable } from "./vxe-table"

export function installPlugins(app: App) {
  installAntDesignIcons(app)
  installPermissionDirective(app)
  installSvgIcon(app)
  installVxeTable(app)
}
