import { Storage } from '../core/storage.js';
import { createDefaultResume } from '../models/resume.js';

const KEY = 'resumes';

export class ResumeService {
  getAll(filters = {}) {
    let list = Storage.get(KEY, []);
    // Exclude deleted by default unless explicitly requested
    if (!filters.includeDeleted) {
      list = list.filter(r => !r.deleted);
    }
    if (filters.status) {
      list = list.filter(r => r.status === filters.status);
    }
    if (filters.source) {
      list = list.filter(r => r.source === filters.source);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.position.toLowerCase().includes(q) ||
        r.skills.some(s => s.toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return list;
  }

  getById(id) {
    const list = Storage.get(KEY, []);
    return list.find(r => r.id === id) || null;
  }

  create(data) {
    const list = Storage.get(KEY, []);
    const resume = createDefaultResume(data);
    list.push(resume);
    Storage.set(KEY, list);
    return resume;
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
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) return;
    list[idx].deleted = true;
    list[idx].deletedAt = new Date().toISOString();
    list[idx]._prevStatus = list[idx].status;
    list[idx].status = 'deleted';
    Storage.set(KEY, list);
  }

  restore(id) {
    const list = Storage.get(KEY, []);
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) return null;
    list[idx].deleted = false;
    list[idx].status = list[idx]._prevStatus || 'new';
    delete list[idx].deletedAt;
    delete list[idx]._prevStatus;
    Storage.set(KEY, list);
    return list[idx];
  }

  permanentDelete(id) {
    const list = Storage.get(KEY, []);
    Storage.set(KEY, list.filter(r => r.id !== id));
  }

  parseFile(file) {
    return new Promise((resolve) => {
      const partial = { fileName: file.name };
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          partial.summary = e.target.result;
          resolve(partial);
        };
        reader.readAsText(file);
      } else {
        resolve(partial);
      }
    });
  }

  getByStatus(status) {
    return this.getAll({ status });
  }

  getDeleted() {
    let list = Storage.get(KEY, []);
    return list.filter(r => r.deleted).sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
  }
}
