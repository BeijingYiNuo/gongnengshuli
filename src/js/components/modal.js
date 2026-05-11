export class Modal {
  static show({ title, body, footer, onClose }) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const content = document.createElement('div');
    content.className = 'modal-content';

    // Header
    const header = document.createElement('div');
    header.className = 'modal-header';
    header.innerHTML = `
      <span class="modal-header__title">${title}</span>
      <button class="modal-header__close">&times;</button>
    `;

    // Body
    const bodyEl = document.createElement('div');
    bodyEl.className = 'modal-body';
    if (typeof body === 'string') {
      bodyEl.innerHTML = body;
    } else {
      bodyEl.appendChild(body);
    }

    content.appendChild(header);
    content.appendChild(bodyEl);

    // Footer
    if (footer) {
      const footerEl = document.createElement('div');
      footerEl.className = 'modal-footer';
      footerEl.innerHTML = typeof footer === 'string' ? footer : '';
      if (typeof footer !== 'string') footerEl.appendChild(footer);
      content.appendChild(footerEl);
    }

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', escHandler);
      if (onClose) onClose();
    }

    function escHandler(e) {
      if (e.key === 'Escape') close();
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    header.querySelector('.modal-header__close').addEventListener('click', close);
    document.addEventListener('keydown', escHandler);

    return { close, content };
  }

  static confirm({ title, message, confirmText = '确认', cancelText = '取消', onConfirm, onCancel, danger = false }) {
    const result = Modal.show({
      title,
      body: `<p style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${message}</p>`,
      footer: `
        <button class="btn btn-secondary modal-cancel-btn">${cancelText}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} modal-confirm-btn">${confirmText}</button>
      `,
    });
    const confirmBtn = result.content.querySelector('.modal-confirm-btn');
    const cancelBtn = result.content.querySelector('.modal-cancel-btn');
    confirmBtn?.addEventListener('click', () => { result.close(); if (onConfirm) onConfirm(); });
    cancelBtn?.addEventListener('click', () => { result.close(); if (onCancel) onCancel(); });
    return result;
  }
}
