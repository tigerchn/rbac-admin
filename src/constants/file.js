/** 文件访问级别 */

export const FILE_ACCESS_PRIVATE = 'private'

export const FILE_ACCESS_PUBLIC = 'public'



export const FILE_ACCESS_OPTIONS = [

  { label: '全部', value: '' },

  { label: '私有附件', value: FILE_ACCESS_PRIVATE },

  { label: '公开附件', value: FILE_ACCESS_PUBLIC }

]



/** 私有附件最大 10MB */

export const PRIVATE_FILE_MAX_SIZE = 10 * 1024 * 1024



/** 公开附件最大 10MB（与后端 public-storage.max-size 默认一致） */

export const PUBLIC_FILE_MAX_SIZE = 10 * 1024 * 1024



/** 公开附件上传业务子目录 */

export const PUBLIC_BIZ_DIR_OPTIONS = [

  { label: '默认（public/）', value: '' },

  { label: '商品 product', value: 'product' },

  { label: '轮播 banner', value: 'banner' },

  { label: '头像 avatar', value: 'avatar' },

  { label: '文档 doc', value: 'doc' }

]



export function isPublicFile(row) {

  return row?.accessLevel === FILE_ACCESS_PUBLIC

}



export function getAccessLevelLabel(accessLevel) {

  if (accessLevel === FILE_ACCESS_PUBLIC) return '公开'

  return '私有'

}


