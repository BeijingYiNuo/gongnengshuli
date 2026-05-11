import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { Toast } from '../components/toast.js';
import { Modal } from '../components/modal.js';
import { statusBadge } from '../components/status-badge.js';
import { statCardHtml } from '../components/stat-card.js';
import { ResultService } from '../services/result-service.js';
import { ResumeService } from '../services/resume-service.js';
import { ReportService } from '../services/report-service.js';

const STAGES = [
  { key: 'in-review', label: '审核中', color: '#0891b2' },
  { key: 'offer-pending', label: 'Offer待发', color: '#f59e0b' },
  { key: 'offer-sent', label: '已发送', color: '#2563eb' },
  { key: 'offer-accepted', label: '已接受', color: '#16a34a' },
  { key: 'offer-declined', label: '已拒绝', color: '#dc2626' },
  { key: 'rejected', label: '已淘汰', color: '#78716c' },
];

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('results');
  const resultService = new ResultService();
  const resumeService = new ResumeService();
  const reportService = new ReportService();

  function refresh() { render(); }

  function render() {
    const pipeline = resultService.getPipeline();
    const total = Object.values(pipeline).reduce((s, arr) => s + arr.length, 0);

    const barHtml = STAGES.map((stage, i) => {
      const items = pipeline[stage.key] || [];
      return `
        <div class="pipe-item pipe-item--${stage.key}" data-stage="${stage.key}">
          <span class="pipe-item__dot" style="background:${stage.color}"></span>
          <span class="pipe-item__label">${stage.label}</span>
          <span class="pipe-item__count">${items.length}</span>
        </div>
        ${i < STAGES.length - 1 ? '<span class="pipe-arrow">→</span>' : ''}
      `;
    }).join('');

    main.innerHTML = `
      <div class="page-header">
        <div><h1 class="page-header__title">录用管理</h1><p class="page-header__subtitle">管理候选人录用决策和Offer流程 · 共 ${total} 人</p></div>
      </div>

      <div class="pipe-bar" id="pipe-bar">
        ${barHtml}
      </div>

      <div class="results-actions">
        <button class="btn btn-primary" id="btn-add-result">添加录用决策</button>
        <button class="btn btn-secondary" id="btn-offer">发送Offer</button>
      </div>

      <div class="stat-grid">
        ${statCardHtml({ title: '📊 审核中', value: pipeline['in-review'].length + pipeline['offer-pending'].length })}
        ${statCardHtml({ title: '📨 Offer发放', value: pipeline['offer-sent'].length })}
        ${statCardHtml({ title: '✅ 已入职', value: pipeline['offer-accepted'].length })}
        ${statCardHtml({ title: '❌ 已淘汰', value: pipeline['rejected'].length + pipeline['offer-declined'].length })}
      </div>
    `;

    document.getElementById('btn-add-result')?.addEventListener('click', showAddResultModal);
    document.getElementById('btn-offer')?.addEventListener('click', showOfferModal);

    // Click status bar item → show candidates list modal
    document.querySelectorAll('.pipe-item').forEach(item => {
      item.addEventListener('click', () => {
        const stageKey = item.dataset.stage;
        const stage = STAGES.find(s => s.key === stageKey);
        const items = pipeline[stageKey] || [];
        showStageModal(stage, items);
      });
    });
  }

  // ↓ Modal: list all candidates in a stage, click to open detail
  function showStageModal(stage, items) {
    const body = document.createElement('div');
    if (items.length === 0) {
      body.innerHTML = `<div class="empty-state"><div class="empty-state__desc">该阶段暂无候选人</div></div>`;
    } else {
      body.innerHTML = items.map(r => `
        <div class="pipe-card" data-id="${r.id}">
          <div class="pipe-card__main">
            <div class="pipe-card__name">${r.candidateName}</div>
            <div class="pipe-card__pos">${r.position}</div>
          </div>
          ${r.offerDetails ? `<div class="pipe-card__offer">${r.offerDetails.salary} · ${r.offerDetails.startDate}</div>` : ''}
          <div class="pipe-card__arrow">›</div>
        </div>
      `).join('');
    }

    Modal.show({
      title: `${stage.label} — ${items.length} 人`,
      body,
      footer: '<button class="btn btn-secondary modal-close-btn">关闭</button>',
    });

    const overlay = document.querySelectorAll('.modal-overlay');
    const lastOverlay = overlay[overlay.length - 1];
    const content = lastOverlay.querySelector('.modal-content');
    content.querySelector('.modal-close-btn').addEventListener('click', () => {
      overlay.forEach(o => o.remove());
    });

    // Click a candidate → show detail modal
    content.querySelectorAll('.pipe-card').forEach(card => {
      card.addEventListener('click', () => {
        const result = resultService.getById(card.dataset.id);
        if (result) {
          overlay.forEach(o => o.remove());
          showResultDetail(result);
        }
      });
    });
  }

  // ↓ Existing: add decision
  function showAddResultModal() {
    const resumes = resumeService.getAll();
    const existingResults = resultService.getAll().map(r => r.resumeId);
    const candidates = resumes.filter(r => !existingResults.includes(r.id));
    if (candidates.length === 0) { Toast.warning('没有新的待决策候选人'); return; }

    const options = candidates.map(r => `<option value="${r.id}">${r.name} — ${r.position}</option>`).join('');
    const body = document.createElement('div');
    body.innerHTML = `
      <div class="form-group"><label class="form-label">选择候选人</label><select class="form-select" id="result-candidate">${options}</select></div>
      <div class="form-group"><label class="form-label">决策</label><select class="form-select" id="result-decision"><option value="pending">待定</option><option value="offer">发Offer</option><option value="rejected">已淘汰</option><option value="hold">暂缓</option></select></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="result-comments"></textarea></div>
    `;

    Modal.show({
      title: '添加录用决策', body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-confirm-btn">确认</button>',
    });

    const overlay = document.querySelectorAll('.modal-overlay');
    const content = overlay[overlay.length - 1].querySelector('.modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => { overlay.forEach(o => o.remove()); });
    content.querySelector('.modal-confirm-btn').addEventListener('click', () => {
      const resumeId = document.getElementById('result-candidate').value;
      const resume = resumeService.getById(resumeId);
      const decision = document.getElementById('result-decision').value;
      const status = decision === 'offer' ? 'offer-pending' : decision === 'rejected' ? 'rejected' : 'in-review';
      resultService.create({
        resumeId, candidateName: resume.name, position: resume.position, decision, status,
        comments: document.getElementById('result-comments').value,
        reportIds: reportService.getAll({ resumeId }).map(r => r.id),
      });
      Toast.show('录用决策已添加');
      render();
      overlay.forEach(o => o.remove());
    });
  }

  // ↓ Existing: send offer
  function showOfferModal() {
    const pending = resultService.getByStatus('offer-pending');
    if (pending.length === 0) { Toast.warning('没有待发Offer的候选人'); return; }
    const options = pending.map(r => `<option value="${r.id}">${r.candidateName} — ${r.position}</option>`).join('');
    const body = document.createElement('div');
    body.innerHTML = `
      <div class="form-group"><label class="form-label">候选人</label><select class="form-select" id="offer-candidate">${options}</select></div>
      <div class="form-group"><label class="form-label">薪资</label><input class="form-input" id="offer-salary" placeholder="例如：15K-20K" /></div>
      <div class="form-group"><label class="form-label">入职日期</label><input class="form-input" type="date" id="offer-start-date" /></div>
      <div class="form-group"><label class="form-label">职位</label><input class="form-input" id="offer-position" /></div>
      <div class="form-group"><label class="form-label">部门</label><input class="form-input" id="offer-dept" /></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="offer-notes"></textarea></div>
    `;

    Modal.show({
      title: '发送Offer', body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-confirm-btn">发送Offer</button>',
    });

    const overlay = document.querySelectorAll('.modal-overlay');
    const content = overlay[overlay.length - 1].querySelector('.modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => { overlay.forEach(o => o.remove()); });
    content.querySelector('.modal-confirm-btn').addEventListener('click', () => {
      const id = document.getElementById('offer-candidate').value;
      resultService.makeOffer(id, {
        salary: document.getElementById('offer-salary').value,
        startDate: document.getElementById('offer-start-date').value,
        position: document.getElementById('offer-position').value,
        department: document.getElementById('offer-dept').value,
        notes: document.getElementById('offer-notes').value,
      });
      Toast.show('Offer已发送');
      render();
      overlay.forEach(o => o.remove());
    });
  }

  // ↓ Existing: detail modal per candidate
  function showResultDetail(result) {
    const changes = [
      { key: 'in-review', label: '审核中' }, { key: 'offer-pending', label: 'Offer待发' },
      { key: 'offer-sent', label: '已发送' }, { key: 'offer-accepted', label: '已接受' },
      { key: 'offer-declined', label: '已拒绝' }, { key: 'rejected', label: '已淘汰' },
    ];
    const statusOptions = changes.map(c => `<option value="${c.key}" ${c.key === result.status ? 'selected' : ''}>${c.label}</option>`).join('');
    const body = document.createElement('div');
    body.innerHTML = `
      <div style="font-size:14px;color:#64748b;margin-bottom:16px">
        <span>候选人: <strong>${result.candidateName}</strong></span>
        <span style="margin-left:24px">职位: ${result.position}</span>
        <span style="margin-left:24px">决策: ${statusBadge(result.decision)}</span>
      </div>
      ${result.offerDetails ? `<div style="font-size:14px;color:#64748b;margin-bottom:16px"><span>薪资: ${result.offerDetails.salary}</span><span style="margin-left:24px">入职: ${result.offerDetails.startDate}</span></div>` : ''}
      <div class="form-group"><label class="form-label">状态</label><select class="form-select" id="detail-status">${statusOptions}</select></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="detail-comments">${result.comments || ''}</textarea></div>
    `;

    Modal.show({
      title: `${result.candidateName} 的录用详情`, body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-save-btn">保存</button><button class="btn btn-danger modal-del-btn">删除</button>',
    });

    const overlay = document.querySelectorAll('.modal-overlay');
    const content = overlay[overlay.length - 1].querySelector('.modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => { overlay.forEach(o => o.remove()); });
    content.querySelector('.modal-save-btn').addEventListener('click', () => {
      resultService.update(result.id, {
        status: document.getElementById('detail-status').value,
        comments: document.getElementById('detail-comments').value,
      });
      Toast.show('已更新');
      render();
      overlay.forEach(o => o.remove());
    });
    content.querySelector('.modal-del-btn').addEventListener('click', () => {
      resultService.delete(result.id); Toast.show('已删除'); render();
      overlay.forEach(o => o.remove());
    });
  }

  render();
});
