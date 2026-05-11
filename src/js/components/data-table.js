import { createEl, clearEl } from '../utils/dom.js';

export class DataTable {
  constructor(container, options) {
    this.container = container;
    this.columns = options.columns || [];
    this.data = options.data || [];
    this.onRowClick = options.onRowClick;
    this.onAction = options.onAction;
    this.pageSize = options.pageSize || 10;
    this.currentPage = 1;
    this.sortKey = null;
    this.sortDir = 'asc';
    this.emptyMessage = options.emptyMessage || '暂无数据';
    this.render();
  }

  get sortedData() {
    if (!this.sortKey) return this.data;
    return [...this.data].sort((a, b) => {
      const aVal = a[this.sortKey] ?? '';
      const bVal = b[this.sortKey] ?? '';
      const cmp = typeof aVal === 'string' ? aVal.localeCompare(bVal) : aVal - bVal;
      return this.sortDir === 'asc' ? cmp : -cmp;
    });
  }

  get pagedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.sortedData.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.max(1, Math.ceil(this.data.length / this.pageSize));
  }

  updateData(data) {
    this.data = data;
    this.currentPage = Math.min(this.currentPage, this.totalPages);
    this.render();
  }

  sortBy(key) {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = 'asc';
    }
    this.render();
  }

  goToPage(page) {
    this.currentPage = Math.max(1, Math.min(page, this.totalPages));
    this.render();
  }

  render() {
    clearEl(this.container);
    const wrapper = createEl('div', { className: 'card' });

    if (this.data.length === 0) {
      wrapper.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">📄</div>
          <div class="empty-state__title">${this.emptyMessage}</div>
        </div>
      `;
      this.container.appendChild(wrapper);
      return;
    }

    const table = createEl('table', { className: 'data-table' });
    const thead = createEl('thead');
    const headerRow = createEl('tr');

    this.columns.forEach(col => {
      const th = createEl('th', {
        textContent: col.label,
        className: this.sortKey === col.key ? 'sorted' : '',
        onClick: col.sortable !== false ? () => this.sortBy(col.key) : undefined,
      });
      if (this.sortKey === col.key) {
        th.textContent += this.sortDir === 'asc' ? ' ▲' : ' ▼';
      }
      headerRow.appendChild(th);
    });

    if (this.onAction) {
      headerRow.appendChild(createEl('th', { textContent: '操作' }));
    }

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = createEl('tbody');
    this.pagedData.forEach(row => {
      const tr = createEl('tr', { className: this.onRowClick ? 'clickable' : '' });
      this.columns.forEach(col => {
        const td = createEl('td');
        if (col.render) {
          const html = col.render(row[col.key], row);
          td.innerHTML = html;
        } else {
          td.textContent = row[col.key] ?? '';
        }
        tr.appendChild(td);
      });

      if (this.onAction) {
        const actionTd = createEl('td');
        const btnEl = createEl('div');
        btnEl.innerHTML = this.onAction(row);
        actionTd.appendChild(btnEl);
        tr.appendChild(actionTd);
      }

      if (this.onRowClick) {
        tr.addEventListener('click', () => this.onRowClick(row));
      }
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrapper.appendChild(table);

    if (this.totalPages > 1) {
      const pagination = this.renderPagination();
      wrapper.appendChild(pagination);
    }

    this.container.appendChild(wrapper);
  }

  renderPagination() {
    const div = document.createElement('div');
    div.className = 'pagination';
    const prevDisabled = this.currentPage <= 1 ? 'disabled' : '';
    const nextDisabled = this.currentPage >= this.totalPages ? 'disabled' : '';
    const pageButtons = [];
    for (let i = 1; i <= this.totalPages; i++) {
      const act = i === this.currentPage ? ' active' : '';
      pageButtons.push(`<button class="pagination__btn${act}" data-page="${i}">${i}</button>`);
    }
    div.innerHTML = `
      <span class="pagination__info">第 ${this.currentPage}/${this.totalPages} 页 · 共 ${this.data.length} 条</span>
      <button class="pagination__btn" data-page="${this.currentPage - 1}" ${prevDisabled}>上一页</button>
      ${pageButtons.join('')}
      <button class="pagination__btn" data-page="${this.currentPage + 1}" ${nextDisabled}>下一页</button>
    `;
    div.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const page = parseInt(btn.dataset.page);
        if (!isNaN(page)) this.goToPage(page);
      });
    });
    return div;
  }
}
