<template>
  <!-- 只有一个子菜单且父级无标题时，直接展示子菜单 -->
  <el-menu-item v-if="onlyOneChild" :index="resolvePath(onlyOneChild.path, onlyOneChildBase)">
    <el-icon v-if="onlyOneChild.meta?.icon">
      <component :is="onlyOneChild.meta.icon" />
    </el-icon>
    <span>{{ onlyOneChild.meta?.title }}</span>
  </el-menu-item>

  <el-sub-menu v-else-if="hasChildren" :index="resolvePath(item.path)">
    <template #title>
      <el-icon v-if="item.meta?.icon">
        <component :is="item.meta.icon" />
      </el-icon>
      <span>{{ item.meta?.title }}</span>
    </template>
    <SidebarItem
      v-for="child in visibleChildren"
      :key="child.path"
      :item="child"
      :base-path="resolvePath(item.path)"
    />
  </el-sub-menu>

  <el-menu-item v-else :index="resolvePath(item.path)">
    <el-icon v-if="item.meta?.icon">
      <component :is="item.meta.icon" />
    </el-icon>
    <span>{{ item.meta?.title }}</span>
  </el-menu-item>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: { type: Object, required: true },
  basePath: { type: String, default: '' }
})

const visibleChildren = computed(() => {
  return (props.item.children || []).filter(c => !c.meta?.hidden)
})

const hasChildren = computed(() => visibleChildren.value.length > 0)

const onlyOneChild = computed(() => {
  if (visibleChildren.value.length === 1 && !props.item.meta?.title) {
    return visibleChildren.value[0]
  }
  return null
})

const onlyOneChildBase = computed(() => resolvePath(props.item.path))

function resolvePath(routePath, base = props.basePath) {
  if (!routePath) return base || '/'
  if (routePath.startsWith('/')) return routePath
  const prefix = base || ''
  return `${prefix}/${routePath}`.replace(/\/+/g, '/')
}
</script>
