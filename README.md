# HR 招聘助手系统

一个功能完整的HR招聘管理系统，包含简历管理、面试安排、面试辅助、反馈报告等功能模块。

## 功能特性

- 📋 **工作台** - 今日工作流概览，统计数据和快捷操作
- 📄 **简历管理** - 简历上传、筛选、查看详情
- 📅 **面试安排** - 日程管理，面试状态追踪
- 🎯 **面试助手** - 实时问题引导，评分记录
- 📝 **反馈报告** - 面试评价和报告生成
- 📊 **招聘结果** - Offer管理和入职跟踪

## 技术栈

- 原生 JavaScript (ES6+)
- Vite 构建工具
- CSS3 (CSS Variables, Grid, Flexbox)
- LocalStorage 数据存储

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
├── src/
│   ├── js/
│   │   ├── components/    # UI组件
│   │   ├── core/         # 核心模块
│   │   ├── models/       # 数据模型
│   │   ├── pages/        # 页面逻辑
│   │   ├── services/     # 业务服务
│   │   └── utils/        # 工具函数
│   └── styles/           # 样式文件
├── dist/                 # 构建输出
├── index.html            # 首页
└── vite.config.js        # Vite配置
```

## 页面说明

| 页面 | 文件 | 说明 |
|------|------|------|
| 工作台 | index.html | 招聘流程概览 |
| 简历库 | resumes.html | 简历管理 |
| 面试安排 | interviews.html | 面试日程管理 |
| 面试助手 | interview-assistant.html | 实时面试辅助 |
| 反馈报告 | reports.html | 面试评价报告 |
| 招聘结果 | results.html | Offer & 入职管理 |

## 开发说明

- 使用 LocalStorage 存储演示数据
- 首次访问会自动初始化演示数据
- 支持响应式布局
- 支持侧边栏收起/展开

## License

MIT
