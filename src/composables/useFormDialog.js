import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

/**
 * 通用表单弹窗逻辑
 * @param {Object} defaultForm - 表单默认值
 * @param {Object} options - { successMessage }
 */
export function useFormDialog(defaultForm = {}, options = {}) {
  const dialogVisible = ref(false)
  const dialogTitle = ref('')
  const submitLoading = ref(false)
  const formRef = ref(null)
  const form = reactive({ ...defaultForm })

  function openCreate(title) {
    dialogTitle.value = title
    resetForm()
    dialogVisible.value = true
  }

  function openEdit(title, record) {
    dialogTitle.value = title
    resetForm()
    Object.assign(form, record)
    dialogVisible.value = true
  }

  function resetForm() {
    formRef.value?.resetFields()
    Object.assign(form, { ...defaultForm })
  }

  async function submit(submitFn) {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return false

    submitLoading.value = true
    try {
      await submitFn(form)
      ElMessage.success(options.successMessage || '操作成功')
      dialogVisible.value = false
      return true
    } finally {
      submitLoading.value = false
    }
  }

  return {
    dialogVisible,
    dialogTitle,
    submitLoading,
    formRef,
    form,
    openCreate,
    openEdit,
    resetForm,
    submit
  }
}
