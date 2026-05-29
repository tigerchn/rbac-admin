import { HTTP_SUCCESS_CODE, HTTP_UNAUTHORIZED_CODE, REQUEST_TIMEOUT } from '@/constants/http'

export const httpConfig = {
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: Number(import.meta.env.VITE_APP_TIMEOUT) || REQUEST_TIMEOUT,
  successCode: Number(import.meta.env.VITE_APP_SUCCESS_CODE) || HTTP_SUCCESS_CODE,
  unauthorizedCode: HTTP_UNAUTHORIZED_CODE,
  tokenScheme: 'Bearer'
}
