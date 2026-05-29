<template>
  <PageCard title="操作日志" description="记录系统内增删改等关键操作，支持审计追溯">
    <template #extra>
      <el-button :icon="Refresh" @click="getList">刷新</el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="模块">
        <el-input v-model="queryParams.module" placeholder="如：用户管理" clearable />
      </el-form-item>
      <el-form-item label="用户名">
        <el-input v-model="queryParams.username" placeholder="操作用户" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="module" label="模块" width="120" />
      <el-table-column prop="action" label="操作" width="140" />
      <el-table-column prop="username" label="用户" width="120" />
      <el-table-column prop="ip" label="IP" width="140" />
      <el-table-column prop="responseCode" label="状态" width="90">
        <template #default="{ row }">
          <StatusTag
            :value="row.responseCode"
            :active-value="200"
            active-label="成功"
            inactive-label="失败"
          />
        </template>
      </el-table-column>
      <el-table-column prop="durationMs" label="耗时" width="100">
        <template #default="{ row }">{{ row.durationMs ?? '-' }} ms</template>
      </el-table-column>
      <el-table-column prop="createdAt" label="操作时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && tableData.length === 0" description="暂无操作日志" />

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-drawer v-model="detailVisible" title="操作日志详情" size="520px">
      <el-descriptions v-if="currentRow" :column="1" border>
        <el-descriptions-item label="模块">{{ currentRow.module || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作">{{ currentRow.action || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentRow.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IP">{{ currentRow.ip || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态码">{{ currentRow.responseCode ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentRow.durationMs ?? '-' }} ms</el-descriptions-item>
        <el-descriptions-item label="请求">{{ currentRow.requestMethod }} {{ currentRow.requestUrl }}</el-descriptions-item>
        <el-descriptions-item label="调用方法">{{ currentRow.method || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ formatDateTime(currentRow.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="请求参数">
          <pre class="detail-pre">{{ currentRow.requestParams || '无' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentRow.errorMsg" label="错误信息">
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
import StatusTag from '@/components/StatusTag.vue'
import { usePageTable } from '@/composables/usePageTable'
import { getOperateLogList } from '@/api/infra'
import { formatDateTime } from '@/utils/format'

const detailVisible = ref(false)
const currentRow = ref(null)

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  getOperateLogList,
  { module: '', username: '' }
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
  font-family: inherit;
  font-size: 13px;
}
.text-danger {
  color: #f56c6c;
}
</style>
