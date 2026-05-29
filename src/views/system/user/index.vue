<template>
  <PageCard title="用户管理" description="管理系统用户账号与角色分配">
    <template #extra>
      <el-button v-permission="['system:user:add']" type="primary" @click="openCreate('新增用户')">
        新增用户
      </el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="用户名">
        <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <StatusTag :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="['system:user:edit']" type="primary" link @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button v-permission="['system:user:delete']" type="danger" link @click="handleDelete(row)">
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
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item v-if="!form.id" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="roleIds">
          <el-select v-model="form.roleIds" multiple placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleOptions"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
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
  </PageCard>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import StatusTag from '@/components/StatusTag.vue'
import { usePageTable } from '@/composables/usePageTable'
import { useFormDialog } from '@/composables/useFormDialog'
import { confirmDelete } from '@/utils/confirm'
import { getUserList, createUser, updateUser, deleteUser } from '@/api/user'
import { getRoleList } from '@/api/role'

const roleOptions = ref([])

const defaultForm = {
  id: null,
  username: '',
  nickname: '',
  email: '',
  password: '',
  roleIds: [],
  status: 1
}

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  getUserList,
  { username: '' }
)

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

const formRules = computed(() => ({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  ...(form.id ? {} : { password: [{ required: true, message: '请输入密码', trigger: 'blur' }] })
}))

function handleEdit(row) {
  openEdit('编辑用户', {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    email: row.email,
    roleIds: row.roleIds || [],
    status: row.status
  })
}

async function handleDelete(row) {
  await confirmDelete(`确认删除用户「${row.username}」？`, () => deleteUser(row.id))
  getList()
}

async function handleSubmit() {
  const ok = await submit(async (data) => {
    if (data.id) {
      await updateUser(data.id, data)
    } else {
      await createUser(data)
    }
  })
  if (ok) getList()
}

async function loadRoles() {
  const data = await getRoleList({ page: 1, limit: 100 })
  roleOptions.value = data.list
}

onMounted(loadRoles)
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
</style>
