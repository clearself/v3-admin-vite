import type { App, Component } from "vue"
import SCol from "@/common/components/Col/index.vue"
// 字段设置
import FieldsSetting from "@/common/components/FieldsSetting/index.vue"
// 栅格布局组件
import SRow from "@/common/components/Row/index.vue"
// 搜索区域组件
import SearchForm from "@/common/components/SearchForm/index.vue"

// 多行文本溢出省略号组件
import TextEllipsis from "@/common/components/TextEllipsis/index.vue"

// 上传附件封装
import UploadAnnex from "@/common/components/UploadAnnex/index.vue"

// 导入上传组件封装
import UploadImport from "@/common/components/UploadImport/index.vue"
// 水印
import Watermark from "@/common/components/Watermark/index.vue"// 水印

const components: { [name: string]: Component } = {
  SRow,
  SCol,
  UploadAnnex,
  UploadImport,
  FieldsSetting,
  Watermark,
  TextEllipsis,
  SearchForm
}
export default {
  install(app: App) {
    Object.keys(components).forEach((key: string) => {
      app.component(key, components[key])
    })
  }
}
