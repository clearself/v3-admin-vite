import { reactive } from "vue"
import { enumerByCode } from "@/common/apis/service/index"

function useEnumList(dictCodes: Record<string, string>, immediate: boolean | undefined = true) {
  // 使用 reactive 创建一个可响应的 EnumList 对象,用于存储枚举数据
  const EnumList = <Record<string, any>>reactive({})

  // 初始化获取枚举数据的函数
  const initDictList = async () => {
    // 根据传入的 dictCodes 对象,获取对应的枚举数据
    const response: ApiResponseData = await enumerByCode(Object.values(dictCodes))
    console.log(response, "response")

    const { data = [] } = response
    if (response?.code === 200) {
      // 遍历 dictCodes 对象,将获取到的数据存储到 EnumList 对象中
      Object.keys(dictCodes).forEach((key) => {
        // 过滤出当前 dictCode 对应的数据
        const list = data.filter((item: any) => item.dictCode === dictCodes[key])
        // 将数据转换成 { label, value } 格式,并存储到 EnumList 对象中
        EnumList[key] = list.map((item: any) => ({
          label: item.dictLabel,
          value: item.dictValue,
          status: item.status
        }))
      })
    }
  }

  // 在 Hooks 初始化阶段执行 initDictList 函数,获取枚举数据
  if (immediate) {
    initDictList()
  }

  // 返回 EnumList 对象,供组件使用
  return { EnumList, initDictList }
}

export default useEnumList
