/** 路由模块：首页与兜底路由（单一数据源） */
export const homeRoute = {
  path: '/',
  name: 'LayoutRoot',
  component: () => import('@/layout/index.vue'),
  redirect: '/home',
  meta: { title: '首页', icon: 'HomeFilled' },
  children: [
    {
      path: 'home',
      name: 'Home',
      component: () => import('@/views/home/index.vue'),
      meta: { title: '首页', icon: 'HomeFilled' }
    }
  ]
}

export const notFoundRoute = {
  path: '/:pathMatch(.*)*',
  name: 'CatchAll',
  redirect: '/404',
  meta: { hidden: true }
}

export function collectRouteNames(routes, names = []) {
  routes.forEach(route => {
    if (route.name) names.push(route.name)
    if (route.children?.length) collectRouteNames(route.children, names)
  })
  return names
}
