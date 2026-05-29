<template>
  <PageCard title="任务执行日志" description="查看定时任务每次执行的耗时、结果与错误信息">
    <template #extra>
      <el-button :icon="Refresh" @click="getList">刷新</el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="任务 ID">
        <el-input v-model="queryParams.jobId" placeholder="任务 ID" clearable />
      </el-form-item>
      <el-form-item label="处理器">
        <el-input v-model="queryParams.handlerName" placeholder="handler 名称" clearable />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
          <el-option label="失败" :value="0" />
          <el-option label="成功" :value="1" />
          <el-option label="运行中" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="jobName" label="任务名称" min-width="140" />
      <el-table-column prop="handlerName" label="处理器" min-width="150" show-overflow-tooltip />
      <el-table-column prop="triggerType" label="触发方式" width="100">
        <template #default="{ row }">{{ row.triggerType === 2 ? '手动' : '自动' }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === 1" type="success">成功</el-tag>
          <el-tag v-else-if="row.status === 2" type="warning">运行中</el-tag>
          <el-tag v-else type="danger">失败</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="durationMs" label="耗时" width="100">
        <template #default="{ row }">{{ row.durationMs ?? '-' }} ms</template>
      </el-table-column>
      <el-table-column prop="startTime" label="开始时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.startTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-drawer v-model="detailVisible" title="执行日志详情" size="520px">
      <el-descriptions v-if="currentRow" :column="1" border>
        <el-descriptions-item label="任务">{{ currentRow.jobName }} (#{{ currentRow.jobId }})</el-descriptions-item>
        <el-descriptions-item label="处理器">{{ currentRow.handlerName }}</el-descriptions-item>
        <el-descriptions-item label="触发方式">{{ currentRow.triggerType === 2 ? '手动' : '自动' }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ formatDateTime(currentRow.startTime) }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ formatDateTime(currentRow.endTime) }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentRow.durationMs ?? '-' }} ms</el-descriptions-item>
        <el-descriptions-item label="参数">
          <pre class="detail-pre">{{ currentRow.params || '无' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="结果">
          <pre class="detail-pre">{{ currentRow.result || '-' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentRow.errorMsg" label="错误">
          <span class="text-danger">{{ currentRow.errorMsg }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </PageCard>
</template>

<script setup>
import { ref } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import { usePageTable } from '@/composables/usePageTable'
import { getJobLogList } from '@/api/infra'
import { formatDateTime } from '@/utils/format'

const detailVisible = ref(false)
const currentRow = ref(null)

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  (params) => getJobLogList({
    ...params,
    jobId: params.jobId || undefined,
    status: params.status === '' || params.status === undefined ? undefined : params.status
  }),
  { jobId: '', handlerName: '', status: '' }
)

function openDetail(row) {
  currentRow.value = row
  detailVisible.value = true
}
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
.detail-pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}
.text-danger {
  color: var(--el-color-danger);
}
</style>
