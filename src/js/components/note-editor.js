import { createEl } from '../utils/dom.js';

export class NoteEditor {
  constructor(container, { initialValue = '', onSave, autoSaveInterval = 10000 } = {}) {
    this.container = container;
    this.onSave = onSave;
    this.saveStatus = '';

    container.innerHTML = `
      <div class="note-editor">
        <textarea class="note-editor__textarea" placeholder="记录面试笔记...">${initialValue}</textarea>
        <div class="note-editor__status"></div>
      </div>
    `;

    const textarea = container.querySelector('textarea');
    let debounceTimer;

    textarea.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      this.saveStatus = '保存中...';
      this.updateStatus();
      debounceTimer = setTimeout(() => {
        if (this.onSave) this.onSave(textarea.value);
        this.saveStatus = '已自动保存';
        this.updateStatus();
        setTimeout(() => {
          this.saveStatus = '';
          this.updateStatus();
        }, 2000);
      }, autoSaveInterval);
    });
  }

  updateStatus() {
    const el = this.container.querySelector('.note-editor__status');
    if (el) el.textContent = this.saveStatus;
  }

  getValue() {
    return this.container.querySelector('textarea').value;
  }

  setValue(v) {
    this.container.querySelector('textarea').value = v;
  }
}
