<template>
  <PageCard title="文件管理" description="私有附件需登录访问；公开附件返回永久 URL，可供小程序等场景长期使用">
    <template #extra>
      <el-button :icon="Refresh" @click="getList">刷新</el-button>
    </template>

    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="文件名">
        <el-input v-model="queryParams.name" placeholder="文件名称" clearable />
      </el-form-item>
      <el-form-item label="访问类型">
        <el-select v-model="queryParams.accessLevel" placeholder="全部" clearable style="width: 140px">
          <el-option
            v-for="item in FILE_ACCESS_OPTIONS"
            :key="item.value || 'all'"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <div v-permission="['infra:file:upload']" class="upload-row">
      <div class="upload-card">
        <div class="upload-card__title">私有附件</div>
        <div class="upload-card__desc">合同、文档等内部文件，经后端鉴权后访问</div>
        <el-upload
          drag
          :show-file-list="false"
          :http-request="handlePrivateUpload"
          :before-upload="beforePrivateUpload"
          multiple
        >
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="upload-text">拖拽或<em>点击上传</em></div>
          <template #tip>
            <div class="upload-tip">常见文档、图片等，单文件不超过 10MB</div>
          </template>
        </el-upload>
      </div>

      <div class="upload-card">
        <div class="upload-card__title">公开附件</div>
        <div class="upload-card__desc">商品图、文档等对外资源，上传后获得永久访问链接</div>
        <el-form-item label="业务目录" class="biz-dir-field">
          <el-select v-model="publicBizDir" placeholder="选择子目录" style="width: 100%">
            <el-option
              v-for="item in PUBLIC_BIZ_DIR_OPTIONS"
              :key="item.value || 'default'"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-upload
          drag
          :show-file-list="false"
          :http-request="handlePublicUpload"
          :before-upload="beforePublicUpload"
          multiple
        >
          <el-icon class="upload-icon upload-icon--public"><UploadFilled /></el-icon>
          <div class="upload-text">拖拽或<em>点击上传</em></div>
          <template #tip>
            <div class="upload-tip">支持图片、文档等常见格式，单文件不超过 10MB</div>
          </template>
        </el-upload>
      </div>
    </div>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="文件名" min-width="180" show-overflow-tooltip />
      <el-table-column label="访问类型" width="100">
        <template #default="{ row }">
          <el-tag :type="isPublicFile(row) ? 'success' : 'info'" effect="plain">
            {{ getAccessLevelLabel(row.accessLevel) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="文件类型" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ getFileTypeLabel(row.contentType) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="url" label="访问地址" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="url-text">{{ row.url || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="大小" width="100">
        <template #default="{ row }">{{ formatFileSize(row.size) }}</template>
      </el-table-column>
      <el-table-column prop="createdAt" label="上传时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <el-button v-if="isPublicFile(row)" type="primary" link @click="handleCopyUrl(row)">
            复制链接
          </el-button>
          <el-button type="primary" link @click="handleDownload(row)">下载</el-button>
          <el-button
            v-if="isPreviewable(row.contentType)"
            type="primary"
            link
            @click="handlePreview(row)"
          >
            预览
          </el-button>
          <el-button v-permission="['infra:file:delete']" type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && tableData.length === 0" description="暂无文件，请上传" />

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <el-dialog v-model="previewVisible" :title="previewTitle" width="720px" destroy-on-close>
      <div v-loading="previewLoading" class="preview-body">
        <img v-if="previewType === 'image' && previewUrl" :src="previewUrl" alt="preview" class="preview-image" />
        <iframe v-else-if="previewType === 'pdf' && previewUrl" :src="previewUrl" class="preview-frame" />
      </div>
    </el-dialog>
  </PageCard>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, UploadFilled } from '@element-plus/icons-vue'
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import { usePageTable } from '@/composables/usePageTable'
import { confirmDelete } from '@/utils/confirm'
import {
  getFileList,
  uploadPrivateFile,
  uploadPublicFile,
  deleteFile,
  downloadFileRow,
  previewFileRow
} from '@/api/infra'
import {
  FILE_ACCESS_OPTIONS,
  PUBLIC_BIZ_DIR_OPTIONS,
  PRIVATE_FILE_MAX_SIZE,
  PUBLIC_FILE_MAX_SIZE,
  isPublicFile,
  getAccessLevelLabel
} from '@/constants/file'
import { formatDateTime, formatFileSize, getFileTypeLabel } from '@/utils/format'

const publicBizDir = ref('')

const previewVisible = ref(false)
const previewLoading = ref(false)
const previewUrl = ref('')
const previewTitle = ref('')
const previewType = ref('')

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } = usePageTable(
  getFileList,
  { name: '', accessLevel: '' }
)

function beforePrivateUpload(file) {
  if (file.size > PRIVATE_FILE_MAX_SIZE) {
    ElMessage.error('私有附件大小不能超过 10MB')
    return false
  }
  return true
}

function beforePublicUpload(file) {
  if (file.size > PUBLIC_FILE_MAX_SIZE) {
    ElMessage.error('公开附件大小不能超过 10MB')
    return false
  }
  return true
}

async function handlePrivateUpload(options) {
  try {
    await uploadPrivateFile(options.file)
    ElMessage.success(`私有附件「${options.file.name}」上传成功`)
    getList()
  } catch {
    // 错误已在 axios 拦截器中提示
  }
}

async function handlePublicUpload(options) {
  try {
    const data = await uploadPublicFile(options.file, publicBizDir.value || undefined)
    ElMessage.success(`公开附件「${options.file.name}」上传成功`)
    if (data?.url) {
      ElMessage({
        type: 'info',
        message: '永久链接已生成，可在列表中复制',
        duration: 3000
      })
    }
    getList()
  } catch {
    // 错误已在 axios 拦截器中提示
  }
}

function handleDownload(row) {
  downloadFileRow(row)
}

async function handleCopyUrl(row) {
  const url = row.url || row.previewUrl
  if (!url) {
    ElMessage.warning('暂无访问地址')
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    ElMessage.success('链接已复制到剪贴板')
  } catch {
    const input = document.createElement('textarea')
    input.value = url
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    ElMessage.success('链接已复制到剪贴板')
  }
}

function isPreviewable(contentType) {
  return contentType?.startsWith('image/') || contentType?.includes('pdf')
}

async function handlePreview(row) {
  previewTitle.value = row.name
  previewType.value = row.contentType?.startsWith('image/') ? 'image' : 'pdf'
  previewVisible.value = true
  previewLoading.value = true
  revokePreviewUrl()
  try {
    previewUrl.value = await previewFileRow(row)
  } catch {
    previewVisible.value = false
    ElMessage.error('预览失败')
  } finally {
    previewLoading.value = false
  }
}

function revokePreviewUrl() {
  if (previewUrl.value && previewUrl.value.startsWith('blob:')) {
    window.URL.revokeObjectURL(previewUrl.value)
  }
  previewUrl.value = ''
}

async function handleDelete(row) {
  const typeLabel = isPublicFile(row) ? '公开附件' : '私有附件'
  await confirmDelete(`确认删除${typeLabel}「${row.name}」？`, () => deleteFile(row.id))
  getList()
}

onBeforeUnmount(revokePreviewUrl)
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
.upload-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}
.upload-card {
  padding: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  background: var(--el-fill-color-blank);
}
.upload-card__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--app-text-primary, #303133);
  margin-bottom: 4px;
}
.upload-card__desc {
  font-size: 13px;
  color: var(--app-text-secondary, #909399);
  margin-bottom: 12px;
}
.biz-dir-field {
  margin-bottom: 8px;
}
.biz-dir-field :deep(.el-form-item__label) {
  font-size: 13px;
}
.upload-icon {
  font-size: 48px;
  color: var(--app-primary-color);
}
.upload-icon--public {
  color: var(--el-color-success);
}
.upload-text {
  color: var(--app-text-regular);
}
.upload-text em {
  color: var(--app-primary-color);
  font-style: normal;
}
.upload-tip {
  color: var(--app-text-secondary);
}
.url-text {
  font-size: 12px;
  color: var(--app-text-secondary);
}
.preview-body {
  min-height: 320px;
}
.preview-image {
  display: block;
  max-width: 100%;
  margin: 0 auto;
}
.preview-frame {
  width: 100%;
  height: 520px;
  border: none;
}
@media (max-width: 960px) {
  .upload-row {
    grid-template-columns: 1fr;
  }
}
</style>
