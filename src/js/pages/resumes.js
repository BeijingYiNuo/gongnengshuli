import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { DataTable } from '../components/data-table.js';
import { SearchBar } from '../components/search-bar.js';
import { FilterBar } from '../components/filter-bar.js';
import { Toast } from '../components/toast.js';
import { statusBadge } from '../components/status-badge.js';
import { ResumeService } from '../services/resume-service.js';
import { AIService } from '../services/ai-service.js';
import { DemoGenerator } from '../services/demo-generator.js';
import { RESUME_STATUS_LABEL, RESUME_SOURCE_LABEL } from '../models/resume.js';
import { validateResume } from '../models/resume.js';
import { formatDate } from '../utils/format.js';
import { clearEl } from '../utils/dom.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('resumes');
  const resumeService = new ResumeService();
  let searchQuery = '';
  let activeFilters = {};
  let activeTab = 'all'; // 'all' | 'talent-pool'

  function refresh() {
    let list;
    if (activeTab === 'recycle') {
      list = resumeService.getDeleted();
    } else {
      list = resumeService.getAll({ search: searchQuery, ...activeFilters });
      if (activeTab === 'talent-pool') {
        list = list.filter(r => r.status === 'rejected');
      }
    }
    if (activeChip && activeTab !== 'recycle') {
      list = list.filter(r => {
        if (activeChip.startsWith('学历:')) {
          const bgTags = AIService.generateBackgroundTags(r);
          const val = activeChip.replace('学历:', '');
          if (val.includes('-')) { // experience range
            const yrs = AIService.estimateYears(r);
            if (val === '0-2年') return yrs <= 2;
            if (val === '3-5年') return yrs >= 3 && yrs <= 5;
            if (val === '6年+') return yrs >= 6;
          }
          return bgTags.includes(val); // degree tag
        }
        if (activeChip.startsWith('行业:')) {
          const val = activeChip.replace('行业:', '');
          return AIService.generateTags(r).includes(val);
        }
        return true;
      });
    }
    table.updateData(list);
    renderChips();
  }

  // Page header with tabs
  const header = document.createElement('div');
  header.className = 'page-header';
  header.innerHTML = `
    <div>
      <h1 class="page-header__title">简历管理</h1>
      <p class="page-header__subtitle">智能解析 · 快速审阅 · 人才库</p>
    </div>
    <div style="display:flex;gap:var(--space-3)">
      <div class="review-dropdown" id="review-dropdown">
        <button class="btn btn-primary" id="btn-review-start" style="background:var(--color-success);border-color:var(--color-success)">▶ 开始审阅 ▾</button>
        <div class="review-dropdown__menu" id="review-menu">
          <div class="review-dropdown__item" data-review="new">📄 新简历</div>
          <div class="review-dropdown__item" data-review="pending">⏸ 待定简历</div>
        </div>
      </div>
      <button class="btn btn-primary" id="btn-upload">+ 上传简历</button>
      <button class="btn btn-secondary btn-sm" id="btn-gen-demo" title="随机生成一批演示简历">🎲 生成演示</button>
      <button class="btn btn-sm btn-ghost" id="btn-clear-all" style="color:var(--color-danger)" title="删除全部简历">清空全部</button>
    </div>
  `;
  main.appendChild(header);

  // Tabs
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  tabs.innerHTML = `
    <div class="tab active" data-tab="all">全部简历</div>
    <div class="tab" data-tab="talent-pool">📦 人才库</div>
    <div class="tab" data-tab="recycle">🗑 回收站</div>
  `;
  main.appendChild(tabs);

  // Filter chips
  let activeChip = null;
  const chipRow = document.createElement('div');
  chipRow.className = 'filter-chips';
  chipRow.id = 'filter-chips';
  main.appendChild(chipRow);

  function renderChips() {
    const all = resumeService.getAll();
    const chipData = {};
    // Collect degree and experience tags
    all.forEach(r => {
      const tags = AIService.generateBackgroundTags(r);
      tags.forEach(t => {
        if (/^[博硕本专中高]$/.test(t)) { // degree
          const key = '学历:' + t;
          chipData[key] = (chipData[key] || 0) + 1;
        } else if (/^\d+年$/.test(t)) { // experience years
          const yrs = parseInt(t);
          let bucket;
          if (yrs <= 2) bucket = '学历:0-2年';
          else if (yrs <= 5) bucket = '学历:3-5年';
          else bucket = '学历:6年+';
          chipData[bucket] = (chipData[bucket] || 0) + 1;
        }
      });
      // Top industry tags
      const itags = AIService.generateTags(r);
      itags.forEach(t => {
        if (!/^[博硕本专中高]$/.test(t) && !/^\d+年$/.test(t) && !/资深|高级|中级|初级/.test(t) && !/名校/.test(t)) {
          const key = '行业:' + t;
          chipData[key] = (chipData[key] || 0) + 1;
        }
      });
    });
    // Sort by count desc, take top 15
    const sorted = Object.entries(chipData).sort((a, b) => b[1] - a[1]).slice(0, 15);
    chipRow.innerHTML = sorted.map(([label, count]) =>
      `<span class="filter-chip" data-chip="${label}">${label.replace('学历:','').replace('行业:','')} <small>${count}</small></span>`
    ).join('');

    chipRow.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.chip;
        if (activeChip === key) { activeChip = null; chip.classList.remove('active'); }
        else {
          chipRow.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active'); activeChip = key;
        }
        refresh();
      });
    });
  }

  // Toolbar
  const toolbar = document.createElement('div');
  toolbar.className = 'toolbar';
  main.appendChild(toolbar);

  const searchContainer = document.createElement('div');
  toolbar.appendChild(searchContainer);

  const filterContainer = document.createElement('div');
  toolbar.appendChild(filterContainer);

  // Inline upload form
  const uploadFormContainer = document.createElement('div');
  uploadFormContainer.id = 'inline-upload-form';
  uploadFormContainer.style.display = 'none';
  uploadFormContainer.className = 'card';
  uploadFormContainer.style.marginBottom = 'var(--space-4)';
  main.insertBefore(uploadFormContainer, main.querySelector('.toolbar'));

  // Content area
  const contentArea = document.createElement('div');
  main.appendChild(contentArea);

  // Table — no AI score column, no quick review buttons here
  let table;
  table = new DataTable(contentArea, {
    pageSize: 10,
    data: [],
    columns: [
      {
        key: 'name', label: '姓名',
        render: (v, row) => {
          const tags = AIService.generateTags(row);
          const topTag = tags.slice(0, 3).map(t => `<span class="tag-pill">${t}</span>`).join('');
          return `<div>
            <a href="/resume-detail.html?id=${row.id}" class="resume-link">${v}</a>
            <div class="tag-row">${topTag}</div>
          </div>`;
        },
      },
      { key: 'position', label: '应聘职位' },
      { key: '_bg', label: '背景', sortable: false, render: (_, row) => AIService.generateBackgroundTags(row).map(t => `<span class="tag-pill">${t}</span>`).join(' ') },
      { key: 'status', label: '状态', render: (v) => activeTab === 'talent-pool' || activeTab === 'recycle' ? '' : statusBadge(v) },
      { key: 'source', label: '来源', render: (v) => RESUME_SOURCE_LABEL[v] || v },
      { key: 'updatedAt', label: '更新时间', render: (v) => formatDate(v) },
    ],
    emptyMessage: activeTab === 'talent-pool' ? '人才库暂无候选人' : activeTab === 'recycle' ? '回收站为空' : '暂无简历，点击"上传简历"开始',
    onAction: (row) => `
      <div class="action-btns">
        ${activeTab === 'recycle' ? `
        <button class="btn btn-sm btn-review review-pass restore-btn" data-id="${row.id}">恢复</button>
        <button class="btn btn-sm btn-review review-reject del-btn" data-id="${row.id}">彻底删除</button>
      ` : ''}
      <input type="checkbox" class="batch-check" data-id="${row.id}" title="选择操作" />
      </div>
    `,
  });

  // Tab switching
  main.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      main.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      refresh();
    });
  });

  // Search + Filters
  new SearchBar(searchContainer, {
    placeholder: '搜索姓名、邮箱、职位、技能...',
    onSearch: (q) => { searchQuery = q; refresh(); },
  });
  new FilterBar(filterContainer, {
    filters: [
      { key: 'status', label: '全部状态', options: Object.entries(RESUME_STATUS_LABEL).map(([v, l]) => ({ value: v, label: l })) },
      { key: 'source', label: '全部来源', options: Object.entries(RESUME_SOURCE_LABEL).map(([v, l]) => ({ value: v, label: l })) },
    ],
    onChange: (vals) => {
      activeFilters = {};
      if (vals.status) activeFilters.status = vals.status;
      if (vals.source) activeFilters.source = vals.source;
      refresh();
    },
  });

  // Upload form (inline)
  const skills = [];
  function renderUploadForm() {
    uploadFormContainer.innerHTML = `
      <div class="card-header">📤 上传新简历</div>
      <div class="card-body">
        <div class="upload-form-grid">
          <div class="form-group"><label class="form-label">姓名 *</label><input class="form-input" id="form-name" placeholder="请输入姓名" /></div>
          <div class="form-group"><label class="form-label">邮箱 *</label><input class="form-input" id="form-email" type="email" placeholder="请输入邮箱" /></div>
          <div class="form-group"><label class="form-label">电话</label><input class="form-input" id="form-phone" placeholder="请输入电话" /></div>
          <div class="form-group"><label class="form-label">应聘职位 *</label><input class="form-input" id="form-position" placeholder="请输入应聘职位" /></div>
          <div class="form-group full-width">
            <label class="form-label">技能标签</label>
            <div class="skills-input-wrap"><input class="form-input" id="form-skill-input" placeholder="输入技能后按回车添加" /></div>
            <div class="skills-tags" id="form-skills-tags"></div>
          </div>
          <div class="form-group"><label class="form-label">来源</label>
            <select class="form-select" id="form-source">${Object.entries(RESUME_SOURCE_LABEL).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
          </div>
          <div class="form-group full-width"><label class="form-label">备注/摘要</label><textarea class="form-textarea" id="form-summary" placeholder="简要描述候选人背景"></textarea></div>
        </div>
        <div style="display:flex;gap:var(--space-3);justify-content:flex-end;margin-top:var(--space-4)">
          <button class="btn btn-secondary" id="btn-cancel-upload">取消</button>
          <button class="btn btn-primary" id="btn-submit-upload">提交</button>
        </div>
      </div>
    `;
    function renderTags() {
      const c = document.getElementById('form-skills-tags'); if (!c) return;
      c.innerHTML = skills.map(s => `<span class="skill-tag">${s}<span class="skill-tag__remove" data-skill="${s}">×</span></span>`).join('');
      c.querySelectorAll('.skill-tag__remove').forEach(el => el.addEventListener('click', () => {
        const i = skills.indexOf(el.dataset.skill); if (i > -1) { skills.splice(i, 1); renderTags(); }
      }));
    }
    document.getElementById('form-skill-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v && !skills.includes(v)) { skills.push(v); renderTags(); } e.target.value = ''; }
    });
    document.getElementById('btn-cancel-upload').addEventListener('click', () => { uploadFormContainer.style.display = 'none'; skills.length = 0; });
    document.getElementById('btn-submit-upload').addEventListener('click', () => {
      const data = { name: document.getElementById('form-name').value.trim(), email: document.getElementById('form-email').value.trim(), phone: document.getElementById('form-phone').value.trim(), position: document.getElementById('form-position').value.trim(), skills: [...skills], source: document.getElementById('form-source').value, summary: document.getElementById('form-summary').value.trim() };
      const { valid, errors } = validateResume(data);
      if (!valid) { Toast.error(errors[0]); return; }
      resumeService.create(data);
      Toast.show(`简历上传成功！AI评分 ${AIService.scoreResume(data)} 分`);
      uploadFormContainer.style.display = 'none'; skills.length = 0; refresh();
    });
  }
  document.getElementById('btn-upload').addEventListener('click', () => {
    if (uploadFormContainer.style.display === 'block') { uploadFormContainer.style.display = 'none'; skills.length = 0; }
    else { uploadFormContainer.style.display = 'block'; renderUploadForm(); }
  });

  // Review dropdown
  const reviewDropdown = document.getElementById('review-dropdown');
  const reviewMenu = document.getElementById('review-menu');
  const reviewBtn = document.getElementById('btn-review-start');

  reviewBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    reviewMenu.classList.toggle('review-dropdown__menu--open');
  });

  reviewMenu.querySelectorAll('.review-dropdown__item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const type = item.dataset.review;
      const resumes = resumeService.getByStatus(type);
      if (resumes.length === 0) {
        Toast.warning(type === 'new' ? '没有待审阅的新简历' : '没有待定的简历');
        reviewMenu.classList.remove('review-dropdown__menu--open');
        return;
      }
      window.location.href = `/review.html?type=${type}&id=${resumes[0].id}`;
    });
  });

  document.addEventListener('click', () => {
    reviewMenu.classList.remove('review-dropdown__menu--open');
  });

  // Export: open preview page with edit + manual print
  function exportResumePDF(resume) {
    var aiScore = AIService.scoreResume(resume);
    var aiTags = AIService.generateTags(resume);
    var bgTags = AIService.generateBackgroundTags(resume);
    var expYears = AIService.estimateYears(resume);
    var sourceLabel = RESUME_SOURCE_LABEL[resume.source] || resume.source;
    var rid = resume.id;
    var name = resume.name;
    var pos = resume.position;
    var email = resume.email||'-';
    var phone = resume.phone||'-';
    var skills = (resume.skills||[]).map(function(s){return '<span>'+s+'</span>';}).join('');
    var eduHtml = (resume.education||[]).map(function(e){return '<div class="row"><strong contenteditable="true">'+e.school+'</strong><span contenteditable="true">'+e.degree+' '+e.major+' '+e.startYear+'-'+e.endYear+'</span></div>';}).join('')||'<p style="color:#64748b;font-size:12px">--</p>';
    var expHtml = (resume.experience||[]).map(function(exp){return '<div style="margin-bottom:10px"><div class="row"><strong contenteditable="true">'+exp.title+' '+exp.company+'</strong><span contenteditable="true">'+exp.startDate+' ~ '+exp.endDate+'</span></div><div class="desc" contenteditable="true">'+exp.description+'</div></div>';}).join('')||'<p style="color:#64748b;font-size:12px">--</p>';
    var summary = AIService.generateSummary(resume);
    var notes = resume.notes||'';
    var bgStr = bgTags.map(function(t){return '<span>'+t+'</span>';}).join('');
    var tagStr = aiTags.map(function(t){return '<span>'+t+'</span>';}).join('');

    var css = '*{margin:0;padding:0;box-sizing:border-box}body{font-family:PingFang SC,Microsoft YaHei,sans-serif;color:#1e293b;line-height:1.7;max-width:800px;margin:0 auto;padding:30px;background:#fff}.toolbar{position:sticky;top:0;background:#fff;padding:12px 0;border-bottom:1px solid #e2e8f0;margin-bottom:24px;display:flex;gap:10px;align-items:center;z-index:10}.toolbar button{padding:8px 20px;border-radius:6px;font-size:14px;font-weight:500;cursor:pointer;border:none}.btn-print{background:#2563eb;color:#fff}.btn-print:hover{background:#1d4ed8}.btn-save{background:#16a34a;color:#fff;margin-left:auto}.btn-save:hover{background:#15803d}.btn-back{background:#f1f5f9;color:#64748b}.btn-back:hover{background:#e2e8f0}h1{font-size:24px;margin-bottom:2px}.pos{font-size:14px;color:#64748b;margin-bottom:14px}.meta{display:flex;gap:20px;flex-wrap:wrap;font-size:12px;color:#64748b;margin-bottom:6px}.tags{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:16px}.tags span{background:#dbeafe;color:#2563eb;padding:2px 9px;border-radius:10px;font-size:11px}.section{margin-bottom:16px}.section h2{font-size:14px;border-bottom:2px solid #e2e8f0;padding-bottom:4px;margin-bottom:8px}.row{display:flex;justify-content:space-between;margin-bottom:8px}.row strong{font-size:13px}.row span{font-size:12px;color:#64748b}.desc{font-size:12px;color:#475569;margin-top:3px}[contenteditable]{outline:none;border-radius:4px;padding:2px 4px}[contenteditable]:hover{background:#fef3c7}[contenteditable]:focus{background:#fef3c7}.editable-note{display:block;width:100%;min-height:60px;border:1px dashed #cbd5e1;border-radius:6px;padding:8px 12px;font-size:13px;font-family:inherit;resize:vertical}@media print{.toolbar{display:none}body{padding:15px}}';
    var js = 'var rid="'+rid+'";function saveNotes(){var n=document.getElementById("export-note").value;var r=JSON.parse(localStorage.getItem("hr_resumes")||"[]");var i=r.findIndex(function(x){return x.id===rid});if(i>-1){r[i].notes=n;localStorage.setItem("hr_resumes",JSON.stringify(r));alert("OK")}}';

    var html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>'+name+' - 简历预览</title><style>'+css+'</style></head><body>'+
      '<div class="toolbar"><button class="btn-back" onclick="history.back()">←</button><strong>'+name+' 简历预览</strong><button class="btn-save" onclick="saveNotes()">保存备注</button><button class="btn-print" onclick="window.print()">导出PDF</button></div>'+
      '<h1 contenteditable="true">'+name+'</h1><div class="pos" contenteditable="true">'+pos+' · '+expYears+' 年</div>'+
      '<div class="meta"><span>'+email+'</span><span>'+phone+'</span><span>'+sourceLabel+'</span></div>'+
      '<div class="tags"><span style="background:#16a34a;color:#fff;border-radius:50%;width:36px;height:36px;text-align:center;line-height:36px;font-size:14px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">'+aiScore+'</span>'+bgStr+tagStr+'</div>'+
      '<div class="section"><h2>技能</h2><div class="tags">'+skills+'</div></div>'+
      '<div class="section"><h2>教育</h2>'+eduHtml+'</div>'+
      '<div class="section"><h2>经历</h2>'+expHtml+'</div>'+
      '<div class="section"><h2>AI 分析</h2><p style="font-size:12px;color:#475569">'+summary+'</p></div>'+
      '<div class="section"><h2>备注</h2><textarea class="editable-note" id="export-note">'+notes+'</textarea></div>'+
      '<script>'+js+'</'+'script></body></html>';

    var blob = new Blob([html], {type:'text/html'});
    window.open(URL.createObjectURL(blob), '_blank', 'width=950,height=750');
  }


  // Recycle bin handlers
  contentArea.addEventListener('click', (e) => {
    const restoreBtn = e.target.closest('.restore-btn');
    const delBtn = e.target.closest('.del-btn');
    if (restoreBtn) {
      e.stopPropagation();
      const r = resumeService.restore(restoreBtn.dataset.id);
      if (r) Toast.show(`${r.name} 已恢复`);
      refresh();
    }
    if (delBtn) {
      e.stopPropagation();
      if (!confirm('彻底删除后将无法恢复，确定？')) return;
      resumeService.permanentDelete(delBtn.dataset.id);
      Toast.show('已彻底删除');
      refresh();
    }
  });

  // Clear all resumes (soft delete)
  document.getElementById('btn-clear-all').addEventListener('click', () => {
    const all = resumeService.getAll();
    if (all.length === 0) { Toast.warning('没有可删除的简历'); return; }
    if (!confirm(`确定要删除全部 ${all.length} 份简历吗？可在回收站恢复。`)) return;
    all.forEach(r => resumeService.delete(r.id));
    Toast.show(`已删除 ${all.length} 份，可在回收站恢复`);
    refresh();
  });

  // Generate demo resumes
  document.getElementById('btn-gen-demo').addEventListener('click', () => {
    const generated = DemoGenerator.generateBatch(20);
    generated.forEach(r => resumeService.create(r));
    localStorage.setItem('hr_initialized', 'true');
    Toast.show(`已生成 ${generated.length} 份演示简历`);
    refresh();
  });

  // Batch delete
  const batchBar = document.createElement('div');
  batchBar.className = 'batch-bar';
  batchBar.style.display = 'none';
  batchBar.innerHTML = `
    <span class="batch-bar__info">已选择 <strong id="batch-count">0</strong> 份</span>
    <button class="btn btn-sm btn-ghost" id="btn-select-all" style="color:#fff">全选</button>
    <button class="btn btn-sm btn-primary" id="btn-batch-export">导出</button>
    <button class="btn btn-sm btn-danger" id="btn-batch-delete">删除</button>
    <button class="btn btn-sm btn-secondary" id="btn-batch-cancel">取消选择</button>
  `;
  main.appendChild(batchBar);

  function updateBatchBar() {
    const checked = contentArea.querySelectorAll('.batch-check:checked');
    document.getElementById('batch-count').textContent = checked.length;
    batchBar.style.display = checked.length > 0 ? 'flex' : 'none';
  }

  contentArea.addEventListener('change', (e) => {
    if (e.target.classList.contains('batch-check')) updateBatchBar();
  });

  document.getElementById('btn-select-all').addEventListener('click', () => {
    contentArea.querySelectorAll('.batch-check').forEach(cb => cb.checked = true);
    updateBatchBar();
  });

  document.getElementById('btn-batch-cancel').addEventListener('click', () => {
    contentArea.querySelectorAll('.batch-check:checked').forEach(cb => cb.checked = false);
    updateBatchBar();
  });

  // Batch export
  document.getElementById('btn-batch-export').addEventListener('click', () => {
    const checked = contentArea.querySelectorAll('.batch-check:checked');
    if (checked.length === 0) return;
    checked.forEach(cb => {
      const r = resumeService.getById(cb.dataset.id);
      if (r) exportResumePDF(r);
    });
  });

  document.getElementById('btn-batch-delete').addEventListener('click', () => {
    const checked = contentArea.querySelectorAll('.batch-check:checked');
    if (checked.length === 0) return;
    if (!confirm(`确定要删除选中的 ${checked.length} 份简历吗？可在回收站恢复。`)) return;
    const count = checked.length;
    checked.forEach(cb => resumeService.delete(cb.dataset.id));
    Toast.show(`已删除 ${count} 份，可在回收站恢复`);
    batchBar.style.display = 'none';
    document.getElementById('batch-count').textContent = '0';
    refresh();
  });


  refresh();
});