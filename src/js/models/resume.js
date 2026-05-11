import { generateId } from '../utils/id-generator.js';

export const RESUME_STATUS = {
  NEW: 'new',
  PENDING: 'pending',
  PASSED: 'passed',
  INTERVIEWED: 'interviewed',
  OFFERED: 'offered',
  REJECTED: 'rejected',
  ACCEPTED: 'accepted',
};

export const RESUME_STATUS_LABEL = {
  new: '新简历',
  pending: '待定',
  passed: '待面试',
  interviewed: '已面试',
  offered: '已发Offer',
  rejected: '已拒绝',
  accepted: '已入职',
};

export const RESUME_SOURCE = {
  REFERRAL: 'referral',
  JOB_BOARD: 'job-board',
  HEADHUNTER: 'headhunter',
  INTERNAL: 'internal',
  OTHER: 'other',
};

export const RESUME_SOURCE_LABEL = {
  referral: '内推',
  'job-board': '招聘平台',
  headhunter: '猎头',
  internal: '内部转岗',
  other: '其他',
};

export function createDefaultResume(overrides = {}) {
  return {
    id: generateId(),
    name: '',
    email: '',
    phone: '',
    position: '',
    fileName: '',
    skills: [],
    education: [],
    experience: [],
    summary: '',
    status: RESUME_STATUS.NEW,
    source: RESUME_SOURCE.OTHER,
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

export function validateResume(obj) {
  const errors = [];
  if (!obj.name || !obj.name.trim()) errors.push('请输入姓名');
  if (!obj.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(obj.email)) errors.push('请输入有效的邮箱');
  if (!obj.position || !obj.position.trim()) errors.push('请输入应聘职位');
  return { valid: errors.length === 0, errors };
}
