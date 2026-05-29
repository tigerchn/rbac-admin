<template>
  <PageCard title="登录日志" description="记录用户登录成功与失败行为，便于安全审计">
    <template #extra>
      <el-button :icon="Refresh" @click="getList">刷新</el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="用户名">
        <el-input v-model="queryParams.username" placeholder="登录用户名" clearable />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
          <el-option label="成功" :value="1" />
          <el-option label="失败" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <StatusTag :value="row.status" active-label="成功" inactive-label="失败" />
        </template>
      </el-table-column>
      <el-table-column prop="message" label="说明" min-width="160" show-overflow-tooltip />
      <el-table-column prop="ip" label="IP" width="140" />
      <el-table-column prop="createdAt" label="登录时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && tableData.length === 0" description="暂无登录日志" />

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-drawer v-model="detailVisible" title="登录日志详情" size="480px">
      <el-descriptions v-if="currentRow" :column="1" border>
        <el-descriptions-item label="用户名">{{ currentRow.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户 ID">{{ currentRow.userId ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <StatusTag :value="currentRow.status" active-label="成功" inactive-label="失败" />
        </el-descriptions-item>
        <el-descriptions-item label="说明">{{ currentRow.message || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IP">{{ currentRow.ip || '-' }}</el-descriptions-item>
        <el-descriptions-item label="登录时间">{{ formatDateTime(currentRow.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="User-Agent">
          <pre class="detail-pre">{{ currentRow.userAgent || '-' }}</pre>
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
import { getLoginLogList } from '@/api/infra'
import { formatDateTime } from '@/utils/format'

const detailVisible = ref(false)
const currentRow = ref(null)

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  getLoginLogList,
  { username: '', status: undefined }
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
</style>
