const HOUR_START = 8, HOUR_END = 19, ROW_H = 32, HALF_H = 0.5;
const WEEKDAYS = ['周日','周一','周二','周三','周四','周五','周六'];

export class Calendar {
  constructor(container, { events = [], onSlotSelect, onEventClick } = {}) {
    this.container = container;
    this.onSlotSelect = onSlotSelect;
    this.onEventClick = onEventClick;
    this.today = new Date();
    this.startDate = this.getWeekStart(this.today);
    this.endDate = new Date(this.startDate);
    this.endDate.setDate(this.endDate.getDate() + 7);
    this.selection = null;
    this._events = this.parseEvents(events);
    this.render();
  }

  getWeekStart(d) { const s = new Date(d); s.setDate(s.getDate() - s.getDay()); s.setHours(0,0,0,0); return s; }
  getDateStr(d) { return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }

  parseEvents(events) {
    return events.map(e => {
      const d = e.scheduledDate;
      const sh = parseInt(e.startTime?.split(':')[0]) || 0;
      const sm = parseInt(e.startTime?.split(':')[1]) || 0;
      const eh = parseInt(e.endTime?.split(':')[0]) || 0;
      const em = parseInt(e.endTime?.split(':')[1]) || 0;
      return { ...e, date: d, startH: sh + sm/60, endH: eh + em/60 };
    });
  }

  getEventsForDate(ds) { return this._events.filter(e => e.date === ds); }

  updateEvents(events) { this._events = this.parseEvents(events); this.selection = null; this.render(); }

  navigate(dir) {
    this.startDate.setDate(this.startDate.getDate() + dir * 7);
    this.endDate = new Date(this.startDate);
    this.endDate.setDate(this.endDate.getDate() + 7);
    this.selection = null;
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    const dates = [];
    const d = new Date(this.startDate);
    while (d < this.endDate) { dates.push(new Date(d)); d.setDate(d.getDate()+1); }

    // Toolbar
    const bar = document.createElement('div');
    bar.className = 'tg-toolbar';
    bar.innerHTML = `
      <button class="tg-nav" id="tg-prev">‹</button>
      <span class="tg-title">${this.startDate.getMonth()+1}月${this.startDate.getDate()}日 - ${this.endDate.getMonth()+1}月${this.endDate.getDate()-1}日</span>
      <button class="tg-nav" id="tg-next">›</button>
      <button class="tg-today-btn" id="tg-today">今天</button>
    `;
    this.container.appendChild(bar);
    bar.querySelector('#tg-prev').addEventListener('click', () => this.navigate(-1));
    bar.querySelector('#tg-next').addEventListener('click', () => this.navigate(1));
    bar.querySelector('#tg-today').addEventListener('click', () => {
      this.startDate = this.getWeekStart(new Date()); this.endDate = new Date(this.startDate); this.endDate.setDate(this.endDate.getDate()+7);
      this.render();
    });

    // Grid container
    const wrap = document.createElement('div');
    wrap.className = 'tg-wrap';
    wrap.id = 'tg-wrap';

    // Corner
    const corner = document.createElement('div');
    corner.className = 'tg-corner';
    wrap.appendChild(corner);

    // Date headers
    dates.forEach(dt => {
      const dh = document.createElement('div');
      dh.className = 'tg-date-hdr' + (this.getDateStr(dt) === this.getDateStr(this.today) ? ' today' : '');
      dh.innerHTML = `<span class="tg-dow">${WEEKDAYS[dt.getDay()]}</span><span class="tg-day">${dt.getDate()}</span>`;
      wrap.appendChild(dh);
    });

    // Time rows (30-min increments)
    const timeCol = document.createElement('div');
    timeCol.className = 'tg-time-col';
    for (let t = HOUR_START; t < HOUR_END; t += HALF_H) {
      const tl = document.createElement('div');
      const h = Math.floor(t), m = (t % 1) ? '30' : '00';
      tl.className = 'tg-time-label' + (m === '00' ? '' : ' tg-time-label--half');
      tl.textContent = m === '00' ? String(h).padStart(2,'0')+':00' : '';
      timeCol.appendChild(tl);
    }
    wrap.appendChild(timeCol);

    // Slot grid per date
    dates.forEach(dt => {
      const ds = this.getDateStr(dt);
      const col = document.createElement('div');
      col.className = 'tg-col';
      col.style.position = 'relative';

      for (let t = HOUR_START; t < HOUR_END; t += HALF_H) {
        const cell = document.createElement('div');
        const h = Math.floor(t);
        cell.className = 'tg-cell' + (t % 1 === 0 ? ' tg-cell--hour' : '');
        cell.style.height = ROW_H + 'px';
        cell.dataset.date = ds;
        cell.dataset.hour = t;
        col.appendChild(cell);
      }

      // Render event blocks
      this.getEventsForDate(ds).forEach(ev => {
        const top = (ev.startH - HOUR_START) * ROW_H;
        const height = Math.max((ev.endH - ev.startH) * ROW_H, 22);
        const block = document.createElement('div');
        block.className = 'tg-event';
        block.style.cssText = `top:${top}px;height:${height}px;`;
        let color = '#2563eb';
        if (ev.type === 'video') color = '#0891b2';
        else if (ev.type === 'phone') color = '#f59e0b';
        else if (ev.status === 'completed') color = '#16a34a';
        block.style.background = color;
        block.title = `${ev.candidateName} — ${ev.position}`;
        block.innerHTML = `<span class="tg-event-time">${ev.startTime}-${ev.endTime}</span><span class="tg-event-name">${ev.candidateName}</span>`;
        block.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.onEventClick) this.onEventClick(ev);
        });
        col.appendChild(block);
      });

      // Drag selection (wrap captured in closure, added to DOM below)
      let dragState = null;

      col.addEventListener('mousedown', (e) => {
        const cell = e.target.closest('.tg-cell');
        if (!cell) return;
        const rect = wrap.getBoundingClientRect();
        const scrollY = wrap.scrollTop;
        const y = e.clientY - rect.top + scrollY;
        const h = HOUR_START + y / ROW_H;
        const dateStr = cell.dataset.date;
        if (this._events.some(ev => ev.date===dateStr && h>=Math.floor(ev.startH) && h<ev.endH)) return;
        this.container.querySelectorAll('.tg-selection').forEach(s => s.remove());
        dragState = { startH: h, endH: h+HALF_H, date: dateStr, column: col };
        this.renderSelection(col, dragState);
      });

      col.addEventListener('mousemove', (e) => {
        if (!dragState) return;
        const rect = wrap.getBoundingClientRect();
        const scrollY = wrap.scrollTop;
        const y = e.clientY - rect.top + scrollY;
        let h = HOUR_START + y / ROW_H;
        h = Math.round(h * 2) / 2;
        h = Math.max(HOUR_START, Math.min(HOUR_END, h));
        const evsOnDate = this._events.filter(ev => ev.date === dragState.date);
        let blocked = false;
        const lo = Math.min(dragState.startH, h);
        const hi = Math.max(dragState.startH, h);
        for (let ch = lo; ch < hi; ch += HALF_H) {
          if (evsOnDate.some(ev => ch >= ev.startH && ch < ev.endH)) { blocked = true; break; }
        }
        if (blocked) return;
        dragState.endH = h >= dragState.startH ? Math.max(h, dragState.startH+HALF_H) : h;
        if (dragState.endH <= dragState.startH) dragState.endH = dragState.startH+HALF_H;
        this.renderSelection(col, dragState);
      });

      document.addEventListener('mouseup', () => {
        if (!dragState) return;
        const sel = { ...dragState };
        dragState = null;
        this.selection = sel;
        this.renderSelection(col, sel, true);
        if (this.onSlotSelect) {
          const fmt = v => { const h = Math.floor(v); const m = (v % 1) >= 0.5 ? '30' : '00'; return String(h).padStart(2,'0')+':'+m; };
          this.onSlotSelect({ date: sel.date, startTime: fmt(sel.startH), endTime: fmt(sel.endH) });
        }
      });

      wrap.appendChild(col);
    });

    this.container.appendChild(wrap);
  }

  renderSelection(col, sel, final) {
    const existing = col.querySelector('.tg-selection');
    if (existing) existing.remove();
    const top = (sel.startH - HOUR_START) * ROW_H;
    const height = (sel.endH - sel.startH) * ROW_H;
    const el = document.createElement('div');
    el.className = 'tg-selection' + (final ? ' tg-selection--final' : '');
    el.style.cssText = `top:${top}px;height:${height}px;`;
    col.appendChild(el);
  }
}
