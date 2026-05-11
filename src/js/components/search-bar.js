import { createEl } from '../utils/dom.js';

export class SearchBar {
  constructor(container, { onSearch, placeholder = '搜索...', debounceMs = 300 }) {
    this.container = container;
    this.onSearch = onSearch;
    this.debounceTimer = null;

    container.innerHTML = `
      <div class="search-bar">
        <span class="search-bar__icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </span>
        <input class="search-bar__input" type="text" placeholder="${placeholder}" />
      </div>
    `;

    const input = container.querySelector('.search-bar__input');
    input.addEventListener('input', () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.onSearch(input.value);
      }, debounceMs);
    });
  }

  getValue() {
    return this.container.querySelector('.search-bar__input').value;
  }

  clear() {
    this.container.querySelector('.search-bar__input').value = '';
  }
}
