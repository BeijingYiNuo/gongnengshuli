import { Storage } from '../core/storage.js';
import { createQuestion } from '../models/question.js';

const KEY = 'question_bank';

const DEFAULT_QUESTIONS = [
  // Technical
  { category: 'technical', question: '请解释你对 MVC/MVVM 架构的理解。' },
  { category: 'technical', question: '你如何保证代码质量和可维护性？' },
  { category: 'technical', question: '请介绍一下你常用的调试和性能优化方法。' },
  { category: 'technical', question: '你在项目中使用过哪些设计模式？举例说明。' },
  { category: 'technical', question: '请描述一次你解决复杂技术问题的经历。' },
  { category: 'technical', question: '你如何进行代码审查（Code Review）？' },
  { category: 'technical', question: '请谈谈你对数据库设计和 SQL 优化的理解。' },
  { category: 'technical', question: '你如何处理系统的高并发和高可用性？' },
  // Behavioral
  { category: 'behavioral', question: '请描述一次你在团队中解决冲突的经历。' },
  { category: 'behavioral', question: '你如何看待工作压力和加班？' },
  { category: 'behavioral', question: '请举例说明你是如何优先安排多个任务的。' },
  { category: 'behavioral', question: '当你的想法与上级不一致时，你会怎么做？' },
  { category: 'behavioral', question: '请描述你做过的一个艰难的决定及其结果。' },
  { category: 'behavioral', question: '你如何处理工作中的失败和挫折？' },
  { category: 'behavioral', question: '你是否曾经需要说服团队接受你的方案？' },
  // Experience
  { category: 'experience', question: '请介绍你最引以为傲的项目及其成果。' },
  { category: 'experience', question: '你在上一家公司的主要职责和贡献是什么？' },
  { category: 'experience', question: '请描述一次你主导的技术升级或架构改造。' },
  { category: 'experience', question: '你是否有跨部门协作的经验？请举例说明。' },
  { category: 'experience', question: '你是否有带人或指导新人的经验？' },
  { category: 'experience', question: '你最近学习了什么新技术？如何学习的？' },
  { category: 'experience', question: '请分享一次你从0到1搭建项目的经历。' },
  // Culture Fit
  { category: 'culture-fit', question: '你理想中的团队文化是什么样的？' },
  { category: 'culture-fit', question: '你为什么想加入我们公司？' },
  { category: 'culture-fit', question: '你对自己的职业规划是怎样的？' },
  { category: 'culture-fit', question: '你如何看待创新和风险？' },
  { category: 'culture-fit', question: '你工作动力的主要来源是什么？' },
  { category: 'culture-fit', question: '你对工作与生活平衡的看法是什么？' },
  { category: 'culture-fit', question: '你更倾向于独立工作还是团队协作？为什么？' },
  { category: 'culture-fit', question: '你对公司价值观的理解和认同度如何？' },
];

export class QuestionBankService {
  getQuestions() {
    let questions = Storage.get(KEY, null);
    if (questions === null) {
      questions = DEFAULT_QUESTIONS.map(q => createQuestion(q));
      Storage.set(KEY, questions);
    }
    return questions;
  }

  getByCategory(category) {
    return this.getQuestions().filter(q => q.category === category);
  }

  getById(id) {
    return this.getQuestions().find(q => q.id === id);
  }

  addCustom(question) {
    const questions = this.getQuestions();
    const q = createQuestion(question);
    questions.push(q);
    Storage.set(KEY, questions);
    return q;
  }

  getCategories() {
    return [
      { value: 'technical', label: '技术能力' },
      { value: 'behavioral', label: '行为面试' },
      { value: 'experience', label: '项目经验' },
      { value: 'culture-fit', label: '文化契合' },
    ];
  }
}
