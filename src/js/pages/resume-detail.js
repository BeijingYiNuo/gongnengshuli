import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { Toast } from '../components/toast.js';
import { Modal } from '../components/modal.js';
import { statusBadge } from '../components/status-badge.js';
import { ResumeService } from '../services/resume-service.js';
import { AIService } from '../services/ai-service.js';
import { RESUME_STATUS_LABEL, RESUME_SOURCE_LABEL } from '../models/resume.js';
import { formatDate } from '../utils/format.js';
import { clearEl, createEl } from '../utils/dom.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('resumes');
  const resumeService = new ResumeService();
  const params = new URLSearchParams(window.location.search);
  const resumeId = params.get('id');
  if (!resumeId) { main.innerHTML = '<div class="empty-state"><div class="empty-state__title">缺少简历 ID</div></div>'; return; }
  const resume = resumeService.getById(resumeId);
  if (!resume) { main.innerHTML = '<div class="empty-state"><div class="empty-state__title">简历不存在</div></div>'; return; }

  const aiScore = AIService.scoreResume(resume);
  const aiTags = AIService.generateTags(resume);
  const aiSummary = AIService.generateSummary(resume);
  const expYears = AIService.estimateYears(resume);
  const scoreColor = aiScore >= 85 ? 'success' : aiScore >= 65 ? 'warning' : 'danger';

  function render() {
    clearEl(main);

    // Header
    const header = createEl('div', { className: 'detail-header' });
    header.innerHTML = `
      <a href="/resumes.html" class="detail-header__back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>返回列表
      </a>
      <div class="detail-header__actions">
        <button class="btn btn-sm btn-review review-pass" id="btn-pass">✓ 通过</button>
        <button class="btn btn-sm btn-review review-pending" id="btn-pending">⏸ 待定</button>
        <button class="btn btn-sm btn-review review-reject" id="btn-reject">✗ 淘汰</button>
        <a href="/interviews.html?candidateId=${resume.id}" class="btn btn-primary btn-sm">安排面试</a>
        <button class="btn btn-danger btn-sm" id="btn-delete">删除简历</button>
      </div>
    `;
    main.appendChild(header);

    // Candidate header
    const cardHeader = createEl('div', { className: 'card', style: 'margin-bottom: var(--space-6)' });
    cardHeader.innerHTML = `
      <div class="card-body">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
          <div>
            <div class="candidate-name">${resume.name}</div>
            <div class="candidate-position">${resume.position}</div>
            <div style="margin-top:var(--space-2);display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;">
              ${statusBadge(resume.status)}
              <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary);">来源: ${RESUME_SOURCE_LABEL[resume.source] || resume.source}</span>
              <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary);">更新于 ${formatDate(resume.updatedAt)}</span>
            </div>
          </div>
          <select class="status-select" id="status-select">
            ${Object.entries(RESUME_STATUS_LABEL).map(([v, l]) => `<option value="${v}" ${v === resume.status ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
      </div>
    `;
    main.appendChild(cardHeader);

    // AI Analysis card
    const aiCard = createEl('div', { className: 'card', style: 'margin-bottom: var(--space-6);border-left: 4px solid var(--color-' + scoreColor + ')' });
    aiCard.innerHTML = `
      <div class="card-header" style="display:flex;align-items:center;gap:12px">
        🤖 AI 智能分析
        <span class="badge badge-${scoreColor}">综合评分 ${aiScore}/100</span>
        <span style="font-size:12px;color:var(--color-text-secondary)">经验约 ${expYears} 年</span>
      </div>
      <div class="card-body">
        <p style="font-size:var(--font-size-sm);line-height:var(--line-height-relaxed);margin-bottom:var(--space-4)">${aiSummary}</p>
        <div class="section-title">🏷 自动标签</div>
        <div class="detail-skills" style="margin-bottom:var(--space-3)">
          ${aiTags.map(t => `<span class="tag-pill tag-pill--large">${t}</span>`).join('')}
        </div>
      </div>
    `;
    main.appendChild(aiCard);

    // Detail grid
    const grid = createEl('div', { className: 'detail-grid' });

    // Left
    const leftCol = createEl('div');
    leftCol.appendChild(buildSection('📧 联系方式', `
      <div class="detail-field"><div class="detail-field__label">邮箱</div><div class="detail-field__value">${resume.email || '-'}</div></div>
      <div class="detail-field"><div class="detail-field__label">电话</div><div class="detail-field__value">${resume.phone || '-'}</div></div>
      <div class="detail-field"><div class="detail-field__label">附件</div><div class="detail-field__value">${resume.fileName || '无'}</div></div>
    `));
    leftCol.appendChild(buildSection('💡 技能', `
      <div class="detail-skills">${resume.skills.length ? resume.skills.map(s => `<span class="skill-tag">${s}</span>`).join('') : '<span class="detail-empty">暂无</span>'}</div>
    `));
    leftCol.appendChild(buildSection('🎓 教育经历', resume.education.length
      ? `<div class="timeline">${resume.education.map(e => `<div class="timeline__item"><div class="timeline__title">${e.school}</div><div class="timeline__subtitle">${e.degree} · ${e.major} · ${e.startYear}-${e.endYear}</div></div>`).join('')}</div>`
      : '<span class="detail-empty">暂无</span>'));
    grid.appendChild(leftCol);

    // Right
    const rightCol = createEl('div');
    rightCol.appendChild(buildSection('💼 工作经历', resume.experience.length
      ? `<div class="timeline">${resume.experience.map(exp => `<div class="timeline__item"><div class="timeline__title">${exp.title} · ${exp.company}</div><div class="timeline__subtitle">${exp.startDate} ~ ${exp.endDate}</div><div class="timeline__desc">${exp.description}</div></div>`).join('')}</div>`
      : '<span class="detail-empty">暂无</span>'));
    rightCol.appendChild(buildSection('📝 备注', `
      <textarea class="form-textarea" id="notes-textarea" style="min-height:120px">${resume.notes || resume.summary || ''}</textarea>
      <button class="btn btn-secondary btn-sm" id="btn-save-notes" style="margin-top:var(--space-2)">保存备注</button>
    `));
    grid.appendChild(rightCol);
    main.appendChild(grid);
  }

  function buildSection(title, content) {
    const el = createEl('div', { className: 'detail-section card' });
    el.innerHTML = `<div class="card-body"><div class="detail-section__title">${title}</div>${content}</div>`;
    return el;
  }

  render();

  // Quick review
  main.addEventListener('click', (e) => {
    if (e.target.id === 'btn-pass') { resumeService.update(resumeId, { status: 'passed' }); resume.status = 'passed'; Toast.show('已通过审阅'); render(); }
    if (e.target.id === 'btn-pending') { resumeService.update(resumeId, { status: 'new' }); resume.status = 'new'; Toast.show('已标记待定'); render(); }
    if (e.target.id === 'btn-reject') { resumeService.update(resumeId, { status: 'rejected' }); resume.status = 'rejected'; Toast.show('已淘汰，进入人才库'); render(); }
    if (e.target.id === 'btn-save-notes') { const n = document.getElementById('notes-textarea').value; resumeService.update(resumeId, { notes: n }); resume.notes = n; Toast.show('备注已保存'); }
    if (e.target.id === 'btn-delete') {
      Modal.confirm({ title: '确认删除', message: `确定要删除 ${resume.name} 的简历吗？`, danger: true, onConfirm: () => { resumeService.delete(resumeId); Toast.show('简历已删除'); window.location.href = '/resumes.html'; } });
    }
  });

  main.addEventListener('change', (e) => {
    if (e.target.id === 'status-select') { resumeService.update(resumeId, { status: e.target.value }); resume.status = e.target.value; Toast.show('状态已更新'); render(); }
  });
});
