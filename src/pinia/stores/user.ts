import { setToken as _setToken, getToken, removeToken } from "@@/utils/local-storage"
// import defAva from "@/common/assets/images/profile.jpg"
import { pinia } from "@/pinia"
import { resetRouter, router } from "@/router"
import { getInfoApi, loginApi, logoutApi } from "@/views/login/server"
import { useSettingsStore } from "./settings"
import { useTagsViewStore } from "./tags-view"

export const useUserStore = defineStore("user", () => {
  const token = ref<string>(getToken() || "")
  const avatar = ref<any>(null)
  const roles = ref<string[]>([])

  const permissions = ref<string[]>([])

  const userId = ref<string>("")
  const username = ref<string>("")

  const isGotUserInfo = ref<boolean>(false)

  const tagsViewStore = useTagsViewStore()

  const settingsStore = useSettingsStore()
  // 设置 Token
  const setToken = (value: string) => {
    _setToken(value)
    token.value = value
  }

  const login = (userInfo: any) => {
    const username = userInfo.username.trim()
    const password = userInfo.password
    const code = userInfo.code
    const uuid = userInfo.uuid
    return new Promise((resolve, reject) => {
      loginApi(username, password, code, uuid)
        .then((res: any) => {
          setToken(res.data.token)
          resolve(res)
        })
        .catch((error) => {
          reject(error)
        })
    })
  }
  // 获取用户详情
  const getInfo = async () => {
    const res: any = await getInfoApi()
    console.log(res, "3333333333333333")
    const user: any = res.user

    // const avatar = user.avatar === "" || user.avatar == null ? defAva : import.meta.env.VITE_API_URL + user.avatar

    // if (res.roles && res.roles.length > 0) {
    //   // 验证返回的roles是否是一个非空数组
    //   this.roles = res.roles
    //   this.permissions = res.permissions
    // } else {
    //   this.roles = ["ROLE_DEFAULT"]
    // }
    // this.name = user.userName
    // this.userId = `${user.userId}`
    // this.avatar = avatar
    // this.deptName = user.deptName

    username.value = user.username
    userId.value = user?.userId
    // avatar.value = avatar
    if (res.roles && res.roles.length > 0) {
      // 验证返回的roles是否是一个非空数组
      roles.value = res.roles ?? []
      permissions.value = res.permissions ?? []
    } else {
      roles.value = ["ROLE_DEFAULT"]
    }
    // 防止路由守卫逻辑进入无限循环
    isGotUserInfo.value = true
  }

  // 模拟用户变化
  const changeUser = (value: string) => {
    const newToken = `token-${value}`
    token.value = newToken
    _setToken(newToken)
    // 用刷新页面代替重新登录
    location.reload()
  }

  // 登出
  const logout = () => {
    return new Promise<void>((resolve, reject) => {
      logoutApi()
        .then(() => {
          resetToken()
          resetRouter()
          resetTagsView()
          // 重定向到登录页
          router.replace("/login")
          resolve()
        })
        .catch((error: any) => {
          reject(error)
        })
    })
  }

  // 重置 Token
  const resetToken = () => {
    removeToken()
    token.value = ""
    roles.value = []
    permissions.value = []
    isGotUserInfo.value = false
  }

  // 重置 Visited Views 和 Cached Views
  const resetTagsView = () => {
    if (!settingsStore.cacheTagsView) {
      tagsViewStore.delAllVisitedViews()
      tagsViewStore.delAllCachedViews()
    }
  }

  return { token, avatar, roles, permissions, username, userId, isGotUserInfo, setToken, login, getInfo, changeUser, logout, resetToken }
})

/**
 * @description 在 SPA 应用中可用于在 pinia 实例被激活前使用 store
 * @description 在 SSR 应用中可用于在 setup 外使用 store
 */
export function useUserStoreOutside() {
  return useUserStore(pinia)
}
