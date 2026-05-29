import { homeRoute, notFoundRoute } from './helpers'
import { SUPER_ADMIN_ROLE } from '@/constants/auth'

export const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', hidden: true }
  }
]

export const asyncRoutes = [
  homeRoute,
  {
    path: '/system',
    name: 'LayoutSystem',
    component: () => import('@/layout/index.vue'),
    redirect: '/system/user',
    meta: { title: '系统管理', icon: 'Setting', roles: [SUPER_ADMIN_ROLE] },
    children: [
      {
        path: 'user',
        name: 'SystemUser',
        component: () => import('@/views/system/user/index.vue'),
        meta: { title: '用户管理', icon: 'User', roles: [SUPER_ADMIN_ROLE] }
      },
      {
        path: 'role',
        name: 'SystemRole',
        component: () => import('@/views/system/role/index.vue'),
        meta: { title: '角色管理', icon: 'Avatar', roles: [SUPER_ADMIN_ROLE] }
      },
      {
        path: 'menu',
        name: 'SystemMenu',
        component: () => import('@/views/system/menu/index.vue'),
        meta: { title: '菜单管理', icon: 'Menu', roles: [SUPER_ADMIN_ROLE] }
      }
    ]
  },
  {
    path: '/infra',
    name: 'LayoutInfra',
    component: () => import('@/layout/index.vue'),
    redirect: '/infra/operate-log',
    meta: { title: '基础设施', icon: 'Monitor', roles: [SUPER_ADMIN_ROLE] },
    children: [
      {
        path: 'operate-log',
        name: 'InfraOperateLog',
        component: () => import('@/views/infra/operate-log/index.vue'),
        meta: { title: '操作日志', icon: 'Document', roles: [SUPER_ADMIN_ROLE] }
      },
      {
        path: 'login-log',
        name: 'InfraLoginLog',
        component: () => import('@/views/infra/login-log/index.vue'),
        meta: { title: '登录日志', icon: 'Key', roles: [SUPER_ADMIN_ROLE] }
      },
      {
        path: 'file',
        name: 'InfraFile',
        component: () => import('@/views/infra/file/index.vue'),
        meta: { title: '文件管理', icon: 'Folder', roles: [SUPER_ADMIN_ROLE] }
      },
      {
        path: 'config',
        name: 'InfraConfig',
        component: () => import('@/views/infra/config/index.vue'),
        meta: { title: '系统配置', icon: 'Tools', roles: [SUPER_ADMIN_ROLE] }
      }
    ]
  },
  notFoundRoute
]
