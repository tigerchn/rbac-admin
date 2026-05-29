import request from './request'

export function getRoleList(params) {
  return request({ url: '/system/roles', method: 'get', params })
}

export function createRole(data) {
  return request({ url: '/system/roles', method: 'post', data })
}

export function updateRole(id, data) {
  return request({ url: `/system/roles/${id}`, method: 'put', data })
}

export function deleteRole(id) {
  return request({ url: `/system/roles/${id}`, method: 'delete' })
}

export function getRoleMenuIds(roleId) {
  return request({ url: `/system/roles/${roleId}/menus`, method: 'get' })
}

export function assignRoleMenus(roleId, data) {
  return request({ url: `/system/roles/${roleId}/menus`, method: 'put', data })
}
