import{g as H,d as A,e as u,S as _,i as O,a as j,R as z,T as $}from"./resume-service-B-QZ7HuQ.js";import{I as V,a as P}from"./interview-service-BE-Lfi9x.js";const R={TECHNICAL:"technical"},T={technical:"技术能力",behavioral:"行为面试",experience:"项目经验","culture-fit":"文化契合"};function L(h={}){return{id:H(),category:R.TECHNICAL,question:"",answer:"",score:null,...h}}class U{constructor(e,{questions:n,onSelect:r,selectedIds:v=[]}){this.container=e,this.questions=n,this.onSelect=r,this.selectedIds=new Set(v),this.activeCategory=null,this.render()}updateQuestions(e){this.questions=e,this.render()}setSelected(e){this.selectedIds=new Set(e),this.render()}render(){A(this.container);const e=u("div",{className:"question-panel__categories"}),n=Object.entries(T);e.appendChild(u("span",{className:`question-panel__cat ${this.activeCategory?"":"active"}`,textContent:"全部",onClick:()=>{this.activeCategory=null,this.render()}})),n.forEach(([c,s])=>{e.appendChild(u("span",{className:`question-panel__cat ${this.activeCategory===c?"active":""}`,textContent:s,onClick:()=>{this.activeCategory=c,this.render()}}))}),this.container.appendChild(e);let r=this.questions;if(this.activeCategory&&(r=r.filter(c=>c.category===this.activeCategory)),r.length===0){this.container.appendChild(u("p",{className:"detail-empty",textContent:"该分类暂无问题",style:"text-align:center;padding:var(--space-4)"}));return}const v=u("div");r.forEach(c=>{const s=this.selectedIds.has(c.id),g=u("div",{className:"question-item"});g.innerHTML=`
        <input type="checkbox" class="question-item__checkbox" ${s?"checked":""} data-qid="${c.id}" />
        <span class="question-item__text">${c.question}</span>
      `,g.querySelector("input").addEventListener("change",p=>{p.target.checked?this.selectedIds.add(c.id):this.selectedIds.delete(c.id),this.onSelect&&this.onSelect(Array.from(this.selectedIds))}),v.appendChild(g)}),this.container.appendChild(v)}}class D{constructor(e,{label:n,value:r=0,max:v=5,onChange:c}={}){this.container=e,this.label=n,this.value=r,this.max=v,this.onChange=c,this.render()}setValue(e){this.value=e,this.render()}render(){this.container.innerHTML=`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
        <span style="font-size:var(--font-size-sm);">${this.label}</span>
        <span style="font-size:var(--font-size-sm);font-weight:var(--font-weight-semibold);">${this.value||"-"}</span>
      </div>
    `;const e=u("div",{className:"score-input"});for(let n=1;n<=this.max;n++){const r=u("span",{className:`score-input__star ${n<=this.value?"active":""}`,textContent:"★",onClick:()=>{this.value=this.value===n?0:n,this.render(),this.onChange&&this.onChange(this.value)}});e.appendChild(r)}this.container.appendChild(e)}}class Y{constructor(e,{initialValue:n="",onSave:r,autoSaveInterval:v=1e4}={}){this.container=e,this.onSave=r,this.saveStatus="",e.innerHTML=`
      <div class="note-editor">
        <textarea class="note-editor__textarea" placeholder="记录面试笔记...">${n}</textarea>
        <div class="note-editor__status"></div>
      </div>
    `;const c=e.querySelector("textarea");let s;c.addEventListener("input",()=>{clearTimeout(s),this.saveStatus="保存中...",this.updateStatus(),s=setTimeout(()=>{this.onSave&&this.onSave(c.value),this.saveStatus="已自动保存",this.updateStatus(),setTimeout(()=>{this.saveStatus="",this.updateStatus()},2e3)},v)})}updateStatus(){const e=this.container.querySelector(".note-editor__status");e&&(e.textContent=this.saveStatus)}getValue(){return this.container.querySelector("textarea").value}setValue(e){this.container.querySelector("textarea").value=e}}class F{constructor(e,{duration:n=60,onExpire:r}={}){this.container=e,this.duration=n,this.remaining=n*60,this.running=!1,this.onExpire=r,this.intervalId=null,this.render()}start(){this.running||(this.running=!0,this.intervalId=setInterval(()=>this.tick(),1e3),this.render())}pause(){this.running=!1,this.intervalId&&clearInterval(this.intervalId),this.render()}reset(){this.pause(),this.remaining=this.duration*60,this.render()}tick(){this.remaining=Math.max(0,this.remaining-1),this.render(),this.remaining===0&&(this.pause(),this.onExpire&&this.onExpire())}formatTime(e){const n=Math.floor(e/60),r=e%60;return`${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`}render(){var n,r,v;const e=this.remaining<300;this.container.innerHTML=`
      <div class="timer">
        <div class="timer__display ${e?"warning":""}">${this.formatTime(this.remaining)}</div>
        <div class="timer__actions">
          ${this.running?'<button class="btn btn-sm btn-secondary timer-pause">暂停</button>':'<button class="btn btn-sm btn-primary timer-start">开始</button>'}
          <button class="btn btn-sm btn-secondary timer-reset">重置</button>
        </div>
      </div>
    `,(n=this.container.querySelector(".timer-start"))==null||n.addEventListener("click",()=>this.start()),(r=this.container.querySelector(".timer-pause"))==null||r.addEventListener("click",()=>this.pause()),(v=this.container.querySelector(".timer-reset"))==null||v.addEventListener("click",()=>this.reset())}}const E="question_bank",G=[{category:"technical",question:"请解释你对 MVC/MVVM 架构的理解。"},{category:"technical",question:"你如何保证代码质量和可维护性？"},{category:"technical",question:"请介绍一下你常用的调试和性能优化方法。"},{category:"technical",question:"你在项目中使用过哪些设计模式？举例说明。"},{category:"technical",question:"请描述一次你解决复杂技术问题的经历。"},{category:"technical",question:"你如何进行代码审查（Code Review）？"},{category:"technical",question:"请谈谈你对数据库设计和 SQL 优化的理解。"},{category:"technical",question:"你如何处理系统的高并发和高可用性？"},{category:"behavioral",question:"请描述一次你在团队中解决冲突的经历。"},{category:"behavioral",question:"你如何看待工作压力和加班？"},{category:"behavioral",question:"请举例说明你是如何优先安排多个任务的。"},{category:"behavioral",question:"当你的想法与上级不一致时，你会怎么做？"},{category:"behavioral",question:"请描述你做过的一个艰难的决定及其结果。"},{category:"behavioral",question:"你如何处理工作中的失败和挫折？"},{category:"behavioral",question:"你是否曾经需要说服团队接受你的方案？"},{category:"experience",question:"请介绍你最引以为傲的项目及其成果。"},{category:"experience",question:"你在上一家公司的主要职责和贡献是什么？"},{category:"experience",question:"请描述一次你主导的技术升级或架构改造。"},{category:"experience",question:"你是否有跨部门协作的经验？请举例说明。"},{category:"experience",question:"你是否有带人或指导新人的经验？"},{category:"experience",question:"你最近学习了什么新技术？如何学习的？"},{category:"experience",question:"请分享一次你从0到1搭建项目的经历。"},{category:"culture-fit",question:"你理想中的团队文化是什么样的？"},{category:"culture-fit",question:"你为什么想加入我们公司？"},{category:"culture-fit",question:"你对自己的职业规划是怎样的？"},{category:"culture-fit",question:"你如何看待创新和风险？"},{category:"culture-fit",question:"你工作动力的主要来源是什么？"},{category:"culture-fit",question:"你对工作与生活平衡的看法是什么？"},{category:"culture-fit",question:"你更倾向于独立工作还是团队协作？为什么？"},{category:"culture-fit",question:"你对公司价值观的理解和认同度如何？"}];class W{getQuestions(){let e=_.get(E,null);return e===null&&(e=G.map(n=>L(n)),_.set(E,e)),e}getByCategory(e){return this.getQuestions().filter(n=>n.category===e)}getById(e){return this.getQuestions().find(n=>n.id===e)}addCustom(e){const n=this.getQuestions(),r=L(e);return n.push(r),_.set(E,n),r}getCategories(){return[{value:"technical",label:"技术能力"},{value:"behavioral",label:"行为面试"},{value:"experience",label:"项目经验"},{value:"culture-fit",label:"文化契合"}]}}document.addEventListener("DOMContentLoaded",()=>{O();const h=j("interviews"),e=new V,n=new z,r=new W,c=new URLSearchParams(window.location.search).get("interviewId");if(!c){h.innerHTML='<div class="empty-state"><div class="empty-state__title">缺少面试 ID</div></div>';return}const s=e.getById(c);if(!s){h.innerHTML='<div class="empty-state"><div class="empty-state__title">面试不存在</div></div>';return}const g=n.getById(s.resumeId);s.status==="scheduled"&&(e.startInterview(c),s.status="in-progress");function p(i){Object.assign(s,i),e.update(c,i)}const y=u("div",{className:"assistant-layout"});h.appendChild(y);const S=u("div",{className:"assistant-panel"});S.innerHTML=`
    <div class="assistant-panel__header">📋 候选人信息</div>
    <div class="assistant-panel__body">
      <div class="candidate-info-card">
        <div class="candidate-info-card__name">${s.candidateName}</div>
        <div class="candidate-info-card__position">${s.position}</div>
        <div class="candidate-info-card__detail">
          <span>${P[s.type]} · 第${s.round}轮</span>
          ${g?`<span>${g.email||""}</span><span>${g.phone||""}</span>`:""}
          ${g&&g.skills.length?`<div style="margin-top:var(--space-2);display:flex;flex-wrap:wrap;gap:4px">${g.skills.map(i=>`<span class="skill-tag">${i}</span>`).join("")}</div>`:""}
        </div>
      </div>
      <div id="timer-container"></div>
      <div style="margin-top:var(--space-4);font-size:var(--font-size-xs);color:var(--color-text-secondary);">
        <p>面试官: ${s.interviewers.join(", ")}</p>
        ${s.location?`<p>地点: ${s.location}</p>`:""}
      </div>
    </div>
  `,y.appendChild(S),new F(document.getElementById("timer-container"),{duration:s.duration||60,onExpire:()=>{$.warning("面试时间到！请结束面试并保存记录。")}});const w=u("div",{className:"assistant-panel"});w.innerHTML=`
    <div class="assistant-panel__header">📝 面试问题</div>
    <div class="assistant-panel__body no-padding">
      <div id="question-panel" style="padding:var(--space-4);border-bottom:1px solid var(--color-border)"></div>
      <div id="selected-questions" style="padding:var(--space-4)"></div>
    </div>
  `,y.appendChild(w);const x=r.getQuestions(),B=(s.questions||[]).map(i=>i.id),N=new U(document.getElementById("question-panel"),{questions:x,selectedIds:B,onSelect:i=>{const d=i.map(t=>{const a=(s.questions||[]).find(o=>o.id===t);if(a)return a;const l=x.find(o=>o.id===t);return{id:t,category:l.category,question:l.question,answer:"",score:null}});p({questions:d}),f()}});function f(){const i=document.getElementById("selected-questions");i.innerHTML="";const d=s.questions||[];if(d.length===0){i.innerHTML='<p class="detail-empty" style="text-align:center;padding:var(--space-4)">请从上方选择题库中的问题</p>';return}d.forEach((t,a)=>{const l=u("div",{className:"selected-question-item"});l.innerHTML=`
        <div class="selected-question-item__header">
          <span>${a+1}. ${t.question}</span>
          <span class="badge badge-neutral">${T[t.category]||t.category}</span>
        </div>
        <div class="selected-question-item__body">
          <div class="form-group">
            <label class="form-label">回答记录</label>
            <textarea class="form-textarea question-note" data-qid="${t.id}" style="min-height:60px">${t.answer||""}</textarea>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-2)">
            <span style="font-size:var(--font-size-xs);color:var(--color-text-secondary)">评分:</span>
            <div class="score-input question-score" data-qid="${t.id}">
              ${[1,2,3,4,5].map(o=>`<span class="score-input__star ${t.score&&o<=t.score?"active":""}" data-score="${o}" data-qid="${t.id}">★</span>`).join("")}
            </div>
            <button class="btn btn-sm btn-ghost remove-question-btn" data-qid="${t.id}" style="color:var(--color-danger);margin-left:auto">移除</button>
          </div>
        </div>
      `,i.appendChild(l)}),i.querySelectorAll(".question-note").forEach(t=>{t.addEventListener("change",()=>{const a=t.dataset.qid,l=(s.questions||[]).map(o=>o.id===a?{...o,answer:t.value}:o);p({questions:l})})}),i.querySelectorAll(".question-score").forEach(t=>{t.addEventListener("click",a=>{if(a.target.classList.contains("score-input__star")){const l=a.target.dataset.qid,o=parseInt(a.target.dataset.score),m=(s.questions||[]).map(q=>q.id===l?{...q,score:o}:q);p({questions:m}),f()}})}),i.querySelectorAll(".remove-question-btn").forEach(t=>{t.addEventListener("click",()=>{const a=t.dataset.qid,l=(s.questions||[]).filter(o=>o.id!==a);p({questions:l}),N.setSelected(l.map(o=>o.id)),f()})})}f();const k=u("div",{className:"assistant-panel"});k.innerHTML=`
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
  `,y.appendChild(k);const M=[{key:"technicalSkill",label:"技术能力"},{key:"communication",label:"沟通表达"},{key:"experience",label:"项目经验"},{key:"cultureFit",label:"文化契合"},{key:"problemSolving",label:"解决问题"}],Q={};M.forEach(i=>{const d=u("div");document.getElementById("score-dimensions").appendChild(d),Q[i.key]=new D(d,{label:i.label,value:s.scores[i.key]||0,max:10,onChange:t=>{const a={...s.scores,[i.key]:t};p({scores:a}),C()}})});function C(){const i=Object.values(s.scores).filter(t=>t!==null&&t>0),d=i.length?(i.reduce((t,a)=>t+a,0)/i.length).toFixed(1):"-";document.getElementById("overall-score-value").textContent=d}C();function b(i,d){const t=document.getElementById(i);t.innerHTML=d.map(a=>`<span class="skill-tag">${a} <span class="skill-tag__remove" data-val="${a}">×</span></span>`).join(""),t.querySelectorAll(".skill-tag__remove").forEach(a=>{a.addEventListener("click",()=>{const l=a.dataset.val,o=d.filter(m=>m!==l);p(i==="strengths-tags"?{strengths:o}:{weaknesses:o}),b(i,o)})})}function I(i,d,t,a){document.getElementById(d).addEventListener("click",()=>{const l=document.getElementById(i),o=l.value.trim();if(o&&!s[a].includes(o)){const m=[...s[a],o];p({[a]:m}),b(t,m)}l.value="",l.focus()}),document.getElementById(i).addEventListener("keydown",l=>{l.key==="Enter"&&(l.preventDefault(),document.getElementById(d).click())})}b("strengths-tags",s.strengths||[]),b("weaknesses-tags",s.weaknesses||[]),I("strength-input","btn-add-strength","strengths-tags","strengths"),I("weakness-input","btn-add-weakness","weaknesses-tags","weaknesses"),new Y(document.getElementById("notes-editor"),{initialValue:s.notes||"",onSave:i=>p({notes:i})}),document.getElementById("btn-complete").addEventListener("click",()=>{confirm("确认结束面试？这将自动生成面试报告。")&&(e.completeInterview(c),p({status:"completed"}),$.show("面试已完成，正在生成报告..."),setTimeout(()=>{window.location.href=`/reports.html?interviewId=${c}`},500))})});
