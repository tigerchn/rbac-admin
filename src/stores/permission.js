import { defineStore } from 'pinia'
import { constantRoutes, asyncRoutes } from '@/router/routes'
import { homeRoute, notFoundRoute } from '@/router/helpers'
import { isSuperAdmin } from '@/utils/permission'

/** Vite 预加载所有页面组件，避免动态 import 变量路径失效 */
const viewModules = import.meta.glob('@/views/**/*.vue')

function loadView(component) {
  if (!component) return undefined
  const target = `/src/views/${component}.vue`
  const normalizedTarget = target.replace(/\\/g, '/')
  if (viewModules[normalizedTarget]) {
    return viewModules[normalizedTarget]
  }
  const matchedKey = Object.keys(viewModules).find(key =>
    key.replace(/\\/g, '/').endsWith(`/views/${component}.vue`)
  )
  if (matchedKey) {
    return viewModules[matchedKey]
  }
  console.error('[路由] 未找到页面组件:', component)
  return () => import('@/views/error/404.vue')
}

function hasRouteRole(roles, route) {
  if (route.meta?.roles) {
    return route.meta.roles.some(role => roles.includes(role))
  }
  return true
}

function filterAsyncRoutes(routes, roles) {
  const result = []
  routes.forEach(route => {
    const tmp = { ...route }
    if (hasRouteRole(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles)
      }
      result.push(tmp)
    }
  })
  return result
}

function toRelativePath(fullPath, parentPath) {
  if (parentPath && fullPath.startsWith(`${parentPath}/`)) {
    return fullPath.slice(parentPath.length + 1)
  }
  return fullPath
}

function convertMenusToRoutes(menus, parentPath = '') {
  return menus.map(menu => {
    const route = {
      path: parentPath ? toRelativePath(menu.path, parentPath) : menu.path,
      name: menu.name || menu.title,
      meta: {
        title: menu.title,
        icon: menu.icon,
        hidden: menu.hidden
      }
    }

    if (menu.component === 'Layout') {
      route.component = () => import('@/layout/index.vue')
    } else if (menu.component) {
      route.component = loadView(menu.component)
    }

    if (menu.children?.length > 0) {
      route.children = convertMenusToRoutes(menu.children, menu.path)
      const firstChild = menu.children[0]
      route.redirect = firstChild.path.startsWith('/')
        ? firstChild.path
        : `${menu.path}/${firstChild.path}`.replace(/\/+/g, '/')
    }

    return route
  })
}

function supplementRoutes(convertedRoutes, roles, permissions) {
  const existingPaths = new Set(convertedRoutes.map(route => route.path))
  return asyncRoutes.filter(route => {
    if (!route.path || route.path === '/' || route.path.includes('pathMatch')) {
      return false
    }
    if (existingPaths.has(route.path)) {
      return false
    }
    if (isSuperAdmin(roles)) {
      return true
    }
    if (route.path === '/infra') {
      return permissions.some(p => p.startsWith('infra:'))
    }
    if (route.meta?.roles) {
      return route.meta.roles.some(role => roles.includes(role))
    }
    return false
  })
}

export const usePermissionStore = defineStore('permission', {
  state: () => ({
    routes: [],
    addRoutes: [],
    isRoutesLoaded: false
  }),

  actions: {
    resetRoutes() {
      this.routes = []
      this.addRoutes = []
      this.isRoutesLoaded = false
    },

    generateRoutes(roles) {
      let accessedRoutes
      if (isSuperAdmin(roles)) {
        accessedRoutes = asyncRoutes.filter(route => !route.path?.includes('pathMatch'))
      } else {
        accessedRoutes = filterAsyncRoutes(asyncRoutes, roles)
      }

      this.addRoutes = accessedRoutes
      this.routes = constantRoutes.concat(accessedRoutes)
      this.isRoutesLoaded = true
      return accessedRoutes
    },

    generateRoutesFromMenus(menus, roles = [], permissions = []) {
      const converted = convertMenusToRoutes(menus)
      const extraRoutes = supplementRoutes(converted, roles, permissions)
      const dynamicRoutes = [
        homeRoute,
        ...converted,
        ...extraRoutes.filter(route => !route.path?.includes('pathMatch')),
        notFoundRoute
      ]
      this.addRoutes = dynamicRoutes
      this.routes = constantRoutes.concat(dynamicRoutes)
      this.isRoutesLoaded = true
      return dynamicRoutes
    }
  }
})
