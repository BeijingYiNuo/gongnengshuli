# HR 招聘助手 — 纯前端原型系统

## 技术栈
- 纯 HTML/CSS/JS + Vite 多页面构建
- 数据存储: localStorage（key 前缀 `hr_`）
- 无后端依赖，完全前端运行

## 启动
```bash
npm install && npm run dev     # → http://localhost:5173
```

## 页面清单（7个HTML入口）
| 页面 | 文件 | 功能 |
|------|------|------|
| 工作台 | index.html | 仪表盘、今日面试、录用管道、实时时钟 |
| 简历管理 | resumes.html | 上传、AI评分、标签、审阅、回收站、批量操作、导出PDF |
| 简历审阅 | review.html | 待审队列、通过/待定/淘汰、自动跳转、审阅总结 |
| 面试管理 | interviews.html | 时间网格日历(30min粒度)、拖选时段、安排/编辑/导出邀请 |
| 面试辅助 | interview-assistant.html | 面试中工具 |
| 面试报告 | reports.html | 报告生成与查看 |
| 录用管理 | results.html | 录用管道看板 |

## 架构
- `src/js/core/` — storage.js (localStorage封装), event-bus.js
- `src/js/services/` — resume-service, interview-service, report-service, result-service, ai-service, demo-generator
- `src/js/components/` — calendar(时间网格), layout(侧边栏+顶栏), modal, data-table, status-badge 等14个组件
- `src/js/pages/` — 每个HTML页面对应一个page controller
- `src/js/models/` — resume, interview, report, result 数据模型
- `src/styles/` — variables.css (design tokens), components.css (共享), pages/ (页面专属)

## 关键状态流转
```
新简历 → 审阅(通过→待面试, 待定→待定, 淘汰→已拒绝→回收站)
待面试 → 安排面试 → 已面试 → 生成报告 → 录用审核 → Offer → 入职
```

## 数据在 localStorage 中的 key
- `hr_resumes` — 简历列表
- `hr_interviews` — 面试列表
- `hr_reports` — 报告列表
- `hr_results` — 录用结果列表
- `hr_initialized` — 是否已初始化演示数据
- `sidebar_collapsed` — 侧边栏折叠状态

## sessionStorage
- `review_queue` / `review_index` / `review_history` / `review_log` — 审阅进度
