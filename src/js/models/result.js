import { generateId } from '../utils/id-generator.js';

export const RESULT_STATUS = {
  IN_REVIEW: 'in-review',
  OFFER_PENDING: 'offer-pending',
  OFFER_SENT: 'offer-sent',
  OFFER_ACCEPTED: 'offer-accepted',
  OFFER_DECLINED: 'offer-declined',
  REJECTED: 'rejected',
};

export const RESULT_STATUS_LABEL = {
  'in-review': '审核中',
  'offer-pending': 'Offer待发',
  'offer-sent': '已发送',
  'offer-accepted': '已接受',
  'offer-declined': '已拒绝',
  rejected: '已淘汰',
};

export const RESULT_DECISION = {
  PENDING: 'pending',
  OFFER: 'offer',
  REJECTED: 'rejected',
  HOLD: 'hold',
};

export const RESULT_DECISION_LABEL = {
  pending: '待定',
  offer: '发Offer',
  rejected: '已淘汰',
  hold: '暂缓',
};

export function createDefaultResult(overrides = {}) {
  return {
    id: generateId(),
    resumeId: '',
    candidateName: '',
    position: '',
    reportIds: [],
    decision: RESULT_DECISION.PENDING,
    offerDetails: null,
    status: RESULT_STATUS.IN_REVIEW,
    comments: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}
