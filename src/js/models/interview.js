import { generateId } from '../utils/id-generator.js';

export const INTERVIEW_TYPE = {
  PHONE: 'phone',
  VIDEO: 'video',
  ONSITE: 'onsite',
};

export const INTERVIEW_TYPE_LABEL = {
  phone: '电话面试',
  video: '视频面试',
  onsite: '现场面试',
};

export const INTERVIEW_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no-show',
};

export const INTERVIEW_STATUS_LABEL = {
  scheduled: '已安排',
  'in-progress': '进行中',
  completed: '已完成',
  cancelled: '已取消',
  'no-show': '未到场',
};

export function createDefaultInterview(overrides = {}) {
  return {
    id: generateId(),
    resumeId: '',
    candidateName: '',
    position: '',
    type: INTERVIEW_TYPE.ONSITE,
    round: 1,
    scheduledDate: '',
    startTime: '',
    endTime: '',
    duration: 60,
    interviewers: [],
    location: '',
    status: INTERVIEW_STATUS.SCHEDULED,
    questions: [],
    scores: {
      technicalSkill: null,
      communication: null,
      experience: null,
      cultureFit: null,
      problemSolving: null,
    },
    overallScore: null,
    strengths: [],
    weaknesses: [],
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

export function validateInterview(obj) {
  const errors = [];
  if (!obj.resumeId) errors.push('请选择候选人');
  if (!obj.scheduledDate) errors.push('请选择面试日期');
  if (!obj.startTime) errors.push('请输入开始时间');
  if (!obj.interviewers || obj.interviewers.length === 0) errors.push('请添加面试官');
  return { valid: errors.length === 0, errors };
}
