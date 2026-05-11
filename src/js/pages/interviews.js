import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { Calendar } from '../components/calendar.js';
import { Toast } from '../components/toast.js';
import { Modal } from '../components/modal.js';
import { statusBadge } from '../components/status-badge.js';
import { InterviewService } from '../services/interview-service.js';
import { ResumeService } from '../services/resume-service.js';
import { INTERVIEW_TYPE_LABEL } from '../models/interview.js';

const TYPE_COLORS = { onsite: '#2563eb', video: '#0891b2', phone: '#f59e0b' };

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('interviews');
  const interviewService = new InterviewService();
  const resumeService = new ResumeService();
  const params = new URLSearchParams(window.location.search);
  const candidateId = params.get('candidateId');
  let interviewers = [];
  let selectedDate = new Date().toISOString().split('T')[0];
  let selectedResumeId = candidateId || '';
  let selectedResumeName = '';
  let filterType = '';

  function refresh() {
    const all = interviewService.getAll();
    const events = filterType ? all.filter(i => i.type === filterType) : all;
    calendar.updateEvents(events);
    renderInterviewList();
    renderScheduleList();
  }

  function renderInterviewList() {
    const list = document.getElementById('interview-list');
    if (!list) return;
    const upcoming = interviewService.getAll().filter(i => i.status === 'scheduled' || i.status === 'in-progress')
      .sort((a,b) => new Date(a.scheduledDate+'T'+a.startTime) - new Date(b.scheduledDate+'T'+b.startTime));
    if (!upcoming.length) { list.innerHTML = '<div class="schedule-empty">暂无面试安排</div>'; return; }
    list.innerHTML = upcoming.map(iv => `
      <div class="iv-row">
        <div class="iv-row__left">
          <span class="iv-row__dot" style="background:${TYPE_COLORS[iv.type]||'#64748b'}"></span>
          <div class="iv-row__date">${iv.scheduledDate}</div>
          <div class="iv-row__time">${iv.startTime}-${iv.endTime}</div>
        </div>
        <div class="iv-row__main">
          <div class="iv-row__name">${iv.candidateName} <span style="font-weight:400;font-size:12px;color:var(--color-text-secondary)">${iv.position}</span></div>
          <div class="iv-row__meta">
            ${INTERVIEW_TYPE_LABEL[iv.type]} · 第${iv.round}轮
            ${iv.interviewers?.length ? ' · 👥 '+iv.interviewers.join('、') : ''}
            ${iv.location ? ' · 📍 '+iv.location : ''}
          </div>
        </div>
        <div class="iv-row__right">
          ${statusBadge(iv.status)}
          <div class="iv-row__actions">
            ${iv.status==='scheduled'?`<a href="/interview-assistant.html?interviewId=${iv.id}" class="btn btn-sm btn-primary">开始</a>`:''}
            ${iv.status==='in-progress'?`<a href="/interview-assistant.html?interviewId=${iv.id}" class="btn btn-sm btn-warning">继续</a>`:''}
            ${iv.status==='completed'?`<a href="/reports.html?interviewId=${iv.id}" class="btn btn-sm btn-secondary">报告</a>`:''}
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderScheduleList() {
    const list = document.getElementById('schedule-list');
    if (!list) return;
    const dateEvents = interviewService.getAll().filter(i => i.scheduledDate === selectedDate && i.status !== 'cancelled');
    if (!dateEvents.length) { list.innerHTML = `<div class="schedule-empty">${selectedDate} 暂无面试</div>`; return; }
    list.innerHTML = dateEvents.map(iv => `
      <div class="iv-row">
        <div class="iv-row__left">
          <span class="iv-row__dot" style="background:${TYPE_COLORS[iv.type]||'#64748b'}"></span>
          <span class="iv-row__time">${iv.startTime}-${iv.endTime}</span>
        </div>
        <div class="iv-row__main">
          <div class="iv-row__name">${iv.candidateName} <span style="font-weight:400;font-size:12px;color:var(--color-text-secondary)">${iv.position}</span></div>
          <div class="iv-row__meta">${INTERVIEW_TYPE_LABEL[iv.type]} · 第${iv.round}轮${iv.interviewers?.length?' · 👥 '+iv.interviewers.join('、'):''}${iv.location?' · 📍 '+iv.location:''}</div>
        </div>
        <div class="iv-row__right">${statusBadge(iv.status)}</div>
      </div>
    `).join('');
  }

  // Page layout
  main.innerHTML = `
    <div class="page-header">
      <div><h1 class="page-header__title">面试管理</h1><p class="page-header__subtitle">安排和管理候选人面试</p></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-sm btn-ghost" id="btn-export-slots" title="导出空闲面试时段">📋 空闲时段</button>
        <div class="type-filter" id="type-filter">
          <span class="type-chip active" data-type="">全部</span>
          <span class="type-chip" data-type="onsite">🟦 现场</span>
          <span class="type-chip" data-type="video">🩵 视频</span>
          <span class="type-chip" data-type="phone">🟨 电话</span>
        </div>
      </div>
    </div>

    <div class="interviews-layout">
      <div class="interviews-left">
        <div id="calendar-container"></div>
        <div class="card" style="margin-top:18px">
          <div class="card-header">📋 当日安排 · <span id="schedule-date"></span></div>
          <div class="card-body card-body--tight" id="schedule-list"></div>
        </div>
      </div>
      <div class="interviews-right">
        <div class="card" style="padding:20px">
          <h3 style="font-size:16px;margin-bottom:16px">📅 安排面试</h3>
          <div class="form-group"><label class="form-label">候选人</label><div id="candidate-pick" style="display:flex;align-items:center;gap:6px;padding:8px 12px;border:1px solid var(--border);border-radius:6px;cursor:pointer;background:var(--color-surface)" title="点击选择候选人"><span id="candidate-name" style="flex:1;font-size:13px;color:var(--color-text-secondary)">点击选择候选人</span><span style="font-size:11px;color:var(--color-text-secondary)">▼</span></div><input type="hidden" id="form-resume" value=""></div>
          <div class="form-group"><label class="form-label">面试类型</label><select class="form-select" id="form-type">${Object.entries(INTERVIEW_TYPE_LABEL).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">轮次</label><select class="form-select" id="form-round"><option value="1">第1轮</option><option value="2">第2轮</option><option value="3">第3轮</option></select></div>
          <div class="form-group"><label class="form-label">日期</label><input class="form-input" type="date" id="form-date" value="${selectedDate}"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="form-group"><label class="form-label">开始</label><input class="form-input" type="time" id="form-start" value="14:00"></div>
            <div class="form-group"><label class="form-label">结束</label><input class="form-input" type="time" id="form-end" value="15:00"></div>
          </div>
          <div class="form-group"><label class="form-label">面试官</label><div style="display:flex;gap:6px"><input class="form-input" id="form-iv-input" placeholder="姓名"><button class="btn btn-sm btn-secondary" id="btn-add-iv">添加</button></div><div class="iv-tags" id="form-iv-tags"></div></div>
          <div class="form-group"><label class="form-label">地点</label><input class="form-input" id="form-location" placeholder="会议室或线上链接"></div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary" id="btn-schedule" style="flex:1">确认安排</button>
            <button class="btn btn-sm btn-ghost" id="btn-random-fill" title="随机填充面试信息">🎲</button>
          </div>
        </div>
        </div>
        <div class="card" style="margin-top:16px">
          <div class="card-header">📋 全部面试</div>
          <div class="card-body card-body--tight" id="interview-list"></div>
        </div>
    </div>
  `;

  document.getElementById('schedule-date').textContent = selectedDate;

  // Type filter chips
  document.querySelectorAll('.type-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.type-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      filterType = chip.dataset.type;
      refresh();
    });
  });

  // Interviewer tags
  function renderIvTags() {
    document.getElementById('form-iv-tags').innerHTML = interviewers.map(n => `<span class="skill-tag">${n}<span class="skill-tag__remove" data-name="${n}">×</span></span>`).join('');
  }
  document.getElementById('btn-add-iv').addEventListener('click', () => {
    const input = document.getElementById('form-iv-input');
    const n = input.value.trim();
    if (n && !interviewers.includes(n)) { interviewers.push(n); renderIvTags(); }
    input.value = ''; input.focus();
  });
  document.getElementById('form-iv-tags').addEventListener('click', e => {
    if (e.target.classList.contains('skill-tag__remove')) {
      interviewers = interviewers.filter(n => n !== e.target.dataset.name); renderIvTags();
    }
  });

  // Candidate picker popup
  function showCandidatePicker() {
    var candidates = resumeService.getAll().filter(function(r) { return !r.deleted; });
    candidates.sort(function(a,b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    var searchTerm = '';
    function renderList() {
      var filtered = candidates;
      if (searchTerm) { var q = searchTerm.toLowerCase(); filtered = candidates.filter(function(r) { return r.name.toLowerCase().includes(q) || r.position.toLowerCase().includes(q) || r.skills.some(function(s) { return s.toLowerCase().includes(q); }); }); }
      document.getElementById('picker-list').innerHTML = filtered.length ? filtered.map(function(r) {
        var tags = (r.skills||[]).slice(0,3).map(function(s){return'<span class="tag-pill">'+s+'</span>';}).join('');
        return '<div class="picker-row" data-id="'+r.id+'" data-name="'+r.name+' — '+r.position+'"><div><strong>'+r.name+'</strong> <span style="font-size:12px;color:var(--color-text-secondary)">'+r.position+'</span><div style="margin-top:2px">'+tags+'</div></div><span style="font-size:11px;color:var(--color-text-secondary)">'+r.createdAt.split('T')[0]+'</span></div>';
      }).join('') : '<div class="schedule-empty">无匹配候选人</div>';
    }
    var body = document.createElement('div');
    body.innerHTML = '<input class="form-input" id="picker-search" placeholder="搜索候选人..." style="margin-bottom:12px"><div id="picker-list" style="max-height:400px;overflow-y:auto"></div>';
    Modal.show({ title: '选择候选人 · 按上传时间排序', body: body });
    renderList();
    var overlays = document.querySelectorAll('.modal-overlay');
    var content = overlays[overlays.length-1].querySelector('.modal-content');
    document.getElementById('picker-search').addEventListener('input', function() { searchTerm = this.value; renderList(); });
    content.querySelector('#picker-list').addEventListener('click', function(e) {
      var row = e.target.closest('.picker-row');
      if (!row) return;
      selectedResumeId = row.dataset.id;
      selectedResumeName = row.dataset.name;
      document.getElementById('form-resume').value = selectedResumeId;
      document.getElementById('candidate-name').textContent = selectedResumeName;
      document.getElementById('candidate-name').style.color = 'var(--color-text)';
      overlays.forEach(function(o) { o.remove(); });
    });
    content.addEventListener('click', function(e) {
      if (e.target === content) overlays.forEach(function(o) { o.remove(); });
    });
  }

  document.getElementById('candidate-pick').addEventListener('click', showCandidatePicker);

  // Prefill candidate if came from detail page
  if (candidateId) {
    var pref = resumeService.getById(candidateId);
    if (pref) {
      selectedResumeId = candidateId;
      selectedResumeName = pref.name + ' — ' + pref.position;
      document.getElementById('form-resume').value = selectedResumeId;
      document.getElementById('candidate-name').textContent = selectedResumeName;
      document.getElementById('candidate-name').style.color = 'var(--color-text)';
    }
  }

  // Calendar — time grid
  const calendar = new Calendar(document.getElementById('calendar-container'), {
    events: interviewService.getAll(),
    onSlotSelect: (slot) => {
      document.getElementById('form-date').value = slot.date;
      document.getElementById('form-start').value = slot.startTime;
      document.getElementById('form-end').value = slot.endTime;
      document.getElementById('schedule-date').textContent = slot.date;
      selectedDate = slot.date;
      renderScheduleList();
    },
    onEventClick: (ev) => showEditModal(ev),
  });

  // Edit interview modal
  function showEditModal(iv) {
    const body = document.createElement('div');
    body.innerHTML = `
      <div class="form-group"><label class="form-label">候选人</label><input class="form-input" value="${iv.candidateName}" readonly></div>
      <div class="form-group"><label class="form-label">日期</label><input class="form-input" type="date" id="edit-date" value="${iv.scheduledDate}"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="form-group"><label class="form-label">开始</label><input class="form-input" type="time" id="edit-start" value="${iv.startTime}"></div>
        <div class="form-group"><label class="form-label">结束</label><input class="form-input" type="time" id="edit-end" value="${iv.endTime}"></div>
      </div>
      <div class="form-group"><label class="form-label">类型</label><select class="form-select" id="edit-type">${Object.entries(INTERVIEW_TYPE_LABEL).map(([v,l])=>`<option value="${v}" ${iv.type===v?'selected':''}>${l}</option>`).join('')}</select></div>
      <div class="form-group"><label class="form-label">状态</label><select class="form-select" id="edit-status">
        <option value="scheduled" ${iv.status==='scheduled'?'selected':''}>已安排</option>
        <option value="in-progress" ${iv.status==='in-progress'?'selected':''}>进行中</option>
        <option value="completed" ${iv.status==='completed'?'selected':''}>已完成</option>
        <option value="cancelled" ${iv.status==='cancelled'?'selected':''}>已取消</option>
      </select></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="edit-notes" placeholder="面试备注...">${iv.notes||''}</textarea></div>
    `;
    Modal.show({
      title: iv.candidateName + ' — 编辑面试',
      body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-danger modal-del-btn" style="margin-right:auto">删除</button><button class="btn btn-sm" style="background:#8b5cf6;color:#fff" id="btn-export-invite">📧 导出邀请</button><button class="btn btn-primary modal-save-btn">保存</button>',
    });
    const overlays = document.querySelectorAll('.modal-overlay');
    const content = overlays[overlays.length-1].querySelector('.modal-content');
    content.querySelector('#btn-export-invite').addEventListener('click', () => exportInvitation(iv));
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => overlays.forEach(o=>o.remove()));
    content.querySelector('.modal-del-btn').addEventListener('click', () => {
      if (!confirm('确定删除此面试？')) return;
      interviewService.delete(iv.id);
      Toast.show('已删除');
      document.querySelectorAll('.modal-overlay').forEach(o=>o.remove());
      refresh();
    });
    content.querySelector('.modal-save-btn').addEventListener('click', () => {
      const date = document.getElementById('edit-date').value;
      const start = document.getElementById('edit-start').value;
      const end = document.getElementById('edit-end').value;
      if (!date || !start || !end) { Toast.error('请完善时间'); return; }
      // Duplicate check (exclude self)
      const dup = interviewService.getAll().filter(i => i.id!==iv.id).some(i => i.scheduledDate===date && start < i.endTime && end > i.startTime);
      if (dup) { Toast.error('该时段已存在面试安排'); return; }
      interviewService.update(iv.id, { scheduledDate: date, startTime: start, endTime: end, type: document.getElementById('edit-type').value, status: document.getElementById('edit-status').value, notes: document.getElementById('edit-notes').value });
      Toast.show('已更新');
      document.getElementById('form-resume').value = '';
      document.getElementById('form-type').selectedIndex = 0;
      document.getElementById('form-round').value = '1';
      document.getElementById('form-start').value = '14:00';
      document.getElementById('form-end').value = '15:00';
      document.getElementById('form-location').value = '';
      refresh(); overlays.forEach(o=>o.remove());
    });
  }

  // Schedule — with duplicate check
  document.getElementById('btn-schedule').addEventListener('click', () => {
    const resumeId = document.getElementById('form-resume').value;
    if (!resumeId) { Toast.error('请选择候选人'); return; }
    const resume = resumeService.getById(resumeId);
    const date = document.getElementById('form-date').value;
    const start = document.getElementById('form-start').value;
    const end = document.getElementById('form-end').value;
    if (!date || !start || !end || !interviewers.length) { Toast.error('请完善信息'); return; }
    const dup = interviewService.getAll().some(i => i.scheduledDate === date && start < i.endTime && end > i.startTime);
    if (dup) { Toast.error('该时段已存在面试安排，请选择其他时间'); return; }
    const newIv = interviewService.create({
      resumeId, candidateName: resume.name, position: resume.position,
      type: document.getElementById('form-type').value,
      round: parseInt(document.getElementById('form-round').value),
      scheduledDate: date, startTime: start, endTime: end,
      interviewers: [...interviewers], location: document.getElementById('form-location').value,
    });
    resumeService.update(resumeId, { status: 'interviewed' });
    // Reset form fields
    document.getElementById('form-resume').value = '';
    document.getElementById('form-type').selectedIndex = 0;
    document.getElementById('form-round').value = '1';
    document.getElementById('form-start').value = '14:00';
    document.getElementById('form-end').value = '15:00';
    document.getElementById('form-location').value = '';
    refresh();
    // Show edit modal for the new interview
    showEditModal(newIv);
  });

  // Export invitation — preview & edit modal, then copy
  function exportInvitation(iv) {
    var typeLabel = INTERVIEW_TYPE_LABEL[iv.type] || iv.type;
    var location = iv.location || '待定';
    var text = '📋 面试邀请\n' +
      '━━━━━━━━━━━━━━━━\n' +
      '候选人：' + iv.candidateName + '\n' +
      '职位：' + iv.position + '\n' +
      '日期：' + iv.scheduledDate + '\n' +
      '时间：' + iv.startTime + ' - ' + iv.endTime + '\n' +
      '类型：' + typeLabel + ' · 第' + iv.round + '轮\n' +
      '地点：' + location + '\n' +
      '面试官：' + (iv.interviewers||[]).join('、') + '\n' +
      '━━━━━━━━━━━━━━━━\n' +
      '请准时参加面试，如有变动请提前联系HR。';
    var body = document.createElement('div');
    body.innerHTML = '<textarea class="form-textarea" id="invite-text" style="min-height:200px;font-family:monospace;white-space:pre-wrap">' + text.replace(/</g,'&lt;') + '</textarea>';
    Modal.show({
      title: '📧 导出面试邀请',
      body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary" id="btn-copy-invite">📋 复制内容</button>',
    });
    var overlays = document.querySelectorAll('.modal-overlay');
    var content = overlays[overlays.length-1].querySelector('.modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => overlays.forEach(o=>o.remove()));
    content.querySelector('#btn-copy-invite').addEventListener('click', () => {
      var ta = document.createElement('textarea');
      ta.value = document.getElementById('invite-text').value;
      ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      Toast.show('面试邀请已复制到剪贴板');
      overlays.forEach(o=>o.remove());
    });
  }

  // Export free slots
  document.getElementById('btn-export-slots').addEventListener('click', () => {
    var days = parseInt(prompt('导出未来几天？', '7')) || 7;
    var start = new Date();
    var slots = [];
    var weekdays = ['周日','周一','周二','周三','周四','周五','周六'];
    for (var d = 0; d < days; d++) {
      var date = new Date(start); date.setDate(date.getDate() + d);
      var ds = date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
      var dayInterviews = interviewService.getAll().filter(function(i) { return i.scheduledDate === ds && i.status !== 'cancelled'; });
      // Build busy intervals
      var busy = dayInterviews.map(function(i) {
        var sh = parseInt(i.startTime.split(':')[0]) + (parseInt(i.startTime.split(':')[1])||0)/60;
        var eh = parseInt(i.endTime.split(':')[0]) + (parseInt(i.endTime.split(':')[1])||0)/60;
        return { start: sh, end: eh };
      }).sort(function(a,b) { return a.start - b.start; });
      // Find free slots 9:00-18:00
      var free = [], cursor = 9;
      busy.forEach(function(b) {
        if (cursor < b.start - 0.01) free.push({ start: cursor, end: b.start });
        cursor = Math.max(cursor, b.end);
      });
      if (cursor < 18) free.push({ start: cursor, end: 18 });
      // Format free slots
      var fmt = function(h) { var hh = Math.floor(h), mm = Math.round((h-hh)*60); if (mm===60) { hh++; mm=0; } return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'); };
      var slotStrs = free.map(function(f) { return fmt(f.start)+'-'+fmt(f.end); });
      if (slotStrs.length) {
        slots.push(date.getFullYear() + '年' + (date.getMonth()+1) + '月' + date.getDate() + '日（' + weekdays[date.getDay()] + '）：' + slotStrs.join('，'));
      }
    }
    var text = '📋 空闲面试时段\n' + '━━━━━━━━━━━━━━━━\n' + slots.join('\n');
    // Preview & edit modal
    var body = document.createElement('div');
    body.innerHTML = '<textarea class="form-textarea" id="slots-text" style="min-height:220px;font-family:monospace;white-space:pre-wrap">' + text + '</textarea>';
    Modal.show({ title: '📋 空闲面试时段', body, footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary" id="btn-copy-slots">📋 复制</button>' });
    var overlays = document.querySelectorAll('.modal-overlay');
    var content = overlays[overlays.length-1].querySelector('.modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', function() { overlays.forEach(function(o) { o.remove(); }); });
    content.querySelector('#btn-copy-slots').addEventListener('click', function() {
      var ta = document.createElement('textarea');
      ta.value = document.getElementById('slots-text').value;
      ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      Toast.show('空闲时段已复制到剪贴板');
      overlays.forEach(function(o) { o.remove(); });
    });
  });

  // Random fill
  document.getElementById('btn-random-fill').addEventListener('click', () => {
    const resumes = resumeService.getAll().filter(r => !r.deleted);
    if (!resumes.length) { Toast.warning('请先生成简历'); return; }
    const r = resumes[Math.floor(Math.random() * resumes.length)];
    document.getElementById('form-resume').value = r.id;
    const types = ['phone','video','onsite'];
    document.getElementById('form-type').value = types[Math.floor(Math.random() * types.length)];
    document.getElementById('form-round').value = Math.ceil(Math.random() * 3);
    // Random date next 7 days
    const d = new Date(); d.setDate(d.getDate() + Math.floor(Math.random() * 7));
    document.getElementById('form-date').value = d.toISOString().split('T')[0];
    const sh = 8 + Math.floor(Math.random() * 9);
    const sm = Math.random() > 0.5 ? '30' : '00';
    const eh = sh + 1 + Math.floor(Math.random() * 2);
    const em = Math.random() > 0.5 ? '30' : '00';
    document.getElementById('form-start').value = String(sh).padStart(2,'0')+':'+sm;
    document.getElementById('form-end').value = String(eh).padStart(2,'0')+':'+em;
    document.getElementById('form-iv-input').value = '';
    interviewers = ['王经理', '李主管', '张总监', '陈组长'].slice(0, 1 + Math.floor(Math.random() * 2));
    renderIvTags();
    document.getElementById('form-location').value = ['会议室 A301', '会议室 B202', '腾讯会议 888-000-999', 'Zoom 会议室'][Math.floor(Math.random()*4)];
    Toast.show(`已随机填入：${r.name}`);
  });

  // Delete
  document.getElementById('interview-list').addEventListener('click', e => {
    const del = e.target.closest('.delete-iv-btn');
    if (del && confirm('删除此面试？')) { interviewService.delete(del.dataset.id); Toast.show('已删除'); refresh(); }
  });

  renderIvTags(); refresh();
});
