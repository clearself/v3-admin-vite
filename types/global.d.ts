declare module "ali-oss"
declare module "sortablejs"
declare module "vue-i18n"
declare module "nprogress"
declare module "crypto-js"
declare module "js-cookie"
declare module "jsencrypt/bin/jsencrypt.min"
/** 所有 api 接口的响应数据都应该准守该格式 */
interface ApiResponseData<T = any> {
  code: string | number
  data?: T
  total?: number
  msg: string
}

interface Pagination {
  pageNum?: number
  pageSize?: number
  orderBy?: string
  isAsc?: string
}
interface orderSearch {
  orderBy?: string
  isAsc?: string
}

interface colPro {
  title?: string
  lang: string
  dataIndex: string
  fixed?: string
  width?: number
  ellipsis?: boolean
  checked?: boolean
}

interface DicProp {
  id?: string
  label: string
  value: string | number
}
