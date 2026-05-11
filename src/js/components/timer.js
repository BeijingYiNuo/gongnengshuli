import { createEl } from '../utils/dom.js';

export class Timer {
  constructor(container, { duration = 60, onExpire } = {}) {
    this.container = container;
    this.duration = duration; // minutes
    this.remaining = duration * 60; // seconds
    this.running = false;
    this.onExpire = onExpire;
    this.intervalId = null;
    this.render();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.intervalId = setInterval(() => this.tick(), 1000);
    this.render();
  }

  pause() {
    this.running = false;
    if (this.intervalId) clearInterval(this.intervalId);
    this.render();
  }

  reset() {
    this.pause();
    this.remaining = this.duration * 60;
    this.render();
  }

  tick() {
    this.remaining = Math.max(0, this.remaining - 1);
    this.render();
    if (this.remaining === 0) {
      this.pause();
      if (this.onExpire) this.onExpire();
    }
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  render() {
    const isWarning = this.remaining < 300; // < 5 min
    this.container.innerHTML = `
      <div class="timer">
        <div class="timer__display ${isWarning ? 'warning' : ''}">${this.formatTime(this.remaining)}</div>
        <div class="timer__actions">
          ${this.running ?
            '<button class="btn btn-sm btn-secondary timer-pause">暂停</button>' :
            '<button class="btn btn-sm btn-primary timer-start">开始</button>'}
          <button class="btn btn-sm btn-secondary timer-reset">重置</button>
        </div>
      </div>
    `;

    this.container.querySelector('.timer-start')?.addEventListener('click', () => this.start());
    this.container.querySelector('.timer-pause')?.addEventListener('click', () => this.pause());
    this.container.querySelector('.timer-reset')?.addEventListener('click', () => this.reset());
  }
}
