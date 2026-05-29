import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, removeToken } from '@/utils/auth'
import { httpConfig } from '@/config/http'

const service = axios.create({
  baseURL: httpConfig.baseURL,
  timeout: httpConfig.timeout
})

function buildApiError(res, fallbackMessage) {
  return {
    message: res?.message || fallbackMessage,
    code: res?.code,
    data: res?.data
  }
}

async function handleUnauthorized() {
  removeToken()
  const { default: router, resetAuthState } = await import('@/router/index')
  await resetAuthState()
  router.replace('/login')
}

service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `${httpConfig.tokenScheme} ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

service.interceptors.response.use(
  (response) => {
    if (response.config.responseType === 'blob') {
      return response.data
    }

    const res = response.data
    if (res.code !== httpConfig.successCode) {
      ElMessage.error(res.message || '请求失败')
      if (res.code === httpConfig.unauthorizedCode) {
        handleUnauthorized()
      }
      return Promise.reject(buildApiError(res, '请求失败'))
    }
    return res.data
  },
  (error) => {
    const res = error.response?.data
    const msg = res?.message || error.message || '网络异常'
    ElMessage.error(msg)
    if (error.response?.status === httpConfig.unauthorizedCode || res?.code === httpConfig.unauthorizedCode) {
      handleUnauthorized()
    }
    return Promise.reject(buildApiError(res, msg))
  }
)

export default service

export function requestBlob(config) {
  return service.request({ ...config, responseType: 'blob' })
}
