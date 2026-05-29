import { useUserStore } from '@/stores/user'
import { checkPermission } from '@/utils/permission'

function applyPermission(el, binding, userStore) {
  const { value } = binding
  if (!value || !Array.isArray(value) || value.length === 0) {
    if (import.meta.env.DEV) {
      console.warn('v-permission 用法：v-permission="[\'module:action\']"')
    }
    return
  }

  const allowed = checkPermission(userStore.permissions, userStore.roles, value)
  if (!allowed) {
    el.parentNode?.removeChild(el)
  }
}

export function setupPermissionDirective(app) {
  app.directive('permission', {
    mounted(el, binding) {
      applyPermission(el, binding, useUserStore())
    },
    updated(el, binding) {
      applyPermission(el, binding, useUserStore())
    }
  })
}
