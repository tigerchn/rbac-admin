import { createRouter, createWebHistory } from 'vue-router'
import { constantRoutes } from './routes'
import { getToken } from '@/utils/auth'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'
import { getUserMenus } from '@/api/auth'
import { registerDynamicRoutes, resetDynamicRoutes } from './reset'
import { ElMessage } from 'element-plus'

const whiteList = ['/login', '/404']

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior: () => ({ top: 0 })
})

async function loadDynamicRoutes() {
  const userStore = useUserStore()
  const permissionStore = usePermissionStore()

  await userStore.getUserInfo()

  let accessRoutes
  try {
    const menus = await getUserMenus()
    accessRoutes = menus?.length
      ? permissionStore.generateRoutesFromMenus(menus, userStore.roles, userStore.permissions)
      : permissionStore.generateRoutes(userStore.roles)
  } catch {
    accessRoutes = permissionStore.generateRoutes(userStore.roles)
  }

  registerDynamicRoutes(router, accessRoutes)
  return accessRoutes
}

export async function resetAuthState() {
  const userStore = useUserStore()
  const permissionStore = usePermissionStore()
  resetDynamicRoutes(router)
  userStore.resetState()
  permissionStore.resetRoutes()
}

router.beforeEach(async (to, from, next) => {
  const token = getToken()
  const userStore = useUserStore()
  const permissionStore = usePermissionStore()

  if (token) {
    if (to.path === '/login') {
      next({ path: '/' })
      return
    }

    if (!permissionStore.isRoutesLoaded || userStore.roles.length === 0) {
      try {
        await loadDynamicRoutes()
        next({ ...to, replace: true })
      } catch {
        await resetAuthState()
        ElMessage.error('登录状态已失效，请重新登录')
        next(`/login?redirect=${to.path}`)
      }
      return
    }

    next()
  } else if (whiteList.includes(to.path)) {
    next()
  } else {
    next(`/login?redirect=${to.path}`)
  }
})

export default router
