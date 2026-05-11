import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { Toast } from '../components/toast.js';
import { statusBadge } from '../components/status-badge.js';
import { ResumeService } from '../services/resume-service.js';
import { AIService } from '../services/ai-service.js';
import { RESUME_STATUS_LABEL, RESUME_SOURCE_LABEL } from '../models/resume.js';
import { formatDate } from '../utils/format.js';
import { clearEl, createEl } from '../utils/dom.js';

const REVIEW_QUEUE_KEY = 'review_queue';
const REVIEW_INDEX_KEY = 'review_index';
const REVIEW_HISTORY_KEY = 'review_history';
const REVIEW_LOG_KEY = 'review_log';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('resumes');
  const resumeService = new ResumeService();

  const params = new URLSearchParams(window.location.search);
  const directId = params.get('id');
  const reviewType = params.get('type') || 'new'; // 'new' or 'pending'

  let queue = [];
  let currentIndex = 0;
  let history = [];

  function initQueue() {
    const candidates = resumeService.getByStatus(reviewType);
    queue = candidates.map(r => r.id);

    // Clear old log if starting fresh (no ?id param)
    if (!directId && queue.length > 0) {
      const saved = sessionStorage.getItem(REVIEW_QUEUE_KEY);
      if (!saved) sessionStorage.removeItem(REVIEW_LOG_KEY);
    }

    // Restore from session if available
    const saved = sessionStorage.getItem(REVIEW_QUEUE_KEY);
    if (saved) {
      const savedQueue = JSON.parse(saved);
      // Filter to still-valid IDs (still 'new')
      queue = savedQueue.filter(id => {
        const r = resumeService.getById(id);
        return r && r.status === reviewType;
      });
    }

    if (queue.length === 0) {
      sessionStorage.removeItem(REVIEW_QUEUE_KEY);
      sessionStorage.removeItem(REVIEW_INDEX_KEY);
      sessionStorage.removeItem(REVIEW_HISTORY_KEY);
      return;
    }

    // Save queue
    sessionStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(queue));

    // Determine starting index
    if (directId && queue.includes(directId)) {
      currentIndex = queue.indexOf(directId);
    } else {
      const savedIdx = sessionStorage.getItem(REVIEW_INDEX_KEY);
      currentIndex = savedIdx ? Math.min(parseInt(savedIdx), queue.length - 1) : 0;
    }

    // Restore history
    const savedHistory = sessionStorage.getItem(REVIEW_HISTORY_KEY);
    history = savedHistory ? JSON.parse(savedHistory) : [];
  }

  function saveState() {
    sessionStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(queue));
    sessionStorage.setItem(REVIEW_INDEX_KEY, String(currentIndex));
    sessionStorage.setItem(REVIEW_HISTORY_KEY, JSON.stringify(history));
  }

  function getCurrentResume() {
    if (queue.length === 0 || currentIndex >= queue.length) return null;
    const r = resumeService.getById(queue[currentIndex]);
    // If current resume no longer has the expected review status, advance
    if (r && r.status !== reviewType) {
      advanceToNext();
      saveState();
      if (currentIndex >= queue.length) return null;
      return resumeService.getById(queue[currentIndex]);
    }
    return r;
  }

  function render() {
    clearEl(main);

    if (queue.length === 0 || currentIndex >= queue.length) {
      const savedLog = JSON.parse(sessionStorage.getItem(REVIEW_LOG_KEY) || '[]');
      renderSummary(savedLog);
      return;
    }

    const resume = getCurrentResume();
    if (!resume) {
      const savedLog = JSON.parse(sessionStorage.getItem(REVIEW_LOG_KEY) || '[]');
      renderSummary(savedLog);
      return;
    }

    const aiScore = AIService.scoreResume(resume);
    const aiTags = AIService.generateTags(resume);
    const aiSummary = AIService.generateSummary(resume);
    const scoreColor = aiScore >= 85 ? 'success' : aiScore >= 65 ? 'warning' : 'danger';

    main.innerHTML = `
      <!-- Review Progress Bar -->
      <div class="review-bar">
        <div class="review-bar__progress">
          审阅进度 <strong>${currentIndex + 1}</strong> / ${queue.length}
        </div>
        <div class="review-bar__nav">
          <button class="btn btn-sm btn-secondary" id="btn-prev" ${history.length === 0 ? 'disabled' : ''}>← 上一份</button>
          <button class="btn btn-sm btn-ghost" id="btn-back-list">返回列表</button>
        </div>
      </div>

      <!-- Candidate Header -->
      <div class="card" style="margin-bottom:var(--space-6)">
        <div class="card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
            <div>
              <div class="candidate-name">${resume.name}</div>
              <div class="candidate-position">${resume.position}</div>
              <div style="margin-top:var(--space-2);display:flex;align-items:center;gap:12px;flex-wrap:wrap">
                ${statusBadge(resume.status)}
                <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">来源: ${RESUME_SOURCE_LABEL[resume.source] || resume.source}</span>
                <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${formatDate(resume.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Analysis -->
      <div class="card" style="margin-bottom:var(--space-6);border-left:4px solid var(--color-${scoreColor})">
        <div class="card-header" style="display:flex;align-items:center;gap:12px">
          🤖 AI 智能分析
          <span class="badge badge-${scoreColor}">综合评分 ${aiScore}/100</span>
        </div>
        <div class="card-body">
          <p style="font-size:var(--font-size-sm);line-height:var(--line-height-relaxed);margin-bottom:var(--space-3)">${aiSummary}</p>
          <div class="section-title">🏷 自动标签</div>
          <div class="detail-skills">${aiTags.map(t => `<span class="tag-pill tag-pill--large">${t}</span>`).join('')}</div>
        </div>
      </div>

      <!-- Detail Grid -->
      <div class="detail-grid">
        <div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">📧 联系方式</div>
              <div class="detail-field"><div class="detail-field__label">邮箱</div><div class="detail-field__value">${resume.email || '-'}</div></div>
              <div class="detail-field"><div class="detail-field__label">电话</div><div class="detail-field__value">${resume.phone || '-'}</div></div>
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">💡 技能</div>
              <div class="detail-skills">${resume.skills.length ? resume.skills.map(s => `<span class="skill-tag">${s}</span>`).join('') : '<span class="detail-empty">暂无</span>'}</div>
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">🎓 教育</div>
              ${resume.education.length ? resume.education.map(e => `<div style="margin-bottom:8px"><strong style="font-size:14px">${e.school}</strong><div style="font-size:12px;color:var(--color-text-secondary)">${e.degree} · ${e.major} · ${e.startYear}-${e.endYear}</div></div>`).join('') : '<span class="detail-empty">暂无</span>'}
            </div>
          </div>
        </div>
        <div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">💼 工作经历</div>
              ${resume.experience.length ? resume.experience.map(exp => `<div style="margin-bottom:12px"><strong style="font-size:14px">${exp.title} · ${exp.company}</strong><div style="font-size:12px;color:var(--color-text-secondary)">${exp.startDate} ~ ${exp.endDate}</div><div style="font-size:13px;color:var(--color-text-secondary);margin-top:4px">${exp.description}</div></div>`).join('') : '<span class="detail-empty">暂无</span>'}
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">📝 备注</div>
              <textarea class="form-textarea" id="review-notes" style="min-height:80px">${resume.notes || ''}</textarea>
            </div>
          </div>
        </div>
      </div>

      <!-- Review Actions -->
      <div class="review-actions">
        <button class="review-btn review-btn--reject" id="btn-reject">
          <span class="review-btn__icon">✗</span>
          <span class="review-btn__label">淘汰</span>
        </button>
        <button class="review-btn review-btn--pending" id="btn-pending">
          <span class="review-btn__icon">⏸</span>
          <span class="review-btn__label">待定</span>
        </button>
        <button class="review-btn review-btn--pass" id="btn-pass">
          <span class="review-btn__icon">✓</span>
          <span class="review-btn__label">通过</span>
        </button>
      </div>
      <div class="review-hint">💡 快捷键：← 淘汰  ↓ 待定  → 通过</div>
    `;

    // Button events
    document.getElementById('btn-pass').addEventListener('click', () => handleDecision('passed', '通过'));
    document.getElementById('btn-pending').addEventListener('click', () => handleDecision('pending', '待定'));
    document.getElementById('btn-reject').addEventListener('click', () => handleDecision('rejected', '淘汰'));
    document.getElementById('btn-prev').addEventListener('click', goBack);
    document.getElementById('btn-back-list').addEventListener('click', () => {
      sessionStorage.removeItem(REVIEW_QUEUE_KEY);
      sessionStorage.removeItem(REVIEW_INDEX_KEY);
      sessionStorage.removeItem(REVIEW_HISTORY_KEY);
      window.location.href = '/resumes.html';
    });

    // Save notes on input
    document.getElementById('review-notes').addEventListener('input', (e) => {
      resumeService.update(resume.id, { notes: e.target.value });
    });
  }

  function handleDecision(newStatus, label) {
    const resume = getCurrentResume();
    if (!resume) return;

    const notesEl = document.getElementById('review-notes');
    if (notesEl) resumeService.update(resume.id, { notes: notesEl.value });

    resumeService.update(resume.id, { status: newStatus });
    Toast.show(`${resume.name} → ${label}`);

    // Log decision
    const log = JSON.parse(sessionStorage.getItem(REVIEW_LOG_KEY) || '[]');
    log.push({
      id: resume.id,
      name: resume.name,
      position: resume.position,
      status: newStatus,
      statusLabel: RESUME_STATUS_LABEL[newStatus] || newStatus,
      summary: AIService.generateSummary(resume).substring(0, 80) + '...',
      time: new Date().toISOString(),
    });
    sessionStorage.setItem(REVIEW_LOG_KEY, JSON.stringify(log));

    history.push(currentIndex);
    advanceToNext();
    saveState();

    if (currentIndex >= queue.length) {
      sessionStorage.removeItem(REVIEW_QUEUE_KEY);
      sessionStorage.removeItem(REVIEW_INDEX_KEY);
      sessionStorage.removeItem(REVIEW_HISTORY_KEY);
      renderSummary(log);
    } else {
      render();
    }
  }

  function advanceToNext() {
    // Move forward to find the next still-new resume
    for (let i = currentIndex + 1; i < queue.length; i++) {
      const r = resumeService.getById(queue[i]);
      if (r && r.status === reviewType) { currentIndex = i; return; }
    }
    // No more new resumes ahead, check from start
    for (let i = 0; i < currentIndex; i++) {
      const r = resumeService.getById(queue[i]);
      if (r && r.status === reviewType) { currentIndex = i; return; }
    }
    // None left
    currentIndex = queue.length;
  }

  function goBack() {
    if (history.length === 0) return;
    currentIndex = history.pop();
    saveState();
    render();
  }

  function renderSummary(log) {
    const pending = log.filter(l => l.status === 'pending');
    const reviewed = log.filter(l => l.status !== 'pending');

    const statusCounts = {};
    log.forEach(l => { statusCounts[l.statusLabel] = (statusCounts[l.statusLabel] || 0) + 1; });
    const countSummary = Object.entries(statusCounts).map(([k, v]) => `${k} ${v} 人`).join(' · ');

    main.innerHTML = `
      <div class="review-empty">
        <div class="review-empty__icon">🎉</div>
        <div class="review-empty__title">审阅完成</div>
        <div class="review-empty__desc">本次共审阅 ${log.length} 份简历 · ${countSummary}</div>
        <a href="/resumes.html" class="btn btn-primary" style="margin-bottom:var(--space-6)">返回简历列表</a>
      </div>

      ${reviewed.length > 0 ? `
      <div class="card" style="margin-bottom:var(--space-6)">
        <div class="card-header">📋 已审阅 · ${reviewed.length} 人</div>
        <div class="card-body card-body--tight">
          <table class="data-table">
            <thead><tr><th>姓名</th><th>职位</th><th>AI摘要</th><th>结果</th></tr></thead>
            <tbody>
              ${reviewed.map(l => `
                <tr>
                  <td style="font-weight:var(--font-weight-medium)">${l.name}</td>
                  <td style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${l.position}</td>
                  <td style="font-size:var(--font-size-xs);color:var(--color-text-secondary);max-width:300px">${l.summary}</td>
                  <td>${statusBadge(l.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : ''}

      ${pending.length > 0 ? `
      <div class="card" style="border-left:4px solid var(--color-warning)">
        <div class="card-header" style="display:flex;align-items:center;justify-content:space-between">
          <span>⏸ 待定 · ${pending.length} 人</span>
          <div style="display:flex;gap:var(--space-2)">
            <button class="btn btn-sm btn-secondary" id="btn-wait-later">等等再看</button>
            <button class="btn btn-sm btn-warning" id="btn-review-again">再看一次</button>
          </div>
        </div>
        <div class="card-body card-body--tight">
          <table class="data-table">
            <thead><tr><th>姓名</th><th>职位</th><th>AI摘要</th></tr></thead>
            <tbody>
              ${pending.map(l => `
                <tr>
                  <td style="font-weight:var(--font-weight-medium)">${l.name}</td>
                  <td style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${l.position}</td>
                  <td style="font-size:var(--font-size-xs);color:var(--color-text-secondary);max-width:300px">${l.summary}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : ''}
    `;

    // "等等再看" — keep pending as-is
    const waitBtn = document.getElementById('btn-wait-later');
    if (waitBtn) waitBtn.addEventListener('click', () => {
      sessionStorage.removeItem(REVIEW_LOG_KEY);
      Toast.show('待定简历已保留，可在简历列表查看');
      window.location.href = '/resumes.html';
    });

    // "再看一次" — restart review with pending only
    const againBtn = document.getElementById('btn-review-again');
    if (againBtn) againBtn.addEventListener('click', () => {
      // Collect all pending IDs — as long as the resume still exists
      const pendingIds = pending.map(l => l.id).filter(id => {
        return id && resumeService.getById(id);
      });
      if (pendingIds.length === 0) {
        Toast.warning('没有可重新审阅的简历');
        return;
      }
      sessionStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(pendingIds));
      sessionStorage.setItem(REVIEW_INDEX_KEY, '0');
      sessionStorage.removeItem(REVIEW_HISTORY_KEY);
      sessionStorage.removeItem(REVIEW_LOG_KEY);
      Toast.show(`重新审阅 ${pendingIds.length} 份待定简历`);
      window.location.href = `/review.html?type=pending`;
    });
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); handleDecision('passed', '通过'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); handleDecision('pending', '待定'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); handleDecision('rejected', '淘汰'); }
    else if (e.key === 'Backspace' && !e.target.closest('textarea')) { e.preventDefault(); goBack(); }
  });

  // Initialize
  initQueue();
  render();
});
