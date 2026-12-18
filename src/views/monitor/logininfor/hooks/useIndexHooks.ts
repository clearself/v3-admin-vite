export function useList() {
  // 设置列
  const columns = [
    {
      title: "序号",
      dataIndex: "index",
      width: 50
    },
    {
      title: "访问编号",
      dataIndex: "infoId",
      ellipsis: true
    },
    {
      title: "用户名称",
      dataIndex: "userName",
      ellipsis: true
    },
    {
      title: "登录地址",
      dataIndex: "ipaddr",
      ellipsis: true
    },
    {
      title: "登录地点",
      dataIndex: "loginLocation",
      ellipsis: true
    },
    {
      title: "操作系统",
      dataIndex: "os",
      ellipsis: true
    },
    {
      title: "浏览器",
      dataIndex: "browser",
      ellipsis: true
    },
    {
      title: "登录状态",
      dataIndex: "status",
      ellipsis: true
    },
    {
      title: "描述",
      dataIndex: "msg",
      ellipsis: true
    },
    {
      title: "访问时间",
      dataIndex: "loginTime",
      ellipsis: true
    }
  ]
  return {
    columns
  }
}
