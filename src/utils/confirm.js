import { ElMessage, ElMessageBox } from 'element-plus'

export async function confirmDelete(message, deleteFn, options = {}) {
  await ElMessageBox.confirm(message, options.title || '提示', { type: 'warning' })
  await deleteFn()
  ElMessage.success(options.successMessage || '删除成功')
}
