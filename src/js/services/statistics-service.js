import { Storage } from '../core/storage.js';

export class StatisticsService {
  getDashboardStats() {
    const resumes = Storage.get('resumes', []);
    const interviews = Storage.get('interviews', []);
    const results = Storage.get('results', []);

    return {
      totalResumes: resumes.length,
      activeInterviews: interviews.filter(i => i.status === 'scheduled' || i.status === 'in-progress').length,
      pendingDecisions: results.filter(r => r.status === 'in-review' || r.status === 'offer-pending').length,
      acceptedOffers: results.filter(r => r.status === 'offer-accepted').length,
    };
  }

  getPipelineFunnel() {
    const resumes = Storage.get('resumes', []);
    const interviews = Storage.get('interviews', []);
    const results = Storage.get('results', []);
    const reports = Storage.get('reports', []);

    return [
      { stage: '收到简历', count: resumes.length },
      { stage: '进入面试', count: interviews.filter(i => i.status === 'completed' || i.status === 'in-progress' || i.status === 'scheduled').length },
      { stage: '完成面试', count: interviews.filter(i => i.status === 'completed').length },
      { stage: '生成报告', count: reports.length },
      { stage: '进入审核', count: results.filter(r => r.status === 'in-review').length + results.filter(r => r.status === 'offer-pending').length + results.filter(r => r.status === 'offer-sent').length },
      { stage: '发送Offer', count: results.filter(r => r.status === 'offer-sent' || r.status === 'offer-accepted' || r.status === 'offer-declined').length },
      { stage: '已入职', count: results.filter(r => r.status === 'offer-accepted').length },
    ];
  }

  getRecentActivity(limit = 10) {
    const resumes = Storage.get('resumes', []);
    const interviews = Storage.get('interviews', []);
    const reports = Storage.get('reports', []);
    const results = Storage.get('results', []);

    const activities = [];

    resumes.forEach(r => {
      if (r.status !== 'new') {
        activities.push({
          type: 'resume',
          action: `简历状态变更: ${r.name}`,
          detail: r.status,
          time: r.updatedAt,
        });
      }
    });

    interviews.forEach(i => {
      activities.push({
        type: 'interview',
        action: `面试${i.status}: ${i.candidateName}`,
        detail: i.position,
        time: i.updatedAt,
      });
    });

    reports.forEach(r => {
      activities.push({
        type: 'report',
        action: `报告${r.status}: ${r.candidateName}`,
        detail: r.position,
        time: r.updatedAt,
      });
    });

    results.forEach(r => {
      activities.push({
        type: 'result',
        action: `录用决策: ${r.candidateName}`,
        detail: r.decision,
        time: r.updatedAt,
      });
    });

    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    return activities.slice(0, limit);
  }
}
