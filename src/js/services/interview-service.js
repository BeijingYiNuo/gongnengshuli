import { Storage } from '../core/storage.js';
import { createDefaultInterview } from '../models/interview.js';

const KEY = 'interviews';

export class InterviewService {
  getAll(filters = {}) {
    let list = Storage.get(KEY, []);
    if (filters.status) {
      list = list.filter(i => i.status === filters.status);
    }
    if (filters.type) {
      list = list.filter(i => i.type === filters.type);
    }
    if (filters.resumeId) {
      list = list.filter(i => i.resumeId === filters.resumeId);
    }
    if (filters.date) {
      list = list.filter(i => i.scheduledDate === filters.date);
    }
    list.sort((a, b) => new Date(b.scheduledDate || b.createdAt) - new Date(a.scheduledDate || a.createdAt));
    return list;
  }

  getById(id) {
    const list = Storage.get(KEY, []);
    return list.find(i => i.id === id) || null;
  }

  create(data) {
    const list = Storage.get(KEY, []);
    const interview = createDefaultInterview(data);
    list.push(interview);
    Storage.set(KEY, list);
    return interview;
  }

  update(id, data) {
    const list = Storage.get(KEY, []);
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    Storage.set(KEY, list);
    return list[idx];
  }

  delete(id) {
    const list = Storage.get(KEY, []);
    Storage.set(KEY, list.filter(i => i.id !== id));
  }

  getByDate(date) {
    return this.getAll({ date });
  }

  getByMonth(year, month) {
    const list = Storage.get(KEY, []);
    return list.filter(i => {
      if (!i.scheduledDate) return false;
      const d = new Date(i.scheduledDate);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  checkConflict(date, startTime, endTime, interviewers, excludeId) {
    const list = Storage.get(KEY, []);
    return list.filter(i => {
      if (excludeId && i.id === excludeId) return false;
      if (i.scheduledDate !== date) return false;
      if (i.status === 'cancelled') return false;
      return i.interviewers.some(iv => interviewers.includes(iv)) &&
             i.startTime < endTime && i.endTime > startTime;
    });
  }

  startInterview(id) {
    return this.update(id, { status: 'in-progress' });
  }

  completeInterview(id) {
    const interview = this.getById(id);
    if (!interview) return null;
    const scores = interview.scores || {};
    const vals = Object.values(scores).filter(v => v !== null);
    const overallScore = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    return this.update(id, { status: 'completed', overallScore });
  }
}
