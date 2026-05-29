export function formatDateTime(value) {
  if (!value) return '-'
  const text = String(value).replace('T', ' ')
  return text.length > 19 ? text.slice(0, 19) : text
}

export function formatFileSize(size) {
  if (!size && size !== 0) return '-'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

export function getFileTypeLabel(contentType) {
  if (!contentType) return '未知'
  if (contentType.startsWith('image/')) return '图片'
  if (contentType.startsWith('video/')) return '视频'
  if (contentType.includes('pdf')) return 'PDF'
  if (contentType.includes('word') || contentType.includes('document')) return '文档'
  if (contentType.includes('sheet') || contentType.includes('excel')) return '表格'
  if (contentType.includes('zip') || contentType.includes('compressed')) return '压缩包'
  return '文件'
}
