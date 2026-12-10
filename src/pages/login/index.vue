<script lang="ts" setup>
import type { FormInstance } from "ant-design-vue"
import type { Rule } from "ant-design-vue/es/form"
import type { LoginRequestData } from "./apis/type"
import ThemeSwitch from "@@/components/ThemeSwitch/index.vue"
import { KeyOutlined, LoadingOutlined, LockOutlined, UserOutlined } from "@ant-design/icons-vue"
import { message } from "ant-design-vue"
import { useSettingsStore } from "@/pinia/stores/settings"
import { useUserStore } from "@/pinia/stores/user"
import { getCaptchaApi, loginApi } from "./apis"
import Owl from "./components/Owl.vue"
import { useFocus } from "./composables/useFocus"

const route = useRoute()

const router = useRouter()

const userStore = useUserStore()

const settingsStore = useSettingsStore()

const { isFocus, handleBlur, handleFocus } = useFocus()

/** 登录表单元素的引用 */
const loginFormRef = useTemplateRef<FormInstance>("loginFormRef")

/** 登录按钮 Loading */
const loading = ref(false)

/** 验证码图片 URL */
const codeUrl = ref("")

/** 登录表单数据 */
const loginFormData: LoginRequestData = reactive({
  username: "admin",
  password: "12345678",
  code: ""
})

/** 登录表单校验规则 */
const loginFormRules: Record<string, Rule[]> = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 8, max: 16, message: "长度在 8 到 16 个字符", trigger: "blur" }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" }
  ]
}

/** 输入时去除首尾空格 */
function handleInput(key: keyof LoginRequestData, value: string) {
  const trimmed = value.trim()
  if (key === "username") {
    loginFormData.username = trimmed as LoginRequestData["username"]
  } else {
    loginFormData[key] = trimmed
  }
}

/** 登录 */
async function handleLogin() {
  try {
    await loginFormRef.value?.validate()
  } catch {
    message.error("表单校验不通过")
    return
  }
  loading.value = true
  loginApi(loginFormData).then(({ data }) => {
    userStore.setToken(data.token)
    router.push(route.query.redirect ? decodeURIComponent(route.query.redirect as string) : "/")
  }).catch(() => {
    createCode()
    loginFormData.password = ""
  }).finally(() => {
    loading.value = false
  })
}

/** 创建验证码 */
function createCode() {
  // 清空已输入的验证码
  loginFormData.code = ""
  // 清空验证图片
  codeUrl.value = ""
  // 获取验证码图片
  getCaptchaApi().then((res) => {
    codeUrl.value = res.data
  })
}

// 初始化验证码
createCode()
</script>

<template>
  <div class="login-container">
    <ThemeSwitch v-if="settingsStore.showThemeSwitch" class="theme-switch" />
    <Owl :close-eyes="isFocus" />
    <div class="login-card">
      <div class="title">
        <img src="@@/assets/images/layouts/logo-text-2.png">
      </div>
      <div class="content">
        <a-form ref="loginFormRef" :model="loginFormData" :rules="loginFormRules" @keyup.enter="handleLogin">
          <a-form-item name="username">
            <a-input
              :value="loginFormData.username"
              placeholder="用户名"
              type="text"
              tabindex="1"
              size="large"
              @update:value="(value: string) => handleInput('username', value)"
            >
              <template #prefix>
                <UserOutlined />
              </template>
            </a-input>
          </a-form-item>
          <a-form-item name="password">
            <a-input-password
              :value="loginFormData.password"
              placeholder="密码"
              tabindex="2"
              size="large"
              @update:value="(value: string) => handleInput('password', value)"
              @blur="handleBlur"
              @focus="handleFocus"
            >
              <template #prefix>
                <LockOutlined />
              </template>
            </a-input-password>
          </a-form-item>
          <a-form-item name="code">
            <a-input
              :value="loginFormData.code"
              placeholder="验证码"
              type="text"
              tabindex="3"
              :maxlength="7"
              size="large"
              @update:value="(value: string) => handleInput('code', value)"
              @blur="handleBlur"
              @focus="handleFocus"
            >
              <template #prefix>
                <KeyOutlined />
              </template>
              <template #addonAfter>
                <div class="captcha" @click="createCode">
                  <img v-if="codeUrl" :src="codeUrl" draggable="false">
                  <LoadingOutlined v-else />
                </div>
              </template>
            </a-input>
          </a-form-item>
          <a-button type="primary" size="large" block :loading="loading" @click.prevent="handleLogin">
            登 录
          </a-button>
        </a-form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100%;
  .theme-switch {
    position: fixed;
    top: 5%;
    right: 5%;
    cursor: pointer;
  }
  .login-card {
    width: 480px;
    max-width: 90%;
    border-radius: 20px;
    box-shadow: 0 0 10px #dcdfe6;
    background-color: var(--el-bg-color);
    overflow: hidden;
    .title {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 150px;
      img {
        height: 100%;
      }
    }
    .content {
      padding: 20px 50px 50px 50px;
      :deep(.ant-input-group-addon) {
        padding: 0;
        overflow: hidden;
        border: none;
        background-color: transparent;
        .captcha {
          width: 100px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
          cursor: pointer;
          text-align: center;
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
      }
      .ant-btn {
        width: 100%;
        margin-top: 10px;
      }
    }
  }
}
</style>
