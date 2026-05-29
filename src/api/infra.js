import request, { requestBlob } from './request'
import { ElMessage } from 'element-plus'

export function getOperateLogList(params) {
  return request({ url: '/infra/operate-logs', method: 'get', params })
}

export function getLoginLogList(params) {
  return request({ url: '/infra/login-logs', method: 'get', params })
}

export function getFileList(params) {
  return request({ url: '/infra/files', method: 'get', params })
}

export function uploadPrivateFile(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/infra/files/upload-private',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/** @deprecated 请使用 uploadPrivateFile */
export const uploadFile = uploadPrivateFile

/** 上传公开附件，bizDir 可选：product / banner / doc */
export function uploadPublicFile(file, bizDir) {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/infra/files/upload-public',
    method: 'post',
    data: formData,
    params: bizDir ? { bizDir } : undefined,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function deleteFile(id) {
  return request({ url: `/infra/files/${id}`, method: 'delete' })
}

export function getPrivateFilePreviewUrl(id) {
  return request({ url: `/infra/files/private/${id}/preview-url`, method: 'get' })
}

/** @deprecated 请使用 getPrivateFilePreviewUrl */
export const getFilePreviewUrl = getPrivateFilePreviewUrl

export function getConfigList() {
  return request({ url: '/infra/configs', method: 'get' })
}

export function updateConfig(key, data) {
  return request({ url: `/infra/configs/${encodeURIComponent(key)}`, method: 'put', data })
}

function isAbsoluteUrl(url) {
  return /^https?:\/\//i.test(url)
}

function resolveAccessUrl(row) {
  return row.previewUrl || row.url
}

export async function fetchFileBlob(url) {
  if (isAbsoluteUrl(url)) {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error('文件获取失败')
    }
    return response.blob()
  }
  return requestBlob({ url, method: 'get' })
}

export async function downloadFileByUrl(url, filename) {
  try {
    if (isAbsoluteUrl(url)) {
      const link = document.createElement('a')
      link.href = url
      link.download = filename || 'download'
      link.target = '_blank'
      link.rel = 'noopener'
      link.click()
      return
    }
    const blob = await fetchFileBlob(url)
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = filename || 'download'
    link.click()
    window.URL.revokeObjectURL(link.href)
  } catch {
    ElMessage.error('文件下载失败')
  }
}

export async function downloadFileRow(row) {
  const url = row.url || resolveAccessUrl(row)
  await downloadFileByUrl(url, row.name)
}

export async function previewFileRow(row) {
  const url = resolveAccessUrl(row)
  if (isAbsoluteUrl(url)) {
    return url
  }
  const blob = await fetchFileBlob(url)
  return window.URL.createObjectURL(blob)
}

export function getJobList(params) {
  return request({ url: '/infra/jobs', method: 'get', params })
}

export function getJobHandlers() {
  return request({ url: '/infra/jobs/handlers', method: 'get' })
}

export function createJob(data) {
  return request({ url: '/infra/jobs', method: 'post', data })
}

export function updateJob(id, data) {
  return request({ url: `/infra/jobs/${id}`, method: 'put', data })
}

export function deleteJob(id) {
  return request({ url: `/infra/jobs/${id}`, method: 'delete' })
}

export function updateJobStatus(id, status) {
  return request({ url: `/infra/jobs/${id}/status`, method: 'put', data: { status } })
}

export function triggerJob(id) {
  return request({ url: `/infra/jobs/${id}/trigger`, method: 'post' })
}

export function getJobLogList(params) {
  return request({ url: '/infra/job-logs', method: 'get', params })
}
