<template>
  <el-card class="page-card">
    <template v-if="title" #header>
      <div class="page-card__header">
        <div>
          <div class="page-card__title">{{ title }}</div>
          <div v-if="description" class="page-card__desc">{{ description }}</div>
        </div>
        <div v-if="$slots.extra" class="page-card__extra">
          <slot name="extra" />
        </div>
      </div>
    </template>
    <slot />
  </el-card>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' }
})
</script>

<style scoped>
.page-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.page-card__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.page-card__desc {
  margin-top: 4px;
  font-size: 13px;
  color: #909399;
}
.page-card__extra {
  flex-shrink: 0;
}
</style>
