import { Storage } from '../core/storage.js';
import { createDefaultResult } from '../models/result.js';

const KEY = 'results';

export class ResultService {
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

  getByResumeId(resumeId) {
    return (Storage.get(KEY, [])).find(r => r.resumeId === resumeId) || null;
  }

  create(data) {
    const list = Storage.get(KEY, []);
    const result = createDefaultResult(data);
    list.push(result);
    Storage.set(KEY, list);
    return result;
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

  makeOffer(id, offerDetails) {
    return this.update(id, {
      offerDetails,
      status: 'offer-sent',
      decision: 'offer',
    });
  }

  trackDecision(resumeId, decision) {
    const existing = this.getByResumeId(resumeId);
    if (existing) {
      return this.update(existing.id, { decision });
    }
  }

  getByStatus(status) {
    return this.getAll({ status });
  }

  // Pipeline counts for kanban
  getPipeline() {
    const list = Storage.get(KEY, []);
    return {
      'in-review': list.filter(r => r.status === 'in-review'),
      'offer-pending': list.filter(r => r.status === 'offer-pending'),
      'offer-sent': list.filter(r => r.status === 'offer-sent'),
      'offer-accepted': list.filter(r => r.status === 'offer-accepted'),
      'offer-declined': list.filter(r => r.status === 'offer-declined'),
      'rejected': list.filter(r => r.status === 'rejected'),
    };
  }
}
