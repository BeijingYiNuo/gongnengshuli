import{i as w,a as x,R as C,T as r,d as L,e as l,b as j,c as E}from"./resume-service-B-QZ7HuQ.js";/* empty css                      */import{M as S}from"./modal-D1T2r7hd.js";import{s as T}from"./status-badge-CEy4GzKa.js";import{A as m}from"./ai-service-B5gE9bmF.js";import{f as M}from"./format-q7st_ORJ.js";document.addEventListener("DOMContentLoaded",()=>{w();const a=x("resumes"),d=new C,i=new URLSearchParams(window.location.search).get("id");if(!i){a.innerHTML='<div class="empty-state"><div class="empty-state__title">缺少简历 ID</div></div>';return}const e=d.getById(i);if(!e){a.innerHTML='<div class="empty-state"><div class="empty-state__title">简历不存在</div></div>';return}const u=m.scoreResume(e),h=m.generateTags(e),_=m.generateSummary(e),y=m.estimateYears(e),f=u>=85?"success":u>=65?"warning":"danger";function c(){L(a);const s=l("div",{className:"detail-header"});s.innerHTML=`
      <a href="/resumes.html" class="detail-header__back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>返回列表
      </a>
      <div class="detail-header__actions">
        <button class="btn btn-sm btn-review review-pass" id="btn-pass">✓ 通过</button>
        <button class="btn btn-sm btn-review review-pending" id="btn-pending">⏸ 待定</button>
        <button class="btn btn-sm btn-review review-reject" id="btn-reject">✗ 淘汰</button>
        <a href="/interviews.html?candidateId=${e.id}" class="btn btn-primary btn-sm">安排面试</a>
        <button class="btn btn-danger btn-sm" id="btn-delete">删除简历</button>
      </div>
    `,a.appendChild(s);const n=l("div",{className:"card",style:"margin-bottom: var(--space-6)"});n.innerHTML=`
      <div class="card-body">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
          <div>
            <div class="candidate-name">${e.name}</div>
            <div class="candidate-position">${e.position}</div>
            <div style="margin-top:var(--space-2);display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;">
              ${T(e.status)}
              <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary);">来源: ${j[e.source]||e.source}</span>
              <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary);">更新于 ${M(e.updatedAt)}</span>
            </div>
          </div>
          <select class="status-select" id="status-select">
            ${Object.entries(E).map(([t,$])=>`<option value="${t}" ${t===e.status?"selected":""}>${$}</option>`).join("")}
          </select>
        </div>
      </div>
    `,a.appendChild(n);const v=l("div",{className:"card",style:"margin-bottom: var(--space-6);border-left: 4px solid var(--color-"+f+")"});v.innerHTML=`
      <div class="card-header" style="display:flex;align-items:center;gap:12px">
        🤖 AI 智能分析
        <span class="badge badge-${f}">综合评分 ${u}/100</span>
        <span style="font-size:12px;color:var(--color-text-secondary)">经验约 ${y} 年</span>
      </div>
      <div class="card-body">
        <p style="font-size:var(--font-size-sm);line-height:var(--line-height-relaxed);margin-bottom:var(--space-4)">${_}</p>
        <div class="section-title">🏷 自动标签</div>
        <div class="detail-skills" style="margin-bottom:var(--space-3)">
          ${h.map(t=>`<span class="tag-pill tag-pill--large">${t}</span>`).join("")}
        </div>
      </div>
    `,a.appendChild(v);const b=l("div",{className:"detail-grid"}),p=l("div");p.appendChild(o("📧 联系方式",`
      <div class="detail-field"><div class="detail-field__label">邮箱</div><div class="detail-field__value">${e.email||"-"}</div></div>
      <div class="detail-field"><div class="detail-field__label">电话</div><div class="detail-field__value">${e.phone||"-"}</div></div>
      <div class="detail-field"><div class="detail-field__label">附件</div><div class="detail-field__value">${e.fileName||"无"}</div></div>
    `)),p.appendChild(o("💡 技能",`
      <div class="detail-skills">${e.skills.length?e.skills.map(t=>`<span class="skill-tag">${t}</span>`).join(""):'<span class="detail-empty">暂无</span>'}</div>
    `)),p.appendChild(o("🎓 教育经历",e.education.length?`<div class="timeline">${e.education.map(t=>`<div class="timeline__item"><div class="timeline__title">${t.school}</div><div class="timeline__subtitle">${t.degree} · ${t.major} · ${t.startYear}-${t.endYear}</div></div>`).join("")}</div>`:'<span class="detail-empty">暂无</span>')),b.appendChild(p);const g=l("div");g.appendChild(o("💼 工作经历",e.experience.length?`<div class="timeline">${e.experience.map(t=>`<div class="timeline__item"><div class="timeline__title">${t.title} · ${t.company}</div><div class="timeline__subtitle">${t.startDate} ~ ${t.endDate}</div><div class="timeline__desc">${t.description}</div></div>`).join("")}</div>`:'<span class="detail-empty">暂无</span>')),g.appendChild(o("📝 备注",`
      <textarea class="form-textarea" id="notes-textarea" style="min-height:120px">${e.notes||e.summary||""}</textarea>
      <button class="btn btn-secondary btn-sm" id="btn-save-notes" style="margin-top:var(--space-2)">保存备注</button>
    `)),b.appendChild(g),a.appendChild(b)}function o(s,n){const v=l("div",{className:"detail-section card"});return v.innerHTML=`<div class="card-body"><div class="detail-section__title">${s}</div>${n}</div>`,v}c(),a.addEventListener("click",s=>{if(s.target.id==="btn-pass"&&(d.update(i,{status:"passed"}),e.status="passed",r.show("已通过审阅"),c()),s.target.id==="btn-pending"&&(d.update(i,{status:"new"}),e.status="new",r.show("已标记待定"),c()),s.target.id==="btn-reject"&&(d.update(i,{status:"rejected"}),e.status="rejected",r.show("已淘汰，进入人才库"),c()),s.target.id==="btn-save-notes"){const n=document.getElementById("notes-textarea").value;d.update(i,{notes:n}),e.notes=n,r.show("备注已保存")}s.target.id==="btn-delete"&&S.confirm({title:"确认删除",message:`确定要删除 ${e.name} 的简历吗？`,danger:!0,onConfirm:()=>{d.delete(i),r.show("简历已删除"),window.location.href="/resumes.html"}})}),a.addEventListener("change",s=>{s.target.id==="status-select"&&(d.update(i,{status:s.target.value}),e.status=s.target.value,r.show("状态已更新"),c())})});
