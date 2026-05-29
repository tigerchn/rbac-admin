<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <Sidebar :collapse="isCollapse" />
    </el-aside>

    <el-container>
      <el-header class="layout-header">
        <Navbar :collapse="isCollapse" @toggle="isCollapse = !isCollapse" />
      </el-header>

      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref } from 'vue'
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'

const isCollapse = ref(false)
</script>

<style scoped>
.layout-container {
  height: 100vh;
}
.layout-aside {
  background-color: var(--app-sidebar-bg);
  transition: width 0.3s;
  overflow: hidden;
}
.layout-header {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  padding: 0;
  height: 50px;
  display: flex;
  align-items: center;
}
.layout-main {
  background: var(--app-bg-color);
  padding: 16px;
}
</style>
