import request from './request'

export function login(data) {
  return request({ url: '/auth/login', method: 'post', data })
}

export function getCaptcha() {
  return request({ url: '/auth/captcha', method: 'get' })
}

export function getUserInfo() {
  return request({ url: '/auth/info', method: 'get' })
}

export function logout() {
  return request({ url: '/auth/logout', method: 'post' })
}

export function getUserMenus() {
  return request({ url: '/auth/menus', method: 'get' })
}
