import { createEl } from '../utils/dom.js';

let container = null;

function getContainer() {
  if (!container) {
    container = createEl('div', { className: 'toast-container' });
    document.body.appendChild(container);
  }
  return container;
}

export class Toast {
  static show(message, type = 'success', duration = 3000) {
    const el = createEl('div', {
      className: `toast toast-${type}`,
      textContent: message,
    });
    getContainer().appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 200);
    }, duration);
  }

  static error(message) { Toast.show(message, 'error'); }
  static warning(message) { Toast.show(message, 'warning'); }
}
