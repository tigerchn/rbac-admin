<template>
  <div class="sidebar">
    <div class="sidebar-logo">
      <span v-if="!collapse">{{ appTitle }}</span>
      <span v-else>{{ appShortName }}</span>
    </div>

    <el-menu
      :default-active="activeMenu"
      :collapse="collapse"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      :unique-opened="true"
      router
    >
      <SidebarItem
        v-for="route in menuRoutes"
        :key="route.path"
        :item="route"
      />
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissionStore } from '@/stores/permission'
import SidebarItem from './SidebarItem.vue'
import { appTitle, appShortName } from '@/config/app'

defineProps({ collapse: Boolean })

const route = useRoute()
const permissionStore = usePermissionStore()

const activeMenu = computed(() => route.path)

const menuRoutes = computed(() => {
  return permissionStore.routes.filter(route => {
    if (route.meta?.hidden || route.path === '/login' || route.path === '/404') {
      return false
    }
    if (route.path.includes('pathMatch')) {
      return false
    }
    return true
  })
})
</script>

<style scoped>
.sidebar-logo {
  height: 50px;
  line-height: 50px;
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  background: var(--app-sidebar-logo-bg);
}
</style>
