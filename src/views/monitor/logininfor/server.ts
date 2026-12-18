import { request } from "@@/utils/service"
// 列表接口
export function init(query: Pagination & { postCode?: string, postName?: string, status?: number }) {
  return request<ApiResponseData>({
    method: "GET",
    url: `/monitor/logininfor/list`,
    params: query
  })
}

// 删除
export function deleteItem(ids: string) {
  return request<ApiResponseData>({
    method: "DELETE",
    url: `/monitor/logininfor/${ids}`
  })
}

// 清空
export function emptyAll() {
  return request<ApiResponseData>({
    method: "DELETE",
    url: `/monitor/logininfor/clean`
  })
}
