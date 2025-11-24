# 招聘管理系统

一个基于 Vue3 + Vite + JSON Server 的全栈招聘管理平台，支持招聘方、应聘方和管理员三种角色。

## 🚀 功能特性

### 候选人端
- 🔍 职位浏览与搜索
- 📋 职位详情查看
- 📝 在线申请职位
- 📊 申请状态跟踪
- 👤 个人资料管理
- 📱 个人仪表板

### 招聘方端
- 🏢 职位发布与管理
- 📨 简历接收与筛选
- 📊 申请处理与状态更新
- 👥 候选人管理
- 📈 招聘数据统计

### 管理员端
- 🔧 系统管理
- 👥 用户管理
- 📊 数据统计与分析
- ⚙️ 系统配置

## 🛠️ 技术栈

- **前端框架**: Vue 3 + Composition API
- **构建工具**: Vite
- **路由管理**: Vue Router 4
- **状态管理**: Pinia
- **UI组件**: 原生CSS + 自定义组件
- **后端服务**: JSON Server
- **数据存储**: JSON文件数据库
- **包管理器**: pnpm

## 📦 项目结构

```
vite-project/
├── public/                 # 静态资源
├── src/
│   ├── assets/            # 样式资源
│   ├── components/        # 公共组件
│   │   └── layout/        # 布局组件
│   ├── composables/       # 组合式函数
│   ├── router/            # 路由配置
│   ├── services/          # API服务
│   ├── stores/            # 状态管理
│   ├── utils/             # 工具函数
│   ├── views/             # 页面组件
│   ├── App.vue            # 根组件
│   └── main.js            # 入口文件
├── db.json                # 数据库文件
├── simple-server.cjs      # JSON Server配置文件
└── vite.config.js         # Vite配置
```

## 🚦 快速开始

### 环境要求
- Node.js >= 16.0.0
- pnpm >= 7.0.0

### 安装依赖
```bash
pnpm install
```

### 启动开发服务器
```bash
# 启动前端开发服务器
pnpm dev

# 启动后端API服务器
node simple-server.cjs
```

### 构建生产版本
```bash
pnpm build
```

## 🔌 API接口

系统使用JSON Server提供RESTful API，主要接口包括：

- `GET /users` - 获取用户列表
- `POST /users` - 创建用户
- `GET /jobs` - 获取职位列表
- `POST /jobs` - 发布职位
- `GET /applications` - 获取申请列表
- `POST /applications` - 提交申请

## 🔐 权限系统

系统实现了基于角色的权限控制：

- **候选人 (candidate)**: 浏览职位、申请职位、管理个人申请
- **招聘方 (employer)**: 发布职位、管理职位、处理申请
- **管理员 (admin)**: 系统管理、用户管理、数据统计

## 📊 数据模型

### 用户模型
```json
{
  "id": "用户ID",
  "username": "用户名",
  "email": "邮箱",
  "role": "角色(candidate/employer/admin)",
  "profile": "个人资料"
}
```

### 职位模型
```json
{
  "id": "职位ID",
  "title": "职位标题",
  "description": "职位描述",
  "requirements": "职位要求",
  "salary": "薪资范围",
  "location": "工作地点",
  "type": "工作类型",
  "employerId": "招聘方ID",
  "status": "状态"
}
```

### 申请模型
```json
{
  "id": "申请ID",
  "jobId": "职位ID",
  "candidateId": "候选人ID",
  "status": "申请状态",
  "coverLetter": "求职信",
  "appliedAt": "申请时间"
}
```

## 🎨 界面预览

系统采用现代化的界面设计，包含：
- 响应式布局，适配移动端
- 清晰的导航结构
- 直观的用户界面
- 友好的交互体验

## 🔧 开发指南

### 添加新页面
1. 在 `src/views/` 目录下创建新的Vue组件
2. 在 `src/router/index.js` 中添加路由配置
3. 根据需要添加权限验证逻辑

### 添加新API
1. 在 `src/services/api.js` 中添加API函数
2. 在相应的store中添加状态管理逻辑
3. 在组件中调用API函数

### 权限管理
使用 `src/utils/permissions.js` 中的权限工具函数：
```javascript
import { hasPermission } from '@/utils/permissions'

if (hasPermission('employer')) {
  // 执行招聘方权限操作
}
```

## 📝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 🐛 问题反馈

如有问题或建议，请在GitHub Issues中提交。

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

---

⭐ 如果这个项目对你有帮助，请给个Star支持一下！
