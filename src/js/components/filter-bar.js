export class FilterBar {
  constructor(container, { filters, onChange }) {
    this.container = container;
    this.filters = filters;
    this.onChange = onChange;

    const html = filters.map(f => this.renderFilter(f)).join('');
    container.innerHTML = `<div class="filter-bar">${html}</div>`;

    container.querySelectorAll('select').forEach(select => {
      select.addEventListener('change', () => {
        this.onChange(this.getValues());
      });
    });
  }

  renderFilter(f) {
    const options = f.options.map(o =>
      `<option value="${o.value}">${o.label}</option>`
    ).join('');
    return `<select data-key="${f.key}"><option value="">${f.label}</option>${options}</select>`;
  }

  getValues() {
    const vals = {};
    this.container.querySelectorAll('select').forEach(s => {
      vals[s.dataset.key] = s.value;
    });
    return vals;
  }

  setValue(key, value) {
    const sel = this.container.querySelector(`[data-key="${key}"]`);
    if (sel) sel.value = value;
  }
}
