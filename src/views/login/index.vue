<script lang="ts" setup>
import type { Rule } from "ant-design-vue/es/form"
import ThemeSwitch from "@@/components/ThemeSwitch/index.vue"
import { KeyOutlined, LoadingOutlined, LockOutlined, UserOutlined } from "@ant-design/icons-vue"
import { message } from "ant-design-vue"
import Cookies from "js-cookie"
import { decrypt, encrypt } from "@/common/utils/jsencrypt"
import { useSettingsStore } from "@/pinia/stores/settings"
import { useUserStore } from "@/pinia/stores/user"
// import { getCaptchaApi, loginApi } from "./apis"

import Owl from "./components/Owl.vue"
import { useFocus } from "./composables/useFocus"
import { getCaptcha } from "./server"

const route = useRoute()

const router = useRouter()

const userStore = useUserStore()

const settingsStore = useSettingsStore()

const { isFocus, handleBlur, handleFocus } = useFocus()

/** 登录按钮 Loading */
const loading = ref(false)

/** 验证码图片 URL */
const captchaUrl = ref("")

// 验证码开关
const captchaEnabled = ref(true)
interface loginFormProps {
  username: string
  password: string
  rememberMe: boolean
  code?: string
  uuid?: string
}
const loginFormData = ref<loginFormProps>({
  username: "admin",
  password: "123456",
  rememberMe: false,
  code: "",
  uuid: ""
})

/** 登录表单校验规则 */
const loginFormRules: Record<string, Rule[]> = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 16, message: "长度在 6 到 16 个字符", trigger: "blur" }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" }
  ]
}

const redirect = ref<any>(undefined)

watch(
  route,
  (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect
  },
  { immediate: true }
)
async function refreshCode() {
  const res: ApiResponseData = await getCaptcha()
  console.log(res, "验证码")
  if (res?.code === 200) {
    captchaEnabled.value = res.data.captchaEnabled === undefined ? true : res.data.captchaEnabled
    captchaUrl.value = res.data.img
    loginFormData.value.uuid = res.data.uuid
  }
}
function getCookie() {
  // 仅当勾选了"记住密码"时才回填用户名密码，保证复选框状态与表单数据一致
  const rememberMe = Cookies.get("rememberMe") === "true"
  if (rememberMe) {
    const username = Cookies.get("username")
    const password = Cookies.get("password")
    loginFormData.value.username = username || ""
    // 解密失败(返回 false)时回退为空密码，避免污染表单
    loginFormData.value.password = password ? decrypt(password) || "" : ""
  }
  loginFormData.value.rememberMe = rememberMe
}
async function onFinish() {
  loading.value = true
  // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
  if (loginFormData.value.rememberMe) {
    Cookies.set("username", loginFormData.value.username, { expires: 30 })
    Cookies.set("password", encrypt(loginFormData.value.password), { expires: 30 })
    // 显式转字符串存储，读取时统一按 === 'true' 判断，避免布尔转字符串带来的类型坑
    Cookies.set("rememberMe", String(loginFormData.value.rememberMe), { expires: 30 })
  } else {
    // 否则移除
    Cookies.remove("username")
    Cookies.remove("password")
    Cookies.remove("rememberMe")
  }
  // 调用action的登录方法
  userStore
    .login(loginFormData.value)
    .then(() => {
      message.success("登陆成功！")
      setTimeout(() => {
        router.push({ path: "/" })
      }, 500)
    })
    .catch(() => {
      loading.value = false
      // 重新获取验证码
      if (captchaEnabled.value) {
        refreshCode()
      }
    })
}
function onFinishFailed(errorInfo: any) {
  console.log("Failed:", errorInfo)
}

refreshCode()
getCookie()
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
        <a-form :model="loginFormData" :rules="loginFormRules" autocomplete="off" @finish="onFinish" @finish-failed="onFinishFailed">
          <a-form-item name="username">
            <a-input
              v-model:value="loginFormData.username"
              placeholder="用户名"
              type="text"
              size="large"
            >
              <template #prefix>
                <UserOutlined />
              </template>
            </a-input>
          </a-form-item>
          <a-form-item name="password">
            <a-input-password
              v-model:value="loginFormData.password"
              placeholder="密码"
              size="large"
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
              v-model:value="loginFormData.code"
              placeholder="验证码"
              type="text"
              :maxlength="7"
              size="large"
              @blur="handleBlur"
              @focus="handleFocus"
            >
              <template #prefix>
                <KeyOutlined />
              </template>
              <template #addonAfter>
                <div class="captcha" @click="refreshCode">
                  <span v-html="captchaUrl" />
                </div>
                <!-- <div class="captcha" @click="refreshCode">
                  <img v-if="captchaUrl" :src="captchaUrl" draggable="false">
                  <LoadingOutlined v-else />
                </div> -->
              </template>
            </a-input>
          </a-form-item>
          <a-button type="primary" size="large" block :loading="loading" html-type="submit">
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
