import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { DataTable } from '../components/data-table.js';
import { Modal } from '../components/modal.js';
import { Toast } from '../components/toast.js';
import { statusBadge } from '../components/status-badge.js';
import { ReportService } from '../services/report-service.js';
import { InterviewService } from '../services/interview-service.js';
import { ResumeService } from '../services/resume-service.js';
import { ResultService } from '../services/result-service.js';
import { RECOMMENDATION_LABEL, RECOMMENDATION } from '../models/report.js';
import { formatDate } from '../utils/format.js';
import { clearEl, createEl } from '../utils/dom.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('reports');
  const reportService = new ReportService();
  const interviewService = new InterviewService();
  const resumeService = new ResumeService();
  const resultService = new ResultService();

  const params = new URLSearchParams(window.location.search);
  const autoInterviewId = params.get('interviewId');

  function ensureResult(report) {
    const existing = resultService.getByResumeId(report.resumeId);
    if (!existing) {
      resultService.create({
        resumeId: report.resumeId,
        candidateName: report.candidateName,
        position: report.position,
        reportIds: [report.id],
        decision: 'pending',
        status: 'in-review',
        comments: '报告已生成，等待审核。',
      });
    }
  }

  function refresh() {
    table.updateData(reportService.getAll());
    if (autoInterviewId) {
      handleAutoGenerate(autoInterviewId);
    }
  }

  // Page header
  main.innerHTML = `
    <div class="page-header">
      <div><h1 class="page-header__title">面试报告</h1><p class="page-header__subtitle">查看和生成面试评估报告</p></div>
      <div style="display:flex;gap:var(--space-3)">
        <button class="btn btn-primary" id="btn-generate">生成报告</button>
      </div>
    </div>
  `;
  const contentArea = createEl('div');
  main.appendChild(contentArea);

  const table = new DataTable(contentArea, {
    columns: [
      { key: 'candidateName', label: '候选人' },
      { key: 'position', label: '职位' },
      { key: 'interviewDate', label: '面试日期', render: v => formatDate(v) },
      { key: 'overallScore', label: '综合评分', render: v => v ? `${v}/10` : '-' },
      { key: 'recommendation', label: '建议', render: v => statusBadge(v, RECOMMENDATION_LABEL[v]) },
      { key: 'status', label: '状态', render: v => statusBadge(v) },
    ],
    emptyMessage: '暂无报告，点击"生成报告"开始',
    onAction: (row) => `
      <button class="btn btn-sm btn-ghost view-report-btn" data-id="${row.id}">查看</button>
      <button class="btn btn-sm btn-ghost del-report-btn" data-id="${row.id}" style="color:var(--color-danger)">删除</button>
    `,
  });

  contentArea.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('.view-report-btn');
    const delBtn = e.target.closest('.del-report-btn');
    if (viewBtn) showReportModal(viewBtn.dataset.id);
    if (delBtn) {
      const report = reportService.getById(delBtn.dataset.id);
      Modal.confirm({
        title: '确认删除', message: `确定要删除 ${report?.candidateName} 的面试报告吗？`, danger: true,
        onConfirm: () => { reportService.delete(delBtn.dataset.id); Toast.show('报告已删除'); refresh(); },
      });
    }
  });

  function showReportModal(id) {
    const report = reportService.getById(id);
    if (!report) return;

    const body = createEl('div');
    body.innerHTML = `
      <div class="report-meta">
        <span>候选人: <strong>${report.candidateName}</strong></span>
        <span>职位: ${report.position}</span>
        <span>面试日期: ${formatDate(report.interviewDate)}</span>
        <span>面试官: ${report.interviewers.join(', ')}</span>
      </div>
      ${report.overallScore ? `<div style="text-align:center;margin:var(--space-4) 0"><span style="font-size:2rem;font-weight:700;color:var(--color-primary)">${report.overallScore}</span><span style="color:var(--color-text-secondary)"> / 10</span></div>` : ''}
      <div class="section-title">维度评分</div>
      ${renderScoreBars(report.scoreBreakdown)}
      ${report.strengths?.length ? `<div class="section-title" style="margin-top:var(--space-4)">优点</div><div class="skills-tags">${report.strengths.map(s => `<span class="skill-tag skill-tag--success">${s}</span>`).join('')}</div>` : ''}
      ${report.weaknesses?.length ? `<div class="section-title" style="margin-top:var(--space-4)">待改进</div><div class="skills-tags">${report.weaknesses.map(s => `<span class="skill-tag" style="background:var(--color-danger-light);color:var(--color-danger)">${s}</span>`).join('')}</div>` : ''}
      <div class="section-title" style="margin-top:var(--space-4)">综合评价</div>
      <div class="report-summary">${report.summary || '暂无'}</div>
      <div style="margin-top:var(--space-4);text-align:right">
        <select class="form-select" id="rec-select" style="width:auto;display:inline-block">
          ${Object.entries(RECOMMENDATION_LABEL).map(([v, l]) => `<option value="${v}" ${v === report.recommendation ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
    `;

    Modal.show({
      title: `${report.candidateName} 的面试报告`,
      body,
      footer: `
        <button class="btn btn-secondary modal-close-btn">关闭</button>
        <button class="btn btn-primary modal-save-btn">保存</button>
        ${report.status === 'draft' ? '<button class="btn btn-success modal-submit-btn">提交报告</button>' : ''}
      `,
    });

    const result = document.querySelector('.modal-overlay:last-child')?.parentElement;
    const content = document.querySelector('.modal-overlay:last-child .modal-content') || document.querySelector('.modal-content');
    content.querySelector('.modal-close-btn').addEventListener('click', () => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
    content.querySelector('.modal-save-btn').addEventListener('click', () => {
      const rec = document.getElementById('rec-select').value;
      reportService.update(id, { recommendation: rec });
      Toast.show('报告已保存');
      refresh();
      document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    });
    const submitBtn = content.querySelector('.modal-submit-btn');
    if (submitBtn) submitBtn.addEventListener('click', () => {
      reportService.submit(id);
      Toast.show('报告已提交');
      refresh();
      document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    });
  }

  function renderScoreBars(breakdown) {
    if (!breakdown) return '<p class="detail-empty">暂无评分</p>';
    const items = [
      { key: 'technicalSkill', label: '技术能力' },
      { key: 'communication', label: '沟通表达' },
      { key: 'experience', label: '项目经验' },
      { key: 'cultureFit', label: '文化契合' },
      { key: 'problemSolving', label: '解决问题' },
    ];
    return items.map(item => {
      const val = breakdown[item.key] || 0;
      const pct = Math.min(100, val * 10);
      const cls = val >= 8 ? 'high' : val >= 5 ? 'mid' : 'low';
      return `<div class="report-score-bar"><span class="report-score-bar__label">${item.label}</span><div class="report-score-bar__track"><div class="report-score-bar__fill ${cls}" style="width:${pct}%">${val}/10</div></div></div>`;
    }).join('');
  }

  async function handleAutoGenerate(interviewId) {
    const interview = interviewService.getById(interviewId);
    if (!interview || interview.status !== 'completed') return;
    const resume = resumeService.getById(interview.resumeId);
    const existing = reportService.getByInterviewId(interviewId);

    if (existing) {
      Toast.show('该面试已生成报告');
      showReportModal(existing.id);
      return;
    }

    const report = reportService.generateFromInterview(interview, resume);
    ensureResult(report);
    Toast.show('报告已自动生成');
    showReportModal(report.id);
    refresh();
  }

  document.getElementById('btn-generate').addEventListener('click', () => {
    const completed = interviewService.getAll({ status: 'completed' });
    if (completed.length === 0) { Toast.warning('暂无已完成的面试'); return; }

    const options = completed.map(iv => `<option value="${iv.id}">${iv.candidateName} — ${iv.position} (${iv.scheduledDate})</option>`).join('');
    const body = createEl('div', { innerHTML: `
      <div class="form-group"><label class="form-label">选择已完成的面试</label><select class="form-select" id="gen-interview-select">${options}</select></div>
    `});

    Modal.show({
      title: '生成面试报告',
      body,
      footer: '<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-gen-btn">生成</button>',
    });

    const content = document.querySelector('.modal-overlay:last-child .modal-content');
    content.querySelector('.modal-cancel-btn').addEventListener('click', () => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
    content.querySelector('.modal-gen-btn').addEventListener('click', () => {
      const ivId = document.getElementById('gen-interview-select').value;
      const iv = interviewService.getById(ivId);
      const r = resumeService.getById(iv.resumeId);
      const report = reportService.generateFromInterview(iv, r);
      ensureResult(report);
      Toast.show('报告已生成');
      showReportModal(report.id);
      refresh();
      document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    });
  });

  refresh();
});
