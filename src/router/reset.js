import { collectRouteNames } from './helpers'

const dynamicRouteNames = []

export function registerDynamicRoutes(router, routes) {
  routes.forEach(route => router.addRoute(route))
  collectRouteNames(routes, dynamicRouteNames)
}

export function resetDynamicRoutes(router) {
  dynamicRouteNames.forEach(name => {
    if (router.hasRoute(name)) {
      router.removeRoute(name)
    }
  })
  dynamicRouteNames.length = 0
}
