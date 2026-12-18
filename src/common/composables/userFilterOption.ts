export default function userFilterOption() {
  // a-select 模糊搜索方法
  const filterOption = (input: string, option: any) => {
    return option.label.toLowerCase().includes(input.toLowerCase())
  }
  return {
    filterOption
  }
}
