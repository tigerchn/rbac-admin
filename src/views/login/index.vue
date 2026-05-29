<template>
  <div class="login-page">
    <div class="login-wrapper">
      <div class="login-brand">
        <div class="brand-logo">{{ appTitle }}</div>
        <p v-if="appDescription" class="brand-desc">{{ appDescription }}</p>
      </div>

      <div class="login-form-panel">
        <div class="login-header">
          <h2 class="login-title">账号登录</h2>
          <p class="login-desc">请输入账号和密码登录系统</p>
        </div>

        <el-form
          ref="formRef"
          class="login-form"
          :model="form"
          :rules="rules"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="用户名" size="large">
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="密码"
              size="large"
              show-password
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item v-if="showCaptcha" prop="captchaCode">
            <div class="captcha-row">
              <el-input
                v-model="form.captchaCode"
                placeholder="验证码"
                size="large"
                maxlength="6"
              />
              <img
                v-if="captchaImage"
                class="captcha-image"
                :src="captchaImage"
                alt="验证码"
                title="点击刷新验证码"
                @click="loadCaptcha"
              />
            </div>
          </el-form-item>

          <el-form-item class="login-submit">
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
            >
              登 录
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { appTitle, appDescription } from '@/config/app'
import { getCaptcha } from '@/api/auth'
import { HTTP_CAPTCHA_REQUIRED_CODE } from '@/constants/http'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const showCaptcha = ref(false)
const captchaImage = ref('')

const form = reactive({
  username: '',
  password: '',
  captchaKey: '',
  captchaCode: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captchaCode: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

async function loadCaptcha() {
  const data = await getCaptcha()
  form.captchaKey = data.captchaKey
  form.captchaCode = ''
  captchaImage.value = data.captchaImage
}

async function ensureCaptcha() {
  showCaptcha.value = true
  if (!captchaImage.value) {
    await loadCaptcha()
  }
}

function handleLoginError(error) {
  if (error?.code === HTTP_CAPTCHA_REQUIRED_CODE || error?.data?.captchaRequired) {
    ensureCaptcha()
  }
}

async function handleLogin() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login(form)
    ElMessage.success('登录成功')
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (error) {
    handleLoginError(error)
    if (showCaptcha.value) {
      await loadCaptcha().catch(() => {})
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--app-bg-color);
}

.login-wrapper {
  display: flex;
  width: 860px;
  max-width: 100%;
  min-height: 440px;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.login-brand {
  width: 40%;
  min-width: 260px;
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: var(--app-sidebar-bg);
  color: #fff;
}

.brand-logo {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.4;
}

.brand-desc {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--app-sidebar-text);
}

.login-form-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px 56px;
  background: #fff;
}

.login-header {
  margin-bottom: 32px;
}

.login-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--app-text-primary);
}

.login-desc {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--app-text-secondary);
}

.login-form :deep(.el-form-item) {
  margin-bottom: 22px;
}

.captcha-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.captcha-row :deep(.el-input) {
  flex: 1;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border-radius: 4px;
  border: 1px solid var(--el-border-color);
  cursor: pointer;
  object-fit: cover;
  flex-shrink: 0;
}

.login-submit {
  margin-bottom: 0;
  margin-top: 8px;
}

.login-submit :deep(.el-button) {
  width: 100%;
}

@media (max-width: 768px) {
  .login-wrapper {
    flex-direction: column;
    min-height: auto;
  }

  .login-brand {
    width: 100%;
    min-width: 0;
    padding: 32px 24px;
  }

  .login-form-panel {
    padding: 32px 24px 40px;
  }
}
</style>
