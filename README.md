# Admin Scaffold

Vue 3 + Vite + Element Plus + Pinia + Vue Router 企业级后台脚手架。内置登录鉴权、RBAC 动态菜单、按钮级权限与基础设施模块，可作为多项目快速启动模板。

默认配套后端：`rbac-server-parent`（Spring Boot，端口 8080）。

---

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | Vue 3（Composition API + `<script setup>`） |
| 构建 | Vite 6 |
| UI | Element Plus + @element-plus/icons-vue |
| 状态 | Pinia |
| 路由 | Vue Router 4（动态路由） |
| HTTP | Axios |

---

## 快速开始

```bash
cd rbac-admin
cp .env.example .env.development   # 按需修改
npm install
npm run dev
```

浏览器访问 `http://localhost:5173`，默认账号见后端 `schema.sql`（如 `admin / 123456`）。

### 打包

```bash
npm run build
```

产物在 `dist/`。生产环境需由 Nginx 等将 `/api` 反向代理到后端。

---

## 环境变量

复制 `.env.example` 为 `.env.development` / `.env.production`：

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `VITE_APP_BASE_API` | 前端请求前缀 | `/api` |
| `VITE_API_PROXY_TARGET` | 开发环境代理目标（后端地址） | `http://localhost:8080` |
| `VITE_DEV_PORT` | 开发服务端口 | `5173` |
| `VITE_APP_TITLE` | 应用名称（标题、侧边栏、登录页） | `管理后台` |
| `VITE_APP_DESCRIPTION` | 登录页副标题 | `企业级后台管理系统` |
| `VITE_APP_SHORT_NAME` | 侧边栏折叠简称 | `管` |
| `VITE_APP_TOKEN_KEY` | localStorage Token 键名 | `admin_token` |
| `VITE_APP_SUPER_ROLE` | 超级管理员角色 code（拥有全部权限） | `admin` |
| `VITE_APP_TIMEOUT` | 请求超时（毫秒，可选） | `15000` |
| `VITE_APP_SUCCESS_CODE` | 接口成功状态码（可选） | `200` |

---

## 目录结构

```
src/
├── api/              # 接口层，按业务模块拆分（user.js、role.js …）
│   └── request.js    # Axios 实例、Token 注入、统一响应解包
├── components/       # 通用 UI 组件
│   ├── PageCard.vue      # 页面标题卡片（title / description / #extra）
│   ├── Pagination.vue    # 分页（v-model:page / v-model:limit）
│   └── StatusTag.vue     # 启用/禁用、成功/失败标签
├── composables/      # 可复用组合式逻辑
│   ├── usePageTable.js   # 分页列表（loading、查询、重置）
│   └── useFormDialog.js  # 新增/编辑弹窗
├── config/
│   ├── app.js        # 品牌文案（读取 .env）
│   └── http.js       # HTTP 约定（baseURL、successCode …）
├── constants/        # 常量（auth、http、pagination）
├── directives/
│   └── permission.js # v-permission 按钮权限指令
├── layout/           # 后台布局（侧边栏、顶栏、主区域）
├── router/
│   ├── index.js      # 路由守卫、动态路由加载
│   ├── routes.js     # 静态路由 + asyncRoutes 降级配置
│   ├── helpers.js    # homeRoute、notFoundRoute
│   └── reset.js      # 动态路由注册/清除
├── stores/
│   ├── user.js       # 登录态、用户信息、角色、权限列表
│   └── permission.js # 菜单转路由、侧边栏路由树
├── styles/
│   └── variables.css # 主题 CSS 变量
├── utils/            # auth、confirm、format、permission
└── views/            # 页面，路径与菜单 component 字段对应
    ├── login/
    ├── home/
    ├── error/
    ├── system/       # 系统管理
    └── infra/        # 基础设施
```

---

## 运行机制

### 登录与路由

```
登录 POST /auth/login → 存 Token
     ↓
路由守卫 → GET /auth/info（角色、权限）
     ↓
GET /auth/menus（菜单树）
     ↓
permission store 将菜单转为 Vue Router 路由 → router.addRoute
     ↓
侧边栏读取 permission.routes 渲染菜单
```

### 菜单与页面对应关系

后端菜单表字段（与 `sys_menu` 一致）：

| 字段 | 说明 |
|------|------|
| `type` | `1` 目录 · `2` 菜单（页面） · `3` 按钮（权限点，不生成路由） |
| `path` | 路由路径，如 `/order/list` |
| `component` | 目录填 `Layout` 或留空由后端转 Layout；菜单填 **相对 `views/` 的路径**，如 `order/list/index` |
| `permission` | 权限标识，如 `order:list` |
| `icon` | Element Plus 图标名，如 `List` |

前端通过 `import.meta.glob('@/views/**/*.vue')` 加载页面，**`component` 必须与磁盘路径一致**：

```
菜单 component = order/list/index
         ↓
文件路径     = src/views/order/list/index.vue
```

### 权限

- **菜单可见**：用户角色在 `role_menu` 中拥有对应菜单 ID
- **按钮可见**：`v-permission="['order:add']"`，权限来自 `/auth/info` 的 `permissions` 数组
- **超级管理员**：角色 code 等于 `VITE_APP_SUPER_ROLE`（默认 `admin`）时跳过按钮权限校验

### 接口约定

```json
{
  "code": 200,
  "message": "ok",
  "data": { }
}
```

- 请求头：`Authorization: Bearer {token}`
- 分页列表：`data: { list: [], total: 0 }`，查询参数 `page`、`limit`
- 401：自动清 Token 并跳转登录页

---

## 新增常规功能菜单（完整 checklist）

以新增 **「订单管理」** 为例：归属已有目录「业务管理」(`/business`)，页面路径 `/business/order`，标准 **分页列表 + 新增/编辑/删除**。

> **原则**：生产环境以 **后端菜单表 + 前端页面文件** 为主；`router/routes.js` 中的 `asyncRoutes` 仅作菜单接口失败时的降级，可按需同步。

### 一、后端（必做）

| 步骤 | 位置 | 说明 |
|------|------|------|
| 1 | 数据库 `sys_menu` | 插入目录（若无）、菜单、按钮权限记录 |
| 2 | `role_menu` | 给目标角色分配新菜单 ID |
| 3 | Controller / Service | 实现 REST 接口 |
| 4 | 权限注解（如有） | 与 `permission` 字段保持一致 |

**菜单 SQL 示例：**

```sql
-- 1. 目录（若已有则跳过）
INSERT INTO sys_menu (parent_id, type, title, path, component, permission, icon, sort, hidden, status)
VALUES (0, 1, '业务管理', '/business', '', '', 'Briefcase', 3, 0, 1);

-- 2. 菜单（页面）
INSERT INTO sys_menu (parent_id, type, title, path, component, permission, icon, sort, hidden, status)
VALUES ({business_id}, 2, '订单管理', '/business/order', 'business/order/index', 'order:list', 'List', 1, 0, 1);

-- 3. 按钮权限
INSERT INTO sys_menu (parent_id, type, title, path, component, permission, icon, sort, hidden, status)
VALUES
  ({order_menu_id}, 3, '新增订单', '', '', 'order:add',   '', 1, 0, 1),
  ({order_menu_id}, 3, '编辑订单', '', '', 'order:edit',  '', 2, 0, 1),
  ({order_menu_id}, 3, '删除订单', '', '', 'order:delete', '', 3, 0, 1);

-- 4. 角色授权
INSERT INTO sys_role_menu (role_id, menu_id) VALUES (1, {order_menu_id}), (1, {button_ids...});
```

**接口示例：**

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/business/orders?page=1&limit=10&orderNo=` | 分页列表 |
| POST | `/business/orders` | 新增 |
| PUT | `/business/orders/{id}` | 编辑 |
| DELETE | `/business/orders/{id}` | 删除 |

也可在 **系统管理 → 菜单管理** 界面维护菜单，再在 **角色管理 → 分配权限** 中勾选。

---

### 二、前端（必做）

| # | 改什么 | 文件/目录 | 说明 |
|---|--------|-----------|------|
| 1 | **页面组件** | `src/views/business/order/index.vue` | 路径必须与菜单 `component` 一致 |
| 2 | **API 模块** | `src/api/order.js` | 封装该模块所有接口 |

**无需修改即可生效的部分**（只要菜单 API 返回正确数据）：

- `router/index.js` — 守卫自动拉菜单、注册路由
- `stores/permission.js` — 自动 `glob` 加载 `views` 下 vue 文件
- `layout/Sidebar.vue` — 自动渲染 `permission.routes`

---

### 三、前端页面模板（分页 CRUD）

参考 `src/views/system/user/index.vue`：

```vue
<template>
  <PageCard title="订单管理" description="订单查询与维护">
    <template #extra>
      <el-button v-permission="['order:add']" type="primary" @click="openCreate('新增订单')">
        新增
      </el-button>
    </template>

    <!-- 搜索区 -->
    <el-form :inline="true" :model="queryParams" class="search-form" @submit.prevent="handleQuery">
      <el-form-item label="订单号">
        <el-input v-model="queryParams.orderNo" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格 -->
    <el-table v-loading="loading" :data="tableData" border stripe>
      <!-- columns ... -->
      <el-table-column label="操作" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="['order:edit']" type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button v-permission="['order:delete']" type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-model:page="queryParams.page"
      v-model:limit="queryParams.limit"
      :total="total"
      @pagination="getList"
    />

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" @close="resetForm">
      <!-- el-form ... -->
    </el-dialog>
  </PageCard>
</template>

<script setup>
import PageCard from '@/components/PageCard.vue'
import Pagination from '@/components/Pagination.vue'
import { usePageTable } from '@/composables/usePageTable'
import { useFormDialog } from '@/composables/useFormDialog'
import { confirmDelete } from '@/utils/confirm'
import { getOrderList, createOrder, updateOrder, deleteOrder } from '@/api/order'

const { loading, tableData, total, queryParams, getList, handleQuery, resetQuery } =
  usePageTable(getOrderList, { orderNo: '' })

const { dialogVisible, dialogTitle, submitLoading, formRef, form, openCreate, openEdit, resetForm, submit } =
  useFormDialog({ id: null, orderNo: '', amount: 0 })

async function handleDelete(row) {
  await confirmDelete(`确认删除订单「${row.orderNo}」？`, () => deleteOrder(row.id))
  getList()
}

async function handleSubmit() {
  const ok = await submit(async (data) => {
    data.id ? await updateOrder(data.id, data) : await createOrder(data)
  })
  if (ok) getList()
}
</script>
```

**API 文件** `src/api/order.js`：

```js
import request from './request'

export function getOrderList(params) {
  return request({ url: '/business/orders', method: 'get', params })
}

export function createOrder(data) {
  return request({ url: '/business/orders', method: 'post', data })
}

export function updateOrder(id, data) {
  return request({ url: `/business/orders/${id}`, method: 'put', data })
}

export function deleteOrder(id) {
  return request({ url: `/business/orders/${id}`, method: 'delete' })
}
```

---

### 四、前端（可选）

| # | 改什么 | 文件 | 何时需要 |
|---|--------|------|----------|
| 1 | 静态降级路由 | `src/router/routes.js` → `asyncRoutes` | 后端菜单接口不可用时的本地兜底；或本地开发不连库 |
| 2 | 首页快捷入口 | `src/views/home/index.vue` | 需要在首页添加入口时 |
| 3 | 新模块 API 聚合 | `src/api/index.js`（若创建） | 团队约定统一导出时 |

`asyncRoutes` 追加示例：

```js
{
  path: '/business',
  name: 'LayoutBusiness',
  component: () => import('@/layout/index.vue'),
  redirect: '/business/order',
  meta: { title: '业务管理', icon: 'Briefcase', roles: ['admin'] },
  children: [
    {
      path: 'order',
      name: 'BusinessOrder',
      component: () => import('@/views/business/order/index.vue'),
      meta: { title: '订单管理', icon: 'List', roles: ['admin'] }
    }
  ]
}
```

---

### 五、权限标识命名建议

```
{模块}:{资源}:{操作}

示例：
  order:list      菜单/列表访问（挂在 type=2 菜单上）
  order:add       新增按钮
  order:edit      编辑按钮
  order:delete    删除按钮
  order:export    导出按钮（按需增加 type=3 记录）
```

页面中使用：

```vue
<el-button v-permission="['order:add']">新增</el-button>
```

---

### 六、不同页面类型对照

| 类型 | 参考页面 | composable | 说明 |
|------|----------|------------|------|
| 分页 CRUD | `system/user/index.vue` | `usePageTable` + `useFormDialog` | 最常见 |
| 分页只读 | `infra/operate-log/index.vue` | `usePageTable` | 日志、审计类 |
| 树形表格 | `system/menu/index.vue` | 自行 `getMenuTree` | 菜单、分类 |
| 无分页 CRUD | `infra/config/index.vue` | `useFormDialog` | 全量列表 + 前端过滤 |
| 文件上传 | `infra/file/index.vue` | `usePageTable` + 自定义 upload | 含 Blob 下载 |

---

### 七、新增菜单后验证

1. 重新登录（或清 `localStorage` 中 `VITE_APP_TOKEN_KEY` 对应项）刷新权限
2. 侧边栏出现新菜单，点击能打开页面
3. DevTools → Network 确认列表接口发出且返回 `{ list, total }`
4. 用无权限角色登录，确认按钮被 `v-permission` 隐藏
5. 在 **角色管理 → 分配权限** 中勾选新菜单后，对应角色可见

---

## 常见问题

### 菜单有了但点击空白 / 404

- 检查 `component` 是否与 `src/views/` 下路径一致（区分大小写）
- 控制台是否有 `[路由] 未找到页面组件` 报错

### 页面打开了但不请求接口

- 确认 `onMounted` / `usePageTable` 已触发 `getList`
- 确认 `.env` 中 `VITE_APP_BASE_API` 与 `vite.config.js` 代理一致

### 按钮权限不生效

- 确认后端 `/auth/info` 返回的 `permissions` 包含对应标识
- 确认菜单表 type=3 的按钮记录已分配给角色
- 超级管理员角色不受 `v-permission` 限制

### 切换账号后菜单错乱

- 退出登录会清除动态路由；若异常，手动清 Token 后重新登录

---

## 开发代理说明

开发环境下，请求 `/api/xxx` 会被 Vite 代理到 `VITE_API_PROXY_TARGET`，并去掉 `/api` 前缀：

```
浏览器  GET /api/system/users
   ↓
代理    GET http://localhost:8080/system/users
```

生产环境需在 Nginx 中配置同等规则，或将 `VITE_APP_BASE_API` 设为后端完整地址。

---

## 相关项目

| 项目 | 说明 |
|------|------|
| `rbac-server-parent/` | Spring Boot 后端，菜单/权限/用户 API |
| `rbac-server-parent/sql-script/schema.sql` | 数据库初始化与菜单种子数据 |

---

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run preview` | 预览构建产物 |
