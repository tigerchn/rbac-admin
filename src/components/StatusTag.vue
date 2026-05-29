<template>
  <el-tag :type="tagType">{{ label }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: [Number, Boolean, String], default: null },
  activeValue: { type: [Number, Boolean, String], default: 1 },
  activeLabel: { type: String, default: '启用' },
  inactiveLabel: { type: String, default: '禁用' },
  activeType: { type: String, default: 'success' },
  inactiveType: { type: String, default: 'danger' }
})

const isActive = computed(() => props.value === props.activeValue)

const tagType = computed(() => (isActive.value ? props.activeType : props.inactiveType))
const label = computed(() => (isActive.value ? props.activeLabel : props.inactiveLabel))
</script>
