import { Storage } from '../core/storage.js';
import { createDefaultReport } from '../models/report.js';

const KEY = 'reports';

export class ReportService {
  getAll(filters = {}) {
    let list = Storage.get(KEY, []);
    if (filters.status) list = list.filter(r => r.status === filters.status);
    if (filters.resumeId) list = list.filter(r => r.resumeId === filters.resumeId);
    list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return list;
  }

  getById(id) {
    return (Storage.get(KEY, [])).find(r => r.id === id) || null;
  }

  getByInterviewId(interviewId) {
    return (Storage.get(KEY, [])).find(r => r.interviewId === interviewId) || null;
  }

  create(data) {
    const list = Storage.get(KEY, []);
    const report = createDefaultReport(data);
    list.push(report);
    Storage.set(KEY, list);
    return report;
  }

  update(id, data) {
    const list = Storage.get(KEY, []);
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    Storage.set(KEY, list);
    return list[idx];
  }

  delete(id) {
    const list = Storage.get(KEY, []);
    Storage.set(KEY, list.filter(r => r.id !== id));
  }

  generateFromInterview(interview, resume) {
    const existing = this.getByInterviewId(interview.id);
    if (existing) return existing;

    return this.create({
      interviewId: interview.id,
      resumeId: interview.resumeId,
      candidateName: interview.candidateName,
      position: interview.position,
      interviewDate: interview.scheduledDate,
      interviewers: interview.interviewers,
      overallScore: interview.overallScore,
      scoreBreakdown: { ...interview.scores },
      strengths: [...(interview.strengths || [])],
      weaknesses: [...(interview.weaknesses || [])],
      detailedNotes: interview.notes || '',
      summary: autoGenerateSummary(interview),
    });
  }

  submit(id) {
    return this.update(id, { status: 'submitted' });
  }
}

function autoGenerateSummary(interview) {
  const parts = [];
  parts.push(`面试时间: ${interview.scheduledDate} ${interview.startTime}-${interview.endTime}`);
  parts.push(`面试类型: ${interview.type} · 第${interview.round}轮`);
  parts.push(`面试官: ${interview.interviewers.join('、')}`);

  if (interview.overallScore !== null) {
    parts.push(`\n综合评分: ${interview.overallScore}/10`);
  }

  const scoreNotes = [];
  if (interview.scores?.technicalSkill) scoreNotes.push(`技术能力 ${interview.scores.technicalSkill}/10`);
  if (interview.scores?.communication) scoreNotes.push(`沟通表达 ${interview.scores.communication}/10`);
  if (interview.scores?.experience) scoreNotes.push(`项目经验 ${interview.scores.experience}/10`);
  if (scoreNotes.length) parts.push(`维度评分: ${scoreNotes.join('、')}`);

  if (interview.strengths?.length) parts.push(`\n优点: ${interview.strengths.join('、')}`);
  if (interview.weaknesses?.length) parts.push(`待改进: ${interview.weaknesses.join('、')}`);
  if (interview.notes) parts.push(`\n面试笔记: ${interview.notes}`);

  return parts.join('\n');
}
