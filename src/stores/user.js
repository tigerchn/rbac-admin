import { defineStore } from 'pinia'
import { login as loginApi, getUserInfo as getUserInfoApi, logout as logoutApi } from '@/api/auth'
import { setToken, removeToken, getToken } from '@/utils/auth'
import { usePermissionStore } from '@/stores/permission'
import { resetDynamicRoutes } from '@/router/reset'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken() || '',
    userInfo: {},
    roles: [],
    permissions: []
  }),

  actions: {
    async login(loginForm) {
      const data = await loginApi(loginForm)
      const { default: router } = await import('@/router/index')
      resetDynamicRoutes(router)
      usePermissionStore().resetRoutes()
      this.token = data.token
      setToken(data.token)
      this.userInfo = {}
      this.roles = []
      this.permissions = []
    },

    async getUserInfo() {
      const data = await getUserInfoApi()
      this.userInfo = data.userInfo
      this.roles = data.roles || []
      this.permissions = data.permissions || []
      return data
    },

    async logout() {
      try {
        await logoutApi()
      } catch {
        // 网络异常时仍清理本地登录态
      }
    },

    resetState() {
      this.token = ''
      this.userInfo = {}
      this.roles = []
      this.permissions = []
      removeToken()
    }
  }
})
