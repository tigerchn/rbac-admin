<template>
  <PageCard title="首页" description="工作台概览">
    <el-row :gutter="16">
      <el-col :span="8">
        <el-card shadow="never" class="stat-card">
          <div class="stat-label">当前用户</div>
          <div class="stat-value">{{ userStore.userInfo.nickname || userStore.userInfo.username || '-' }}</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="stat-card">
          <div class="stat-label">角色</div>
          <div class="stat-value">{{ userStore.roles.join(', ') || '无' }}</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="stat-card">
          <div class="stat-label">权限数量</div>
          <div class="stat-value">{{ userStore.permissions.length }}</div>
        </el-card>
      </el-col>
    </el-row>
  </PageCard>
</template>

<script setup>
import { useUserStore } from '@/stores/user'
import PageCard from '@/components/PageCard.vue'

const userStore = useUserStore()
</script>

<style scoped>
.stat-card {
  margin-bottom: 16px;
}
.stat-label {
  color: #909399;
  font-size: 13px;
}
.stat-value {
  margin-top: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}
</style>
