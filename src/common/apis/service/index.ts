import { request } from "@/common/utils/service"

export function quit() {
  return request<ApiResponseData>({
    method: "POST",
    url: `/basic/auth/logout`
  })
}

export function requestToken(params: any) {
  return request<ApiResponseData>({
    method: "POST",
    url: `/basic/oss/token`,
    data: params
  })
}
export function callbackRequest(params: any) {
  return request<ApiResponseData>({
    method: "POST",
    url: `/serviceProvider/warehouseInOrder/attachment`,
    data: params
  })
}
export function downloadTemplate(url: string) {
  return request<ApiResponseData>({
    method: "GET",
    url
  })
}
export function getFilepathByOssKey(ossKey: string) {
  return request<ApiResponseData>({
    method: "GET",
    url: "/basic/oss/url",
    params: {
      ossFullPath: ossKey
    }
  })
}

export function messasgeList(lastMaxId: string) {
  return request<ApiResponseData>({
    method: "GET",
    url: "/wms/sys/message/list",
    params: {
      lastMaxId
    }
  })
}

// 下载二进制流模板
export function downStreamTemplate(url: string) {
  request<ApiResponseData>({
    method: "GET",
    url,
    headers: {
      isDownLoadImg: true
    },
    responseType: "blob"
  }).then((res: any) => {
    console.log(res, "response")
    const contentDisposition = res.headers["content-disposition"]
    console.log(contentDisposition, "contentDisposition")
    let filename = decodeURI(contentDisposition.split("filename=")[1])
    filename = filename.replaceAll("\"", "")
    console.log(filename, "filename")
    // // 提取文件名
    const { data, headers } = res
    const blobObj = new Blob([data], { type: headers["content-type"] })
    const dom = document.createElement("a")
    const downUrl = window.URL.createObjectURL(blobObj)
    dom.href = downUrl
    dom.download = filename
    dom.style.display = "none"
    document.body.appendChild(dom)
    dom.click()
    dom.parentNode?.removeChild(dom)
    window.URL.revokeObjectURL(downUrl)
  })
}

// 枚举字典查询
export function enumerByCode(query: string[]) {
  return request<ApiResponseData>({
    method: "GET",
    url: `/wms/sys/dict_data/queryCodes`,
    params: {
      dictCodes: query.join(",")
    }
  })
}
// 获取路由
export function getRouters() {
  return request({
    url: "/getRouters",
    method: "get"
  })
}
