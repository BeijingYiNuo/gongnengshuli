import{i as A,a as M,e as y,T as i,R as _}from"./resume-service-B-QZ7HuQ.js";import{D as R}from"./data-table-BpdFptEB.js";import{M as g}from"./modal-D1T2r7hd.js";import{s as S}from"./status-badge-CEy4GzKa.js";import{b as I,a as D,R as N}from"./report-service-e3p_0PQJ.js";import{I as x}from"./interview-service-BE-Lfi9x.js";import{f as E}from"./format-q7st_ORJ.js";document.addEventListener("DOMContentLoaded",()=>{A();const h=M("reports"),r=new D,v=new x,f=new _,w=new N,$=new URLSearchParams(window.location.search).get("interviewId");function k(e){w.getByResumeId(e.resumeId)||w.create({resumeId:e.resumeId,candidateName:e.candidateName,position:e.position,reportIds:[e.id],decision:"pending",status:"in-review",comments:"报告已生成，等待审核。"})}function c(){B.updateData(r.getAll()),$&&q($)}h.innerHTML=`
    <div class="page-header">
      <div><h1 class="page-header__title">面试报告</h1><p class="page-header__subtitle">查看和生成面试评估报告</p></div>
      <div style="display:flex;gap:var(--space-3)">
        <button class="btn btn-primary" id="btn-generate">生成报告</button>
      </div>
    </div>
  `;const p=y("div");h.appendChild(p);const B=new R(p,{columns:[{key:"candidateName",label:"候选人"},{key:"position",label:"职位"},{key:"interviewDate",label:"面试日期",render:e=>E(e)},{key:"overallScore",label:"综合评分",render:e=>e?`${e}/10`:"-"},{key:"recommendation",label:"建议",render:e=>S(e,I[e])},{key:"status",label:"状态",render:e=>S(e)}],emptyMessage:'暂无报告，点击"生成报告"开始',onAction:e=>`
      <button class="btn btn-sm btn-ghost view-report-btn" data-id="${e.id}">查看</button>
      <button class="btn btn-sm btn-ghost del-report-btn" data-id="${e.id}" style="color:var(--color-danger)">删除</button>
    `});p.addEventListener("click",e=>{const t=e.target.closest(".view-report-btn"),o=e.target.closest(".del-report-btn");if(t&&m(t.dataset.id),o){const n=r.getById(o.dataset.id);g.confirm({title:"确认删除",message:`确定要删除 ${n==null?void 0:n.candidateName} 的面试报告吗？`,danger:!0,onConfirm:()=>{r.delete(o.dataset.id),i.show("报告已删除"),c()}})}});function m(e){var l,u,d;const t=r.getById(e);if(!t)return;const o=y("div");o.innerHTML=`
      <div class="report-meta">
        <span>候选人: <strong>${t.candidateName}</strong></span>
        <span>职位: ${t.position}</span>
        <span>面试日期: ${E(t.interviewDate)}</span>
        <span>面试官: ${t.interviewers.join(", ")}</span>
      </div>
      ${t.overallScore?`<div style="text-align:center;margin:var(--space-4) 0"><span style="font-size:2rem;font-weight:700;color:var(--color-primary)">${t.overallScore}</span><span style="color:var(--color-text-secondary)"> / 10</span></div>`:""}
      <div class="section-title">维度评分</div>
      ${L(t.scoreBreakdown)}
      ${(l=t.strengths)!=null&&l.length?`<div class="section-title" style="margin-top:var(--space-4)">优点</div><div class="skills-tags">${t.strengths.map(a=>`<span class="skill-tag skill-tag--success">${a}</span>`).join("")}</div>`:""}
      ${(u=t.weaknesses)!=null&&u.length?`<div class="section-title" style="margin-top:var(--space-4)">待改进</div><div class="skills-tags">${t.weaknesses.map(a=>`<span class="skill-tag" style="background:var(--color-danger-light);color:var(--color-danger)">${a}</span>`).join("")}</div>`:""}
      <div class="section-title" style="margin-top:var(--space-4)">综合评价</div>
      <div class="report-summary">${t.summary||"暂无"}</div>
      <div style="margin-top:var(--space-4);text-align:right">
        <select class="form-select" id="rec-select" style="width:auto;display:inline-block">
          ${Object.entries(I).map(([a,b])=>`<option value="${a}" ${a===t.recommendation?"selected":""}>${b}</option>`).join("")}
        </select>
      </div>
    `,g.show({title:`${t.candidateName} 的面试报告`,body:o,footer:`
        <button class="btn btn-secondary modal-close-btn">关闭</button>
        <button class="btn btn-primary modal-save-btn">保存</button>
        ${t.status==="draft"?'<button class="btn btn-success modal-submit-btn">提交报告</button>':""}
      `}),(d=document.querySelector(".modal-overlay:last-child"))==null||d.parentElement;const n=document.querySelector(".modal-overlay:last-child .modal-content")||document.querySelector(".modal-content");n.querySelector(".modal-close-btn").addEventListener("click",()=>document.querySelectorAll(".modal-overlay").forEach(a=>a.remove())),n.querySelector(".modal-save-btn").addEventListener("click",()=>{const a=document.getElementById("rec-select").value;r.update(e,{recommendation:a}),i.show("报告已保存"),c(),document.querySelectorAll(".modal-overlay").forEach(b=>b.remove())});const s=n.querySelector(".modal-submit-btn");s&&s.addEventListener("click",()=>{r.submit(e),i.show("报告已提交"),c(),document.querySelectorAll(".modal-overlay").forEach(a=>a.remove())})}function L(e){return e?[{key:"technicalSkill",label:"技术能力"},{key:"communication",label:"沟通表达"},{key:"experience",label:"项目经验"},{key:"cultureFit",label:"文化契合"},{key:"problemSolving",label:"解决问题"}].map(o=>{const n=e[o.key]||0,s=Math.min(100,n*10),l=n>=8?"high":n>=5?"mid":"low";return`<div class="report-score-bar"><span class="report-score-bar__label">${o.label}</span><div class="report-score-bar__track"><div class="report-score-bar__fill ${l}" style="width:${s}%">${n}/10</div></div></div>`}).join(""):'<p class="detail-empty">暂无评分</p>'}async function q(e){const t=v.getById(e);if(!t||t.status!=="completed")return;const o=f.getById(t.resumeId),n=r.getByInterviewId(e);if(n){i.show("该面试已生成报告"),m(n.id);return}const s=r.generateFromInterview(t,o);k(s),i.show("报告已自动生成"),m(s.id),c()}document.getElementById("btn-generate").addEventListener("click",()=>{const e=v.getAll({status:"completed"});if(e.length===0){i.warning("暂无已完成的面试");return}const t=e.map(s=>`<option value="${s.id}">${s.candidateName} — ${s.position} (${s.scheduledDate})</option>`).join(""),o=y("div",{innerHTML:`
      <div class="form-group"><label class="form-label">选择已完成的面试</label><select class="form-select" id="gen-interview-select">${t}</select></div>
    `});g.show({title:"生成面试报告",body:o,footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-gen-btn">生成</button>'});const n=document.querySelector(".modal-overlay:last-child .modal-content");n.querySelector(".modal-cancel-btn").addEventListener("click",()=>document.querySelectorAll(".modal-overlay").forEach(s=>s.remove())),n.querySelector(".modal-gen-btn").addEventListener("click",()=>{const s=document.getElementById("gen-interview-select").value,l=v.getById(s),u=f.getById(l.resumeId),d=r.generateFromInterview(l,u);k(d),i.show("报告已生成"),m(d.id),c(),document.querySelectorAll(".modal-overlay").forEach(a=>a.remove())})}),c()});
