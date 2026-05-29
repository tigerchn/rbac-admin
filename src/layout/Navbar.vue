<template>
  <div class="navbar">
    <el-icon class="collapse-btn" @click="$emit('toggle')">
      <Fold v-if="!collapse" />
      <Expand v-else />
    </el-icon>

    <div class="navbar-right">
      <el-dropdown @command="handleCommand">
        <span class="user-info">
          {{ userStore.userInfo.nickname || userStore.userInfo.username || '用户' }}
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { resetAuthState } from '@/router/index'
import { Fold, Expand, ArrowDown } from '@element-plus/icons-vue'

defineProps({ collapse: Boolean })
defineEmits(['toggle'])

const router = useRouter()
const userStore = useUserStore()

async function handleCommand(command) {
  if (command === 'logout') {
    await userStore.logout()
    await resetAuthState()
    router.replace('/login')
  }
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 0 16px;
}
.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
}
.navbar-right {
  display: flex;
  align-items: center;
  height: 100%;
}
.navbar-right :deep(.el-dropdown) {
  display: flex;
  align-items: center;
  height: 100%;
}
.user-info {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 100%;
  line-height: 1;
  font-size: 14px;
  color: #606266;
}
</style>
