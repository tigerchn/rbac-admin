<template>
  <PageCard title="定时任务" description="基于 Quartz 的动态 Cron 任务管理，支持手动触发与启停">
    <template #extra>
      <el-button v-permission="['infra:job:add']" type="primary" @click="openCreate('新增任务')">
        新增任务
      </el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="任务名称">
        <el-input v-model="queryParams.name" placeholder="任务名称" clearable />
      </el-form-item>
      <el-form-item label="处理器">
        <el-input v-model="queryParams.handlerName" placeholder="handler 名称" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="任务名称" min-width="140" />
      <el-table-column prop="handlerName" label="处理器" min-width="160" show-overflow-tooltip />
      <el-table-column prop="cronExpression" label="Cron" min-width="140" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <StatusTag :value="row.status" active-label="运行" inactive-label="暂停" />
        </template>
      </el-table-column>
      <el-table-column prop="concurrent" label="并发" width="80">
        <template #default="{ row }">{{ row.concurrent === 1 ? '允许' : '禁止' }}</template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <el-button
            v-permission="['infra:job:trigger']"
            type="primary"
            link
            @click="handleTrigger(row)"
          >
            执行
          </el-button>
          <el-button
            v-permission="['infra:job:edit']"
            type="primary"
            link
            @click="handleToggleStatus(row)"
          >
            {{ row.status === 1 ? '暂停' : '启动' }}
          </el-button>
          <el-button v-permission="['infra:job:edit']" type="primary" link @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button v-permission="['infra:job:delete']" type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="620px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="110px">
        <el-form-item label="任务名称" prop="name">
          <el-input v-model="form.name" placeholder="任务名称" />
        </el-form-item>
        <el-form-item label="处理器" prop="handlerName">
          <el-select v-model="form.handlerName" placeholder="选择处理器" style="width: 100%">
            <el-option
              v-for="item in handlerOptions"
              :key="item.handlerName"
              :label="`${item.description} (${item.handlerName})`"
              :value="item.handlerName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Cron 表达式" prop="cronExpression">
          <el-input v-model="form.cronExpression" placeholder="如 0 0 2 * * ?" />
        </el-form-item>
        <el-form-item label="任务参数" prop="params">
          <el-input
            v-model="form.params"
            type="textarea"
            :rows="3"
            placeholder='JSON，如 {"retainDays":30}'
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">运行</el-radio>
            <el-radio :value="0">暂停</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="允许并发" prop="concurrent">
          <el-radio-group v-model="form.concurrent">
            <el-radio :value="0">禁止</el-radio>
            <el-radio :value="1">允许</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="失败重试" prop="retryCount">
          <el-input-number v-model="form.retryCount" :min="0" :max="10" />
        </el-form-item>
        <el-form-item label="重试间隔(秒)" prop="retryIntervalSec">
          <el-input-number v-model="form.retryIntervalSec" :min="0" :max="3600" />
        </el-form-item>
        <el-form-item label="错过策略" prop="misfirePolicy">
          <el-select v-model="form.misfirePolicy" style="width: 100%">
            <el-option label="立即执行" :value="1" />
            <el-option label="放弃执行" :value="2" />
            <el-option label="忽略错过" :value="3" />
          </el-select>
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
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import StatusTag from '@/components/StatusTag.vue'
import { usePageTable } from '@/composables/usePageTable'
import { useFormDialog } from '@/composables/useFormDialog'
import { confirmDelete } from '@/utils/confirm'
import {
  getJobList,
  getJobHandlers,
  createJob,
  updateJob,
  deleteJob,
  updateJobStatus,
  triggerJob
} from '@/api/infra'

const handlerOptions = ref([])

const defaultForm = {
  id: null,
  name: '',
  handlerName: '',
  cronExpression: '',
  params: '',
  status: 0,
  concurrent: 0,
  retryCount: 0,
  retryIntervalSec: 0,
  misfirePolicy: 1,
  remark: ''
}

const formRules = {
  name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  handlerName: [{ required: true, message: '请选择处理器', trigger: 'change' }],
  cronExpression: [{ required: true, message: '请输入 Cron 表达式', trigger: 'blur' }]
}

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  getJobList,
  { name: '', handlerName: '' }
)

const {
  dialogVisible,
  dialogTitle,
  submitLoading,
  formRef,
  form,
  openCreate,
  openEdit,
  resetForm,
  submit
} = useFormDialog(defaultForm)

async function loadHandlers() {
  const res = await getJobHandlers()
  handlerOptions.value = res.data || []
}

function handleEdit(row) {
  openEdit('编辑任务', { ...row })
}

async function handleSubmit() {
  await submit(async () => {
    const payload = { ...form.value }
    delete payload.id
    if (form.value.id) {
      await updateJob(form.value.id, payload)
    } else {
      await createJob(payload)
    }
  })
  getList()
}

async function handleDelete(row) {
  await confirmDelete(`确定删除任务「${row.name}」吗？`)
  await deleteJob(row.id)
  ElMessage.success('删除成功')
  getList()
}

async function handleToggleStatus(row) {
  const nextStatus = row.status === 1 ? 0 : 1
  const action = nextStatus === 1 ? '启动' : '暂停'
  await ElMessageBox.confirm(`确定${action}任务「${row.name}」吗？`, '提示', { type: 'warning' })
  await updateJobStatus(row.id, nextStatus)
  ElMessage.success(`${action}成功`)
  getList()
}

async function handleTrigger(row) {
  await ElMessageBox.confirm(`确定立即执行任务「${row.name}」吗？`, '手动触发', { type: 'info' })
  await triggerJob(row.id)
  ElMessage.success('任务已触发，请查看执行日志')
}

onMounted(() => {
  loadHandlers()
  getList()
})
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
</style>
