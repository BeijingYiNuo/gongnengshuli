import { generateId } from '../utils/id-generator.js';

export const QUESTION_CATEGORY = {
  TECHNICAL: 'technical',
  BEHAVIORAL: 'behavioral',
  EXPERIENCE: 'experience',
  CULTURE_FIT: 'culture-fit',
};

export const QUESTION_CATEGORY_LABEL = {
  technical: '技术能力',
  behavioral: '行为面试',
  experience: '项目经验',
  'culture-fit': '文化契合',
};

export function createQuestion(obj = {}) {
  return {
    id: generateId(),
    category: QUESTION_CATEGORY.TECHNICAL,
    question: '',
    answer: '',
    score: null,
    ...obj,
  };
}
