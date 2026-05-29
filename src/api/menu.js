import request from './request'

export function getMenuTree() {
  return request({ url: '/system/menus/tree', method: 'get' })
}

export function createMenu(data) {
  return request({ url: '/system/menus', method: 'post', data })
}

export function updateMenu(id, data) {
  return request({ url: `/system/menus/${id}`, method: 'put', data })
}

export function deleteMenu(id) {
  return request({ url: `/system/menus/${id}`, method: 'delete' })
}
