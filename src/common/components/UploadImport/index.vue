<script setup lang="ts">
import type { UploadProps } from "ant-design-vue"
import { DownloadOutlined, PlusOutlined } from "@ant-design/icons-vue"
import { message } from "ant-design-vue"
import { computed } from "vue"
import { requestToken } from "@/common/apis/service/index"
import AliyunSDK from "@/common/utils/oss"

const props = withDefaults(
  defineProps<{
    isCustomtitle?: boolean
    title?: string
    show?: boolean
    type?: number
    url?: string
    tip?: string
    callbackRequest?: (ossId?: string) => void
  }>(),
  {
    isCustomtitle: false,
    title: "",
    show: false,
    url: "",
    type: 0,
    tip: "单次导入≤5万条数据，完成后请注意右上角消息提示。",
    callbackRequest() {}
  }
)

const emit = defineEmits(["update:show", "downTemplate"])

const showValue = computed({
  get() {
    return props.show
  },
  set(value: boolean) {
    emit("update:show", value)
  }
})

async function downFile() {
  emit("downTemplate")
}
function isAcceptFile(file: any) {
  if (file) {
    const fileExtension = file.name.includes(".") ? file.name.split(".").pop() : ""
    return fileExtension === "xlsx" || fileExtension === "xl"
  }
  return false
}
const beforeUpload: UploadProps["beforeUpload"] = (file) => {
  return new Promise((resolve, reject) => {
    if (isAcceptFile(file)) {
      if (file.size > 200 * 1024 * 1024) {
        message.info("每个附件大小不超过200MB")
        reject(new Error("size_exceeded"))
      } else {
        resolve(true)
      }
    } else {
      message.info("不接受的文件类型，请重新上传指定文件类型")
    }
  })
}
async function initRequest(name: string, file: File) {
  const close = message.loading({
    content: "文件正在上传",
    duration: 0
  })
  const params = {
    ossType: props.type,
    businessSystemType: 0,
    fileName: name
  }
  interface DataProp {
    accessKeyId: string
    accessKeySecret: string
    durationSeconds: string
    ossFullPath: string
    ossId: string
    securityToken: string
  }
  try {
    const { data }: DataProp | any = await requestToken(params)
    await AliyunSDK.getInstance(data.accessKeyId, data.accessKeySecret, data.securityToken).uploadOSS(
      data.ossFullPath,
      file
    )
    await props.callbackRequest(data.ossId)
    close()
    message.success({
      content: "数据导入中，完成后请注意右上角消息提示"
    })
    // 上传成功后关闭弹框
    emit("update:show", false)
  } catch {
    close()
  }
}
function customRequest(option: any) {
  const { file }: { file: File } = option
  initRequest(file.name, file)
}
</script>

<template>
  <div class="modal-wrapper">
    <a-modal :mask-closable="false" v-model:open="showValue" width="600px" :footer="null">
      <template #title>
        <div class="ub w100 ub-ac">
          <div v-if="isCustomtitle">
            <div>{{ title }}</div>
          </div>
          <div v-else>
            <div>
              导入{{ title }}
            </div>
          </div>

          <div class="ml-2">
            <a-button size="small" @click="downFile">
              <template #icon>
                <DownloadOutlined />
              </template>
              下载模板
            </a-button>
          </div>
        </div>
      </template>
      <watermark>
        <div class="mt-1 w100 upload-box">
          <a-upload-dragger
            :show-upload-list="false"
            :max-count="10"
            accept="*"
            :before-upload="beforeUpload"
            :custom-request="customRequest"
          >
            <p class="ant-upload-drag-icon">
              <PlusOutlined />
            </p>
            <p class="ant-upload-text mb-4">
              点击或拖拽文件到此处上传
            </p>
            <slot name="extraTip" />
            <p class="ant-upload-hint">
              {{ tip }}
            </p>
          </a-upload-dragger>
        </div>
      </watermark>
    </a-modal>
  </div>
</template>

<style lang="scss" scoped></style>
