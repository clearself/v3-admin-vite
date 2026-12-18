import { request } from "@/common/utils/service"
// 登录方法
export function loginApi(username: string, password: string, code: string, uuid: string) {
  const data = {
    username,
    password,
    code,
    uuid
  }
  return request<ApiResponseData>({
    url: "/login",
    headers: {
      isToken: false
    },
    method: "post",
    data
  })
}

// 注册方法
export function register(data: any) {
  return request<ApiResponseData>({
    url: "/register",
    headers: {
      isToken: false
    },
    method: "post",
    data
  })
}

// 获取用户详细信息
export function getInfoApi() {
  return request<ApiResponseData>({
    url: "/getInfo",
    method: "get"
  })
}

// 退出方法
export function logoutApi() {
  return request<ApiResponseData>({
    url: "/logout",
    method: "post"
  })
}
export function getCaptcha() {
  return request<ApiResponseData>({
    method: "GET",
    url: `/captchaImage`
  })
}
