import { generateId } from '../utils/id-generator.js';

export const RECOMMENDATION = {
  STRONG_HIRE: 'strong-hire',
  HIRE: 'hire',
  NO_DECISION: 'no-decision',
  NO_HIRE: 'no-hire',
  STRONG_NO_HIRE: 'strong-no-hire',
};

export const RECOMMENDATION_LABEL = {
  'strong-hire': '强烈推荐',
  hire: '推荐录用',
  'no-decision': '待定',
  'no-hire': '不推荐',
  'strong-no-hire': '强烈不推荐',
};

export const REPORT_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  REVIEWED: 'reviewed',
};

export function createDefaultReport(overrides = {}) {
  return {
    id: generateId(),
    interviewId: '',
    resumeId: '',
    candidateName: '',
    position: '',
    interviewDate: '',
    interviewers: [],
    overallScore: null,
    scoreBreakdown: {
      technicalSkill: null,
      communication: null,
      experience: null,
      cultureFit: null,
      problemSolving: null,
    },
    strengths: [],
    weaknesses: [],
    recommendation: RECOMMENDATION.NO_DECISION,
    summary: '',
    detailedNotes: '',
    status: REPORT_STATUS.DRAFT,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}
