<template>
  <PageCard title="菜单管理" description="管理系统菜单、路由与按钮权限">
    <template #extra>
      <el-button v-permission="['system:menu:add']" type="primary" @click="handleAdd()">
        新增菜单
      </el-button>
    </template>

    <el-table
      v-loading="loading"
      :data="tableData"
      row-key="id"
      border
      default-expand-all
      :tree-props="{ children: 'children' }"
    >
      <el-table-column prop="title" label="菜单名称" width="200" />
      <el-table-column prop="icon" label="图标" width="80" />
      <el-table-column prop="path" label="路由路径" />
      <el-table-column prop="component" label="组件路径" />
      <el-table-column prop="permission" label="权限标识" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column prop="type" label="类型" width="80">
        <template #default="{ row }">
          <el-tag>{{ typeMap[row.type] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="['system:menu:add']" type="primary" link @click="handleAdd(row)">
            新增
          </el-button>
          <el-button v-permission="['system:menu:edit']" type="primary" link @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button v-permission="['system:menu:delete']" type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="上级菜单" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="menuTreeOptions"
            :props="{ label: 'title', value: 'id', children: 'children' }"
            check-strictly
            placeholder="顶级菜单"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">目录</el-radio>
            <el-radio :value="2">菜单</el-radio>
            <el-radio :value="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item v-if="form.type !== 3" label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="/module/page" />
        </el-form-item>
        <el-form-item v-if="form.type === 2" label="组件路径" prop="component">
          <el-input v-model="form.component" placeholder="module/page/index" />
        </el-form-item>
        <el-form-item v-if="form.type !== 1" label="权限标识" prop="permission">
          <el-input v-model="form.permission" placeholder="module:resource:action" />
        </el-form-item>
        <el-form-item v-if="form.type !== 3" label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="User" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </PageCard>
</template>

<script setup>
import { ref } from 'vue'
import PageCard from '@/components/PageCard.vue'
import { useFormDialog } from '@/composables/useFormDialog'
import { confirmDelete } from '@/utils/confirm'
import { getMenuTree, createMenu, updateMenu, deleteMenu } from '@/api/menu'

const typeMap = { 1: '目录', 2: '菜单', 3: '按钮' }

const loading = ref(false)
const tableData = ref([])
const menuTreeOptions = ref([])

const defaultForm = {
  id: null,
  parentId: 0,
  type: 2,
  title: '',
  path: '',
  component: '',
  permission: '',
  icon: '',
  sort: 0
}

const {
  dialogVisible,
  dialogTitle,
  submitLoading,
  formRef,
  form,
  openCreate,
  openEdit,
  resetForm,
  submit
} = useFormDialog(defaultForm)

const formRules = {
  title: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }]
}

async function getList() {
  loading.value = true
  try {
    tableData.value = await getMenuTree()
    menuTreeOptions.value = [{ id: 0, title: '顶级菜单', children: tableData.value }]
  } finally {
    loading.value = false
  }
}

function handleAdd(parent) {
  openCreate('新增菜单')
  if (parent) form.parentId = parent.id
}

function handleEdit(row) {
  openEdit('编辑菜单', row)
}

async function handleDelete(row) {
  await confirmDelete(`确认删除菜单「${row.title}」？`, () => deleteMenu(row.id))
  getList()
}

async function handleSubmit() {
  const ok = await submit(async (data) => {
    if (data.id) {
      await updateMenu(data.id, data)
    } else {
      await createMenu(data)
    }
  })
  if (ok) getList()
}

getList()
</script>
