/** 应用品牌配置，各项目通过 .env 覆盖 */
export const appTitle = import.meta.env.VITE_APP_TITLE || '管理后台'
export const appDescription = import.meta.env.VITE_APP_DESCRIPTION || '企业级后台管理系统'
export const appShortName = import.meta.env.VITE_APP_SHORT_NAME || appTitle.slice(0, 1)
