import type { RouteRecordRaw } from "vue-router"
import InnerLink from "@@/components/InnerLink/index.vue"
import ParentView from "@@/components/ParentView/index.vue"
// getRouters 获取动态路由的接口方法名
import { getRouters } from "@/common/apis/service"
import { pinia } from "@/pinia"
import { constantRoutes, dynamicRoutes } from "@/router"
import { routerConfig } from "@/router/config"
import { flatMultiLevelRoutes } from "@/router/helper"
// 匹配views里面所有的.vue文件
const modules = import.meta.glob("@/views/**/*.vue")
const Layouts = () => import("@/layouts/index.vue")
interface UserPermissionInfo {
  roles: string[]
  permissions: string[]
}
function loadView(view: any) {
  let res
  for (const path in modules) {
    const dir = path.split("views/")[1].split(".vue")[0]
    if (dir === view) {
      res = () => modules[path]()
    }
  }
  return res
}
// lastRouter 实际传入的是父级路由对象（非 boolean），这里保持 any 以兼容原有递归逻辑
function filterChildren(childrenMap: any[], lastRouter: any = false) {
  let children: any = []
  childrenMap.forEach((el: any, index: number) => {
    if (el.children && el.children.length) {
      if (el.component === "ParentView" && !lastRouter) {
        el.children.forEach((c: any) => {
          c.path = `${el.path}/${c.path}`
          if (c.children && c.children.length) {
            children = children.concat(filterChildren(c.children, c))
            return
          }
          children.push(c)
        })
        return
      }
    }
    if (lastRouter) {
      el.path = `${lastRouter.path}/${el.path}`
    }
    children = children.concat(el)
  })
  return children
}

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(asyncRouterMap: any, lastRouter: boolean = false, type = false) {
  return asyncRouterMap.filter((route: any) => {
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    if (route.component) {
      // Layout ParentView 组件特殊处理
      if (route.component === "Layout") {
        route.component = Layouts
      } else if (route.component === "ParentView") {
        route.component = ParentView
      } else if (route.component === "InnerLink") {
        route.component = InnerLink
      } else {
        route.component = loadView(route.component)
      }
    }
    if (route.children != null && route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children, route, type)
    } else {
      delete route.children
      delete route.redirect
    }
    return true
  })
}
function hasPermission(userPermissionInfo: UserPermissionInfo, route: RouteRecordRaw) {
  const routeRoles = route.meta?.roles
  const routePermissions = route.meta?.permissions
  const hasRoles = routeRoles !== undefined
  const hasPermissions = routePermissions !== undefined
  if (!hasRoles && !hasPermissions) return true
  const matchedRole = routeRoles?.some(role => userPermissionInfo.roles.includes(role)) ?? false
  const matchedPermission = routePermissions?.some(permission => userPermissionInfo.permissions.includes(permission)) ?? false
  return matchedRole || matchedPermission
}

function filterDynamicRoutes(routes: RouteRecordRaw[], userPermissionInfo: UserPermissionInfo) {
  const res: RouteRecordRaw[] = []
  routes.forEach((route) => {
    const tempRoute = { ...route }
    if (hasPermission(userPermissionInfo, tempRoute)) {
      if (tempRoute.children) {
        tempRoute.children = filterDynamicRoutes(tempRoute.children, userPermissionInfo)
      }
      res.push(tempRoute)
    }
  })
  return res
}

export const usePermissionStore = defineStore("permission", () => {
  // 可访问的路由
  const routes = ref<RouteRecordRaw[]>([])

  // 有访问权限的动态路由
  const addRoutes = ref<RouteRecordRaw[]>([])

  // 根据角色和权限生成可访问的 Routes（可访问的路由 = 常驻路由 + 有访问权限的动态路由）
  const setRoutes = (userPermissionInfo: UserPermissionInfo) => {
    const accessedRoutes = filterDynamicRoutes(dynamicRoutes, userPermissionInfo)
    set(accessedRoutes)
  }

  // 所有路由 = 所有常驻路由 + 所有动态路由
  const setAllRoutes = () => {
    set(dynamicRoutes)
  }
  const generateRoutes = () => {
    return new Promise((resolve) => {
      // 向后端请求路由数据
      getRouters().then((res: any) => {
        console.log(res, "routers")
        const rdata = JSON.parse(JSON.stringify(res.data))
        const rewriteRoutes = filterAsyncRouter(rdata, false, true)
        set(rewriteRoutes)
        resolve(rewriteRoutes)
      })
    })
  }
  // 统一设置
  const set = (accessedRoutes: RouteRecordRaw[]) => {
    routes.value = constantRoutes.concat(accessedRoutes)
    addRoutes.value = routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(accessedRoutes) : accessedRoutes
  }

  return { routes, addRoutes, setRoutes, setAllRoutes, generateRoutes }
})

/**
 * @description 在 SPA 应用中可用于在 pinia 实例被激活前使用 store
 * @description 在 SSR 应用中可用于在 setup 外使用 store
 */
export function usePermissionStoreOutside() {
  return usePermissionStore(pinia)
}
