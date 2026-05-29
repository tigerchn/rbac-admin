<template>
  <PageCard title="角色管理" description="管理系统角色与菜单权限分配">
    <template #extra>
      <el-button v-permission="['system:role:add']" type="primary" @click="openCreate('新增角色')">
        新增角色
      </el-button>
    </template>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="角色名称" />
      <el-table-column prop="code" label="角色标识" />
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <StatusTag :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="['system:role:edit']" type="primary" link @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button v-permission="['system:role:assign']" type="warning" link @click="handleAssign(row)">
            分配权限
          </el-button>
          <el-button v-permission="['system:role:delete']" type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="角色标识" prop="code">
          <el-input v-model="form.code" :disabled="!!form.id" placeholder="如 admin、editor" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="assignVisible" title="分配权限" width="500px">
      <el-tree
        ref="treeRef"
        :data="menuTree"
        show-checkbox
        node-key="id"
        :props="{ label: 'title', children: 'children' }"
        :default-checked-keys="checkedMenuIds"
        default-expand-all
      />
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" :loading="assignLoading" @click="submitAssign">确定</el-button>
      </template>
    </el-dialog>
  </PageCard>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import StatusTag from '@/components/StatusTag.vue'
import { usePageTable } from '@/composables/usePageTable'
import { useFormDialog } from '@/composables/useFormDialog'
import { confirmDelete } from '@/utils/confirm'
import { getRoleList, createRole, updateRole, deleteRole, assignRoleMenus, getRoleMenuIds } from '@/api/role'
import { getMenuTree } from '@/api/menu'

const assignVisible = ref(false)
const assignLoading = ref(false)
const treeRef = ref(null)
const menuTree = ref([])
const checkedMenuIds = ref([])
const currentRoleId = ref(null)

const defaultForm = { id: null, name: '', code: '', description: '', status: 1 }

const { loading, tableData, total, queryParams, getList } = usePageTable(getRoleList)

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
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

function handleEdit(row) {
  openEdit('编辑角色', row)
}

async function handleDelete(row) {
  await confirmDelete(`确认删除角色「${row.name}」？`, () => deleteRole(row.id))
  getList()
}

async function handleSubmit() {
  const ok = await submit(async (data) => {
    if (data.id) {
      await updateRole(data.id, data)
    } else {
      await createRole(data)
    }
  })
  if (ok) getList()
}

async function handleAssign(row) {
  currentRoleId.value = row.id
  menuTree.value = await getMenuTree()
  checkedMenuIds.value = await getRoleMenuIds(row.id)
  assignVisible.value = true
  await nextTick()
  treeRef.value?.setCheckedKeys(checkedMenuIds.value)
}

async function submitAssign() {
  assignLoading.value = true
  try {
    const checkedKeys = treeRef.value.getCheckedKeys()
    const halfCheckedKeys = treeRef.value.getHalfCheckedKeys()
    const menuIds = [...checkedKeys, ...halfCheckedKeys]
    await assignRoleMenus(currentRoleId.value, { menuIds })
    ElMessage.success('权限分配成功')
    assignVisible.value = false
  } finally {
    assignLoading.value = false
  }
}
</script>
