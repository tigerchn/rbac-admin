<template>
  <PageCard title="系统配置" description="维护系统运行参数，修改后立即生效">
    <template #extra>
      <el-button :icon="Refresh" @click="getList">刷新</el-button>
    </template>

    <el-form :inline="true" class="search-form" @submit.prevent>
      <el-form-item label="配置键">
        <el-input v-model="keyword" placeholder="搜索配置键或备注" clearable />
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="filteredData" border stripe>
      <el-table-column prop="configKey" label="配置键" min-width="180">
        <template #default="{ row }">
          <span class="config-key">{{ row.configKey }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="configValue" label="配置值" min-width="220" show-overflow-tooltip />
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column prop="updatedAt" label="更新时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openDetail(row)">查看</el-button>
          <el-button v-permission="['infra:config:edit']" type="primary" link @click="handleEdit(row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && filteredData.length === 0" description="暂无配置数据" />

    <el-dialog v-model="detailVisible" title="配置详情" width="520px">
      <el-descriptions v-if="currentRow" :column="1" border>
        <el-descriptions-item label="配置键">{{ currentRow.configKey }}</el-descriptions-item>
        <el-descriptions-item label="配置值">{{ currentRow.configValue }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentRow.remark || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(currentRow.updatedAt) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="dialogVisible" :title="dialogTitle || '编辑配置'" width="520px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="配置键">
          <el-input v-model="form.configKey" disabled />
        </el-form-item>
        <el-form-item label="配置值" prop="configValue">
          <el-input v-model="form.configValue" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </PageCard>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import PageCard from '@/components/PageCard.vue'
import { useFormDialog } from '@/composables/useFormDialog'
import { getConfigList, updateConfig } from '@/api/infra'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const tableData = ref([])
const keyword = ref('')
const detailVisible = ref(false)
const currentRow = ref(null)

const defaultForm = { configKey: '', configValue: '', remark: '' }

const {
  dialogVisible,
  dialogTitle,
  submitLoading,
  formRef,
  form,
  openEdit,
  resetForm,
  submit
} = useFormDialog(defaultForm, { successMessage: '更新成功' })

const formRules = {
  configValue: [{ required: true, message: '请输入配置值', trigger: 'blur' }]
}

const filteredData = computed(() => {
  const key = keyword.value.trim().toLowerCase()
  if (!key) return tableData.value
  return tableData.value.filter(item =>
    item.configKey?.toLowerCase().includes(key) ||
    item.remark?.toLowerCase().includes(key)
  )
})

async function getList() {
  loading.value = true
  try {
    tableData.value = await getConfigList()
  } finally {
    loading.value = false
  }
}

function openDetail(row) {
  currentRow.value = row
  detailVisible.value = true
}

function handleEdit(row) {
  openEdit('编辑配置', {
    configKey: row.configKey,
    configValue: row.configValue,
    remark: row.remark || ''
  })
}

async function handleSubmit() {
  const ok = await submit((data) =>
    updateConfig(data.configKey, {
      configValue: data.configValue,
      remark: data.remark
    })
  )
  if (ok) getList()
}

onMounted(getList)
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
.config-key {
  font-family: Consolas, Monaco, monospace;
  color: var(--app-primary-color);
}
</style>
