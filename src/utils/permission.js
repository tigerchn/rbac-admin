import { SUPER_ADMIN_ROLE } from '@/constants/auth'

export function isSuperAdmin(roles = []) {
  return roles.includes(SUPER_ADMIN_ROLE)
}

function hasPermission(permissions = [], required = []) {
  if (!required?.length) return true
  return required.some(perm => permissions.includes(perm))
}

export function checkPermission(permissions = [], roles = [], required = []) {
  return isSuperAdmin(roles) || hasPermission(permissions, required)
}
