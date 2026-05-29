import { ref, reactive, onMounted } from 'vue'
import { DEFAULT_PAGE, DEFAULT_LIMIT } from '@/constants/pagination'

/**
 * 通用分页列表逻辑
 * @param {Function} fetchApi - 接收 queryParams，返回 { list, total }
 * @param {Object} defaultQuery - 默认查询参数（不含 page/limit）
 * @param {Object} options - { immediate: true }
 */
export function usePageTable(fetchApi, defaultQuery = {}, options = {}) {
  const { immediate = true } = options

  const loading = ref(false)
  const tableData = ref([])
  const total = ref(0)
  const queryParams = reactive({
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
    ...defaultQuery
  })

  async function getList() {
    loading.value = true
    try {
      const data = await fetchApi(queryParams)
      if (Array.isArray(data)) {
        tableData.value = data
        total.value = data.length
      } else {
        tableData.value = data?.list ?? []
        total.value = data?.total ?? 0
      }
    } finally {
      loading.value = false
    }
  }

  function handleQuery() {
    queryParams.page = DEFAULT_PAGE
    getList()
  }

  function resetQuery() {
    Object.keys(defaultQuery).forEach(key => {
      queryParams[key] = defaultQuery[key]
    })
    handleQuery()
  }

  if (immediate) {
    onMounted(getList)
  }

  return {
    loading,
    tableData,
    total,
    queryParams,
    getList,
    handleQuery,
    resetQuery
  }
}
