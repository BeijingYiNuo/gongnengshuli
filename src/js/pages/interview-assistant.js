import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { QuestionPanel } from '../components/question-panel.js';
import { ScoreInput } from '../components/score-input.js';
import { NoteEditor } from '../components/note-editor.js';
import { Timer } from '../components/timer.js';
import { Toast } from '../components/toast.js';
import { InterviewService } from '../services/interview-service.js';
import { ResumeService } from '../services/resume-service.js';
import { QuestionBankService } from '../services/question-bank-service.js';
import { INTERVIEW_TYPE_LABEL } from '../models/interview.js';
import { QUESTION_CATEGORY_LABEL } from '../models/question.js';
import { createEl } from '../utils/dom.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('interviews');
  const interviewService = new InterviewService();
  const resumeService = new ResumeService();
  const questionBankService = new QuestionBankService();

  const params = new URLSearchParams(window.location.search);
  const interviewId = params.get('interviewId');

  if (!interviewId) {
    main.innerHTML = '<div class="empty-state"><div class="empty-state__title">缺少面试 ID</div></div>';
    return;
  }

  const interview = interviewService.getById(interviewId);
  if (!interview) {
    main.innerHTML = '<div class="empty-state"><div class="empty-state__title">面试不存在</div></div>';
    return;
  }

  const resume = resumeService.getById(interview.resumeId);

  // Auto-start interview if scheduled
  if (interview.status === 'scheduled') {
    interviewService.startInterview(interviewId);
    interview.status = 'in-progress';
  }

  function saveInterview(updates) {
    Object.assign(interview, updates);
    interviewService.update(interviewId, updates);
  }

  // Layout
  const layout = createEl('div', { className: 'assistant-layout' });
  main.appendChild(layout);

  // ===== Left Panel: Candidate Info + Timer =====
  const leftPanel = createEl('div', { className: 'assistant-panel' });
  leftPanel.innerHTML = `
    <div class="assistant-panel__header">📋 候选人信息</div>
    <div class="assistant-panel__body">
      <div class="candidate-info-card">
        <div class="candidate-info-card__name">${interview.candidateName}</div>
        <div class="candidate-info-card__position">${interview.position}</div>
        <div class="candidate-info-card__detail">
          <span>${INTERVIEW_TYPE_LABEL[interview.type]} · 第${interview.round}轮</span>
          ${resume ? `<span>${resume.email || ''}</span><span>${resume.phone || ''}</span>` : ''}
          ${resume && resume.skills.length ? `<div style="margin-top:var(--space-2);display:flex;flex-wrap:wrap;gap:4px">${resume.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
        </div>
      </div>
      <div id="timer-container"></div>
      <div style="margin-top:var(--space-4);font-size:var(--font-size-xs);color:var(--color-text-secondary);">
        <p>面试官: ${interview.interviewers.join(', ')}</p>
        ${interview.location ? `<p>地点: ${interview.location}</p>` : ''}
      </div>
    </div>
  `;
  layout.appendChild(leftPanel);

  new Timer(document.getElementById('timer-container'), {
    duration: interview.duration || 60,
    onExpire: () => {
      Toast.warning('面试时间到！请结束面试并保存记录。');
    },
  });

  // ===== Center Panel: Questions + Notes =====
  const centerPanel = createEl('div', { className: 'assistant-panel' });
  centerPanel.innerHTML = `
    <div class="assistant-panel__header">📝 面试问题</div>
    <div class="assistant-panel__body no-padding">
      <div id="question-panel" style="padding:var(--space-4);border-bottom:1px solid var(--color-border)"></div>
      <div id="selected-questions" style="padding:var(--space-4)"></div>
    </div>
  `;
  layout.appendChild(centerPanel);

  const allQuestions = questionBankService.getQuestions();
  const selectedQuestionIds = (interview.questions || []).map(q => q.id);

  const questionPanel = new QuestionPanel(document.getElementById('question-panel'), {
    questions: allQuestions,
    selectedIds: selectedQuestionIds,
    onSelect: (ids) => {
      const updated = ids.map(id => {
        const existing = (interview.questions || []).find(q => q.id === id);
        if (existing) return existing;
        const src = allQuestions.find(q => q.id === id);
        return { id, category: src.category, question: src.question, answer: '', score: null };
      });
      saveInterview({ questions: updated });
      renderSelectedQuestions();
    },
  });

  function renderSelectedQuestions() {
    const container = document.getElementById('selected-questions');
    container.innerHTML = '';
    const questions = interview.questions || [];

    if (questions.length === 0) {
      container.innerHTML = '<p class="detail-empty" style="text-align:center;padding:var(--space-4)">请从上方选择题库中的问题</p>';
      return;
    }

    questions.forEach((q, idx) => {
      const item = createEl('div', { className: 'selected-question-item' });
      item.innerHTML = `
        <div class="selected-question-item__header">
          <span>${idx + 1}. ${q.question}</span>
          <span class="badge badge-neutral">${QUESTION_CATEGORY_LABEL[q.category] || q.category}</span>
        </div>
        <div class="selected-question-item__body">
          <div class="form-group">
            <label class="form-label">回答记录</label>
            <textarea class="form-textarea question-note" data-qid="${q.id}" style="min-height:60px">${q.answer || ''}</textarea>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-2)">
            <span style="font-size:var(--font-size-xs);color:var(--color-text-secondary)">评分:</span>
            <div class="score-input question-score" data-qid="${q.id}">
              ${[1,2,3,4,5].map(s => `<span class="score-input__star ${q.score && s <= q.score ? 'active' : ''}" data-score="${s}" data-qid="${q.id}">★</span>`).join('')}
            </div>
            <button class="btn btn-sm btn-ghost remove-question-btn" data-qid="${q.id}" style="color:var(--color-danger);margin-left:auto">移除</button>
          </div>
        </div>
      `;
      container.appendChild(item);
    });

    // Wire up note inputs
    container.querySelectorAll('.question-note').forEach(ta => {
      ta.addEventListener('change', () => {
        const qid = ta.dataset.qid;
        const updated = (interview.questions || []).map(q =>
          q.id === qid ? { ...q, answer: ta.value } : q
        );
        saveInterview({ questions: updated });
      });
    });

    // Wire up scores
    container.querySelectorAll('.question-score').forEach(scoreDiv => {
      scoreDiv.addEventListener('click', (e) => {
        if (e.target.classList.contains('score-input__star')) {
          const qid = e.target.dataset.qid;
          const score = parseInt(e.target.dataset.score);
          const updated = (interview.questions || []).map(q =>
            q.id === qid ? { ...q, score } : q
          );
          saveInterview({ questions: updated });
          renderSelectedQuestions();
        }
      });
    });

    // Remove
    container.querySelectorAll('.remove-question-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.qid;
        const updated = (interview.questions || []).filter(q => q.id !== qid);
        saveInterview({ questions: updated });
        questionPanel.setSelected(updated.map(q => q.id));
        renderSelectedQuestions();
      });
    });
  }

  renderSelectedQuestions();

  // ===== Right Panel: Scoring =====
  const rightPanel = createEl('div', { className: 'assistant-panel' });
  rightPanel.innerHTML = `
    <div class="assistant-panel__header">⭐ 评估打分</div>
    <div class="assistant-panel__body">
      <div class="score-section">
        <div class="score-section__title">维度评分 (1-10)</div>
        <div id="score-dimensions"></div>
      </div>
      <div class="overall-score">
        <div class="overall-score__value" id="overall-score-value">-</div>
        <div class="overall-score__label">综合评分</div>
      </div>
      <div class="score-section">
        <div class="score-section__title">优点</div>
        <div id="strengths-container">
          <div class="interviewer-add">
            <input class="form-input" id="strength-input" placeholder="添加优点" />
            <button class="btn btn-sm btn-secondary" id="btn-add-strength">+</button>
          </div>
          <div class="skills-tags" id="strengths-tags"></div>
        </div>
      </div>
      <div class="score-section">
        <div class="score-section__title">待改进</div>
        <div id="weaknesses-container">
          <div class="interviewer-add">
            <input class="form-input" id="weakness-input" placeholder="添加待改进项" />
            <button class="btn btn-sm btn-secondary" id="btn-add-weakness">+</button>
          </div>
          <div class="skills-tags" id="weaknesses-tags"></div>
        </div>
      </div>
      <div class="score-section">
        <div class="score-section__title">面试笔记</div>
        <div id="notes-editor"></div>
      </div>
      <button class="btn btn-primary" id="btn-complete" style="width:100%;margin-top:var(--space-4)">结束面试 & 生成报告</button>
      <a href="/interviews.html" class="btn btn-ghost" style="width:100%;margin-top:var(--space-2);text-align:center">返回面试列表</a>
    </div>
  `;
  layout.appendChild(rightPanel);

  // Score dimensions
  const dimensions = [
    { key: 'technicalSkill', label: '技术能力' },
    { key: 'communication', label: '沟通表达' },
    { key: 'experience', label: '项目经验' },
    { key: 'cultureFit', label: '文化契合' },
    { key: 'problemSolving', label: '解决问题' },
  ];

  const scoreInputs = {};
  dimensions.forEach(dim => {
    const container = createEl('div');
    document.getElementById('score-dimensions').appendChild(container);
    scoreInputs[dim.key] = new ScoreInput(container, {
      label: dim.label,
      value: interview.scores[dim.key] || 0,
      max: 10,
      onChange: (val) => {
        const updatedScores = { ...interview.scores, [dim.key]: val };
        saveInterview({ scores: updatedScores });
        updateOverallScore();
      },
    });
  });

  function updateOverallScore() {
    const vals = Object.values(interview.scores).filter(v => v !== null && v > 0);
    const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '-';
    document.getElementById('overall-score-value').textContent = avg;
  }
  updateOverallScore();

  // Strengths & Weaknesses tags
  function renderTags(containerId, items) {
    const container = document.getElementById(containerId);
    container.innerHTML = items.map(item =>
      `<span class="skill-tag">${item} <span class="skill-tag__remove" data-val="${item}">×</span></span>`
    ).join('');
    container.querySelectorAll('.skill-tag__remove').forEach(el => {
      el.addEventListener('click', () => {
        const val = el.dataset.val;
        const updated = items.filter(v => v !== val);
        if (containerId === 'strengths-tags') saveInterview({ strengths: updated });
        else saveInterview({ weaknesses: updated });
        renderTags(containerId, updated);
      });
    });
  }

  function setupTagInput(inputId, btnId, containerId, field) {
    document.getElementById(btnId).addEventListener('click', () => {
      const input = document.getElementById(inputId);
      const val = input.value.trim();
      if (val && !interview[field].includes(val)) {
        const updated = [...interview[field], val];
        saveInterview({ [field]: updated });
        renderTags(containerId, updated);
      }
      input.value = '';
      input.focus();
    });
    document.getElementById(inputId).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); document.getElementById(btnId).click(); }
    });
  }

  renderTags('strengths-tags', interview.strengths || []);
  renderTags('weaknesses-tags', interview.weaknesses || []);
  setupTagInput('strength-input', 'btn-add-strength', 'strengths-tags', 'strengths');
  setupTagInput('weakness-input', 'btn-add-weakness', 'weaknesses-tags', 'weaknesses');

  // Notes editor
  new NoteEditor(document.getElementById('notes-editor'), {
    initialValue: interview.notes || '',
    onSave: (val) => saveInterview({ notes: val }),
  });

  // Complete interview
  document.getElementById('btn-complete').addEventListener('click', () => {
    if (!confirm('确认结束面试？这将自动生成面试报告。')) return;
    interviewService.completeInterview(interviewId);
    saveInterview({ status: 'completed' });
    Toast.show('面试已完成，正在生成报告...');
    setTimeout(() => {
      window.location.href = `/reports.html?interviewId=${interviewId}`;
    }, 500);
  });
});
