import { Storage } from './core/storage.js';

// Pre-built demo IDs for cross-referencing
const R = {
  zhang: 'demo-resume-001',
  li: 'demo-resume-002',
  wang: 'demo-resume-003',
  zhao: 'demo-resume-004',
  chen: 'demo-resume-005',
};

const I = {
  zhang: 'demo-interview-001',
  li: 'demo-interview-002',
  wang: 'demo-interview-003',
  zhao: 'demo-interview-004',
};

const REP = {
  wang: 'demo-report-001',
  zhao: 'demo-report-002',
};

const RES = {
  wang: 'demo-result-001',
  zhao: 'demo-result-002',
  chen: 'demo-result-003',
};

function seedDemoData() {
  const resumes = [
    {
      id: R.zhang, name: '张三', email: 'zhangsan@example.com', phone: '13800001001',
      position: '前端开发工程师', fileName: '张三-前端开发工程师.pdf',
      skills: ['JavaScript', 'React', 'Vue.js', 'TypeScript', 'CSS'],
      education: [
        { school: '浙江大学', degree: '本科', major: '软件工程', startYear: 2018, endYear: 2022 },
      ],
      experience: [
        { company: 'ABC科技有限公司', title: '前端开发工程师', startDate: '2022-07', endDate: '2025-03', description: '负责公司核心产品的前端架构设计与开发，主导了从 jQuery 到 React 的技术栈迁移，使用 TypeScript 重构了核心模块。' },
        { company: 'DEF信息技术', title: '前端实习生', startDate: '2021-07', endDate: '2022-06', description: '参与内部管理系统前端开发，使用 Vue.js 和 Element UI。' },
      ],
      summary: '3年前端开发经验，熟练掌握 React 和 Vue 生态，有大型项目架构经验。沟通能力强，善于团队协作。',
      status: 'new', source: 'job-board', notes: '简历来自 Boss 直聘，主动投递。技术栈匹配度较高。',
      createdAt: '2026-05-04T08:00:00.000Z', updatedAt: '2026-05-04T08:00:00.000Z',
    },
    {
      id: R.li, name: '李四', email: 'lisi@example.com', phone: '13800001002',
      position: 'Java后端开发工程师', fileName: '李四-Java后端.pdf',
      skills: ['Java', 'Spring Boot', '微服务', 'MySQL', 'Redis', 'Kafka'],
      education: [
        { school: '华中科技大学', degree: '硕士', major: '计算机科学与技术', startYear: 2017, endYear: 2020 },
        { school: '武汉大学', degree: '本科', major: '软件工程', startYear: 2013, endYear: 2017 },
      ],
      experience: [
        { company: 'GHI金融科技', title: '高级Java开发', startDate: '2020-04', endDate: '2025-12', description: '负责交易系统后端开发，设计并实现了高并发订单处理模块，日均处理100万+交易。主导微服务拆分项目。' },
        { company: 'JKL软件', title: 'Java开发', startDate: '2018-06', endDate: '2020-03', description: '参与企业ERP系统开发。' },
      ],
      summary: '5年Java开发经验，精通Spring Boot和微服务架构，有金融行业背景。硕士学历，理论基础扎实。',
      status: 'passed', source: 'headhunter', notes: '猎头推荐，期望薪资较高，但背景匹配。已电话沟通，态度积极。',
      createdAt: '2026-05-03T10:00:00.000Z', updatedAt: '2026-05-03T16:00:00.000Z',
    },
    {
      id: R.wang, name: '王五', email: 'wangwu@example.com', phone: '13800001003',
      position: '高级产品经理', fileName: '王五-产品经理.pdf',
      skills: ['产品规划', '需求分析', '数据分析', 'Axure RP', 'SaaS', '敏捷管理'],
      education: [
        { school: '北京大学', degree: '硕士', major: '工商管理', startYear: 2014, endYear: 2017 },
        { school: '复旦大学', degree: '本科', major: '信息管理', startYear: 2010, endYear: 2014 },
      ],
      experience: [
        { company: 'MNO SaaS科技', title: '高级产品经理', startDate: '2020-03', endDate: '2026-01', description: '负责B端SaaS产品从0到1的规划和落地，产品年营收增长300%。管理5人产品团队。' },
        { company: 'PQR互联网', title: '产品经理', startDate: '2017-07', endDate: '2020-02', description: '负责C端电商产品线，DAU从50万提升至200万。' },
      ],
      summary: '7年产品经验，擅长B端SaaS产品，有创业公司从0到1经历。MBA背景，商业sense好。',
      status: 'interviewed', source: 'referral', notes: '内部推荐，已完成二面，面试反馈积极。',
      createdAt: '2026-04-25T09:00:00.000Z', updatedAt: '2026-05-03T18:00:00.000Z',
    },
    {
      id: R.zhao, name: '赵六', email: 'zhaoliu@example.com', phone: '13800001004',
      position: 'UI/UX设计师', fileName: '赵六-UI设计师.pdf',
      skills: ['UI设计', 'UX研究', 'Figma', 'Sketch', '设计系统', '用户研究'],
      education: [
        { school: '中国美术学院', degree: '本科', major: '视觉传达设计', startYear: 2016, endYear: 2020 },
      ],
      experience: [
        { company: 'STU科技', title: '资深UI设计师', startDate: '2022-03', endDate: '2026-02', description: '主导设计系统搭建，负责核心产品的UI/UX设计。推动用户研究流程，将产品NPS提升20分。' },
        { company: 'VWX设计工作室', title: 'UI设计师', startDate: '2020-06', endDate: '2022-02', description: '参与多个客户项目的UI设计。' },
      ],
      summary: '4年UI/UX设计经验，有完整的设计系统搭建经验。作品集质量高，设计品味好。',
      status: 'offered', source: 'job-board', notes: '三面已过，已发Offer，等待候选人回复。期望薪资在预算范围内。',
      createdAt: '2026-04-20T10:00:00.000Z', updatedAt: '2026-04-29T15:00:00.000Z',
    },
    {
      id: R.chen, name: '陈七', email: 'chenqi@example.com', phone: '13800001005',
      position: '数据分析师', fileName: '陈七-数据分析.pdf',
      skills: ['Python', 'SQL', 'Tableau', 'Power BI', '数据建模', 'A/B测试'],
      education: [
        { school: '上海交通大学', degree: '硕士', major: '统计学', startYear: 2017, endYear: 2020 },
        { school: '南京大学', degree: '本科', major: '数学', startYear: 2013, endYear: 2017 },
      ],
      experience: [
        { company: 'YZA电商', title: '高级数据分析师', startDate: '2020-04', endDate: '2025-08', description: '搭建公司数据指标体系，主导用户画像和推荐算法优化项目，提升GMV 15%。' },
      ],
      summary: '5年数据分析经验，统计学硕士。精通Python和SQL，有电商行业背景。逻辑清晰，数据驱动思维。',
      status: 'accepted', source: 'internal', notes: '内部转岗，已确认入职。',
      createdAt: '2026-03-01T09:00:00.000Z', updatedAt: '2026-03-20T10:00:00.000Z',
    },
  ];

  const interviews = [
    {
      id: I.zhang, resumeId: R.zhang, candidateName: '张三', position: '前端开发工程师',
      type: 'onsite', round: 1, scheduledDate: '2026-05-04', startTime: '14:00', endTime: '15:00',
      duration: 60, interviewers: ['李经理', '王工'], location: '会议室 A301',
      status: 'in-progress',
      questions: [],
      scores: { technicalSkill: null, communication: null, experience: null, cultureFit: null, problemSolving: null },
      overallScore: null, strengths: [], weaknesses: [], notes: '',
      createdAt: '2026-05-02T14:00:00.000Z', updatedAt: '2026-05-04T14:00:00.000Z',
    },
    {
      id: I.li, resumeId: R.li, candidateName: '李四', position: 'Java后端开发工程师',
      type: 'video', round: 1, scheduledDate: '2026-05-05', startTime: '10:00', endTime: '11:00',
      duration: 60, interviewers: ['刘技术总监', '王架构师'], location: '腾讯会议：888-888-888',
      status: 'scheduled',
      questions: [],
      scores: { technicalSkill: null, communication: null, experience: null, cultureFit: null, problemSolving: null },
      overallScore: null, strengths: [], weaknesses: [], notes: '',
      createdAt: '2026-05-03T15:00:00.000Z', updatedAt: '2026-05-03T15:00:00.000Z',
    },
    {
      id: I.wang, resumeId: R.wang, candidateName: '王五', position: '高级产品经理',
      type: 'onsite', round: 2, scheduledDate: '2026-05-03', startTime: '09:30', endTime: '10:30',
      duration: 60, interviewers: ['张VP', '陈总监', '李经理'], location: '会议室 B201',
      status: 'completed',
      questions: [
        { id: 'q-001', category: 'experience', question: '请介绍你最引以为傲的项目及其成果。', answer: '主导了公司B端SaaS产品从0到1的全过程，6个月内从MVP到正式发布，第一年营收突破1000万。带领5人产品团队，建立了完整的需求管理流程。', score: 5 },
        { id: 'q-002', category: 'behavioral', question: '当你的想法与上级不一致时，你会怎么做？', answer: '会先充分理解上级的考量点，然后准备数据支持和用户调研结果来说明自己的观点。如果分歧仍然存在，会提出小范围A/B测试的方案，用数据说话。', score: 4 },
        { id: 'q-003', category: 'culture-fit', question: '你理想中的团队文化是什么样的？', answer: '开放透明、结果导向、鼓励创新的文化。希望团队成员能够畅所欲言，决策基于数据而非层级。', score: 5 },
        { id: 'q-004', category: 'technical', question: '你如何进行需求优先级排序？', answer: '使用RICE模型（Reach、Impact、Confidence、Effort）结合公司战略目标来排序。同时会考虑依赖关系和快赢机会。', score: 4 },
      ],
      scores: { technicalSkill: 8, communication: 9, experience: 9, cultureFit: 8, problemSolving: 8 },
      overallScore: 8.4,
      strengths: ['产品视野广阔', '数据分析能力强', '沟通表达清晰', '有管理经验'],
      weaknesses: ['对部分技术实现理解不够深入', '需要适应公司内部流程'],
      notes: '整体表现优秀，产品sense很好，对B端业务有深刻理解。建议推进到终面，与CEO面谈。',
      createdAt: '2026-05-01T10:00:00.000Z', updatedAt: '2026-05-03T11:00:00.000Z',
    },
    {
      id: I.zhao, resumeId: R.zhao, candidateName: '赵六', position: 'UI/UX设计师',
      type: 'onsite', round: 3, scheduledDate: '2026-04-28', startTime: '15:00', endTime: '16:00',
      duration: 60, interviewers: ['王设计总监', '李经理'], location: '会议室 C102',
      status: 'completed',
      questions: [
        { id: 'q-101', category: 'experience', question: '请介绍你搭建设计系统的经历。', answer: '在STU科技从零搭建了包含200+组件的设计系统，统一了3条产品线的视觉规范。建立了设计Token体系，与前端团队配合实现了组件库的代码化。', score: 5 },
        { id: 'q-102', category: 'culture-fit', question: '你工作动力的主要来源是什么？', answer: '看到自己的设计真正被用户使用并改善了他们的体验，这是我最大的动力。', score: 4 },
      ],
      scores: { technicalSkill: 9, communication: 8, experience: 8, cultureFit: 9, problemSolving: 7 },
      overallScore: 8.2,
      strengths: ['设计系统经验丰富', '用户研究能力强', '作品集质量高', '团队协作好'],
      weaknesses: ['对B端复杂业务场景经验稍少'],
      notes: '设计品味出众，作品集给人印象深刻。终面表现稳定，设计总监评价很高。建议录用。',
      createdAt: '2026-04-26T09:00:00.000Z', updatedAt: '2026-04-28T17:00:00.000Z',
    },
  ];

  const reports = [
    {
      id: REP.wang, interviewId: I.wang, resumeId: R.wang,
      candidateName: '王五', position: '高级产品经理',
      interviewDate: '2026-05-03', interviewers: ['张VP', '陈总监', '李经理'],
      overallScore: 8.4,
      scoreBreakdown: { technicalSkill: 8, communication: 9, experience: 9, cultureFit: 8, problemSolving: 8 },
      strengths: ['产品视野广阔', '数据分析能力强', '沟通表达清晰', '有管理经验'],
      weaknesses: ['对部分技术实现理解不够深入', '需要适应公司内部流程'],
      recommendation: 'hire',
      summary: '面试时间: 2026-05-03 09:30-10:30\n面试类型: onsite · 第2轮\n面试官: 张VP、陈总监、李经理\n\n综合评分: 8.4/10\n维度评分: 技术能力 8/10、沟通表达 9/10、项目经验 9/10\n\n优点: 产品视野广阔、数据分析能力强、沟通表达清晰、有管理经验\n待改进: 对部分技术实现理解不够深入、需要适应公司内部流程\n\n面试笔记: 整体表现优秀，产品sense很好，对B端业务有深刻理解。建议推进到终面，与CEO面谈。',
      detailedNotes: '整体表现优秀，产品sense很好，对B端业务有深刻理解。建议推进到终面。',
      status: 'submitted',
      createdAt: '2026-05-03T12:00:00.000Z', updatedAt: '2026-05-03T14:00:00.000Z',
    },
    {
      id: REP.zhao, interviewId: I.zhao, resumeId: R.zhao,
      candidateName: '赵六', position: 'UI/UX设计师',
      interviewDate: '2026-04-28', interviewers: ['王设计总监', '李经理'],
      overallScore: 8.2,
      scoreBreakdown: { technicalSkill: 9, communication: 8, experience: 8, cultureFit: 9, problemSolving: 7 },
      strengths: ['设计系统经验丰富', '用户研究能力强', '作品集质量高', '团队协作好'],
      weaknesses: ['对B端复杂业务场景经验稍少'],
      recommendation: 'strong-hire',
      summary: '面试时间: 2026-04-28 15:00-16:00\n面试类型: onsite · 第3轮\n面试官: 王设计总监、李经理\n\n综合评分: 8.2/10\n维度评分: 技术能力 9/10、沟通表达 8/10、项目经验 8/10\n\n优点: 设计系统经验丰富、用户研究能力强、作品集质量高、团队协作好\n待改进: 对B端复杂业务场景经验稍少\n\n面试笔记: 设计品味出众，作品集给人印象深刻。终面表现稳定，设计总监评价很高。建议录用。',
      detailedNotes: '设计品味出众，终面表现稳定，建议录用。',
      status: 'submitted',
      createdAt: '2026-04-28T18:00:00.000Z', updatedAt: '2026-04-29T09:00:00.000Z',
    },
  ];

  const results = [
    {
      id: RES.wang, resumeId: R.wang, candidateName: '王五', position: '高级产品经理',
      reportIds: [REP.wang],
      decision: 'pending', offerDetails: null,
      status: 'in-review',
      comments: '二面表现优秀，等待终面安排。',
      createdAt: '2026-05-03T14:00:00.000Z', updatedAt: '2026-05-03T14:00:00.000Z',
    },
    {
      id: RES.zhao, resumeId: R.zhao, candidateName: '赵六', position: 'UI/UX设计师',
      reportIds: [REP.zhao],
      decision: 'offer', offerDetails: {
        salary: '18K-22K', startDate: '2026-05-15', position: 'UI/UX设计师', department: '设计部', notes: '期望薪资在预算范围内，offer已发出等待回复。',
      },
      status: 'offer-sent',
      comments: '三面全部通过，设计总监强烈推荐，已发出offer。',
      createdAt: '2026-04-29T10:00:00.000Z', updatedAt: '2026-04-29T16:00:00.000Z',
    },
    {
      id: RES.chen, resumeId: R.chen, candidateName: '陈七', position: '数据分析师',
      reportIds: [],
      decision: 'offer', offerDetails: {
        salary: '25K-30K', startDate: '2026-03-25', position: '高级数据分析师', department: '数据部', notes: '内部转岗，流程已全部走完。',
      },
      status: 'offer-accepted',
      comments: '内部转岗成功，已入职。',
      createdAt: '2026-03-15T10:00:00.000Z', updatedAt: '2026-03-20T10:00:00.000Z',
    },
  ];

  Storage.set('resumes', resumes);
  Storage.set('interviews', interviews);
  Storage.set('reports', reports);
  Storage.set('results', results);
  Storage.set('initialized', true);
}

export function initApp() {
  if (!Storage.get('initialized')) {
    seedDemoData();
  }
}
