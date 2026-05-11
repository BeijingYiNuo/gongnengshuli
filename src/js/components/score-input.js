import { createEl } from '../utils/dom.js';

export class ScoreInput {
  constructor(container, { label, value = 0, max = 5, onChange } = {}) {
    this.container = container;
    this.label = label;
    this.value = value;
    this.max = max;
    this.onChange = onChange;
    this.render();
  }

  setValue(v) {
    this.value = v;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
        <span style="font-size:var(--font-size-sm);">${this.label}</span>
        <span style="font-size:var(--font-size-sm);font-weight:var(--font-weight-semibold);">${this.value || '-'}</span>
      </div>
    `;
    const starsEl = createEl('div', { className: 'score-input' });
    for (let i = 1; i <= this.max; i++) {
      const star = createEl('span', {
        className: `score-input__star ${i <= this.value ? 'active' : ''}`,
        textContent: '★',
        onClick: () => {
          this.value = this.value === i ? 0 : i;
          this.render();
          if (this.onChange) this.onChange(this.value);
        },
      });
      starsEl.appendChild(star);
    }
    this.container.appendChild(starsEl);
  }
}
