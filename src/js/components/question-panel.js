import { createEl, clearEl } from '../utils/dom.js';
import { QUESTION_CATEGORY_LABEL } from '../models/question.js';

export class QuestionPanel {
  constructor(container, { questions, onSelect, selectedIds = [] }) {
    this.container = container;
    this.questions = questions;
    this.onSelect = onSelect;
    this.selectedIds = new Set(selectedIds);
    this.activeCategory = null;
    this.render();
  }

  updateQuestions(questions) {
    this.questions = questions;
    this.render();
  }

  setSelected(ids) {
    this.selectedIds = new Set(ids);
    this.render();
  }

  render() {
    clearEl(this.container);

    // Category tabs
    const tabsEl = createEl('div', { className: 'question-panel__categories' });
    const categories = Object.entries(QUESTION_CATEGORY_LABEL);
    tabsEl.appendChild(createEl('span', {
      className: `question-panel__cat ${!this.activeCategory ? 'active' : ''}`,
      textContent: '全部',
      onClick: () => { this.activeCategory = null; this.render(); },
    }));
    categories.forEach(([value, label]) => {
      tabsEl.appendChild(createEl('span', {
        className: `question-panel__cat ${this.activeCategory === value ? 'active' : ''}`,
        textContent: label,
        onClick: () => { this.activeCategory = value; this.render(); },
      }));
    });
    this.container.appendChild(tabsEl);

    // Question list
    let filtered = this.questions;
    if (this.activeCategory) {
      filtered = filtered.filter(q => q.category === this.activeCategory);
    }

    if (filtered.length === 0) {
      this.container.appendChild(createEl('p', {
        className: 'detail-empty',
        textContent: '该分类暂无问题',
        style: 'text-align:center;padding:var(--space-4)',
      }));
      return;
    }

    const listEl = createEl('div');
    filtered.forEach(q => {
      const isChecked = this.selectedIds.has(q.id);
      const item = createEl('div', { className: 'question-item' });
      item.innerHTML = `
        <input type="checkbox" class="question-item__checkbox" ${isChecked ? 'checked' : ''} data-qid="${q.id}" />
        <span class="question-item__text">${q.question}</span>
      `;
      item.querySelector('input').addEventListener('change', (e) => {
        if (e.target.checked) this.selectedIds.add(q.id);
        else this.selectedIds.delete(q.id);
        if (this.onSelect) this.onSelect(Array.from(this.selectedIds));
      });
      listEl.appendChild(item);
    });
    this.container.appendChild(listEl);
  }
}
