import{i as w,a as L,R as q,T as m}from"./resume-service-B-QZ7HuQ.js";import{M as v}from"./modal-D1T2r7hd.js";import{s as I}from"./status-badge-CEy4GzKa.js";import{R as x,a as B}from"./report-service-e3p_0PQJ.js";function b({title:y,value:c,icon:u,trend:f,onClick:i}){const g=f?`<div class="stat-card__trend ${f.direction||"up"}">${f.value}</div>`:"";return`
    <div class="stat-card" ${i?'style="cursor:pointer"':""} data-click="stat">
      <div class="stat-card__label">${u||""} ${y}</div>
      <div class="stat-card__value">${c}</div>
      ${g}
    </div>
  `}const $=[{key:"in-review",label:"审核中",color:"#0891b2"},{key:"offer-pending",label:"Offer待发",color:"#f59e0b"},{key:"offer-sent",label:"已发送",color:"#2563eb"},{key:"offer-accepted",label:"已接受",color:"#16a34a"},{key:"offer-declined",label:"已拒绝",color:"#dc2626"},{key:"rejected",label:"已淘汰",color:"#78716c"}];document.addEventListener("DOMContentLoaded",()=>{w();const y=L("results"),c=new x,u=new q,f=new B;function i(){var l,n;const a=c.getPipeline(),r=Object.values(a).reduce((t,e)=>t+e.length,0),s=$.map((t,e)=>{const o=a[t.key]||[];return`
        <div class="pipe-item pipe-item--${t.key}" data-stage="${t.key}">
          <span class="pipe-item__dot" style="background:${t.color}"></span>
          <span class="pipe-item__label">${t.label}</span>
          <span class="pipe-item__count">${o.length}</span>
        </div>
        ${e<$.length-1?'<span class="pipe-arrow">→</span>':""}
      `}).join("");y.innerHTML=`
      <div class="page-header">
        <div><h1 class="page-header__title">录用管理</h1><p class="page-header__subtitle">管理候选人录用决策和Offer流程 · 共 ${r} 人</p></div>
      </div>

      <div class="pipe-bar" id="pipe-bar">
        ${s}
      </div>

      <div class="results-actions">
        <button class="btn btn-primary" id="btn-add-result">添加录用决策</button>
        <button class="btn btn-secondary" id="btn-offer">发送Offer</button>
      </div>

      <div class="stat-grid">
        ${b({title:"📊 审核中",value:a["in-review"].length+a["offer-pending"].length})}
        ${b({title:"📨 Offer发放",value:a["offer-sent"].length})}
        ${b({title:"✅ 已入职",value:a["offer-accepted"].length})}
        ${b({title:"❌ 已淘汰",value:a.rejected.length+a["offer-declined"].length})}
      </div>
    `,(l=document.getElementById("btn-add-result"))==null||l.addEventListener("click",E),(n=document.getElementById("btn-offer"))==null||n.addEventListener("click",k),document.querySelectorAll(".pipe-item").forEach(t=>{t.addEventListener("click",()=>{const e=t.dataset.stage,o=$.find(p=>p.key===e),d=a[e]||[];g(o,d)})})}function g(a,r){const s=document.createElement("div");r.length===0?s.innerHTML='<div class="empty-state"><div class="empty-state__desc">该阶段暂无候选人</div></div>':s.innerHTML=r.map(e=>`
        <div class="pipe-card" data-id="${e.id}">
          <div class="pipe-card__main">
            <div class="pipe-card__name">${e.candidateName}</div>
            <div class="pipe-card__pos">${e.position}</div>
          </div>
          ${e.offerDetails?`<div class="pipe-card__offer">${e.offerDetails.salary} · ${e.offerDetails.startDate}</div>`:""}
          <div class="pipe-card__arrow">›</div>
        </div>
      `).join(""),v.show({title:`${a.label} — ${r.length} 人`,body:s,footer:'<button class="btn btn-secondary modal-close-btn">关闭</button>'});const l=document.querySelectorAll(".modal-overlay"),t=l[l.length-1].querySelector(".modal-content");t.querySelector(".modal-close-btn").addEventListener("click",()=>{l.forEach(e=>e.remove())}),t.querySelectorAll(".pipe-card").forEach(e=>{e.addEventListener("click",()=>{const o=c.getById(e.dataset.id);o&&(l.forEach(d=>d.remove()),S(o))})})}function E(){const a=u.getAll(),r=c.getAll().map(o=>o.resumeId),s=a.filter(o=>!r.includes(o.id));if(s.length===0){m.warning("没有新的待决策候选人");return}const l=s.map(o=>`<option value="${o.id}">${o.name} — ${o.position}</option>`).join(""),n=document.createElement("div");n.innerHTML=`
      <div class="form-group"><label class="form-label">选择候选人</label><select class="form-select" id="result-candidate">${l}</select></div>
      <div class="form-group"><label class="form-label">决策</label><select class="form-select" id="result-decision"><option value="pending">待定</option><option value="offer">发Offer</option><option value="rejected">已淘汰</option><option value="hold">暂缓</option></select></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="result-comments"></textarea></div>
    `,v.show({title:"添加录用决策",body:n,footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-confirm-btn">确认</button>'});const t=document.querySelectorAll(".modal-overlay"),e=t[t.length-1].querySelector(".modal-content");e.querySelector(".modal-cancel-btn").addEventListener("click",()=>{t.forEach(o=>o.remove())}),e.querySelector(".modal-confirm-btn").addEventListener("click",()=>{const o=document.getElementById("result-candidate").value,d=u.getById(o),p=document.getElementById("result-decision").value,_=p==="offer"?"offer-pending":p==="rejected"?"rejected":"in-review";c.create({resumeId:o,candidateName:d.name,position:d.position,decision:p,status:_,comments:document.getElementById("result-comments").value,reportIds:f.getAll({resumeId:o}).map(h=>h.id)}),m.show("录用决策已添加"),i(),t.forEach(h=>h.remove())})}function k(){const a=c.getByStatus("offer-pending");if(a.length===0){m.warning("没有待发Offer的候选人");return}const r=a.map(t=>`<option value="${t.id}">${t.candidateName} — ${t.position}</option>`).join(""),s=document.createElement("div");s.innerHTML=`
      <div class="form-group"><label class="form-label">候选人</label><select class="form-select" id="offer-candidate">${r}</select></div>
      <div class="form-group"><label class="form-label">薪资</label><input class="form-input" id="offer-salary" placeholder="例如：15K-20K" /></div>
      <div class="form-group"><label class="form-label">入职日期</label><input class="form-input" type="date" id="offer-start-date" /></div>
      <div class="form-group"><label class="form-label">职位</label><input class="form-input" id="offer-position" /></div>
      <div class="form-group"><label class="form-label">部门</label><input class="form-input" id="offer-dept" /></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="offer-notes"></textarea></div>
    `,v.show({title:"发送Offer",body:s,footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-confirm-btn">发送Offer</button>'});const l=document.querySelectorAll(".modal-overlay"),n=l[l.length-1].querySelector(".modal-content");n.querySelector(".modal-cancel-btn").addEventListener("click",()=>{l.forEach(t=>t.remove())}),n.querySelector(".modal-confirm-btn").addEventListener("click",()=>{const t=document.getElementById("offer-candidate").value;c.makeOffer(t,{salary:document.getElementById("offer-salary").value,startDate:document.getElementById("offer-start-date").value,position:document.getElementById("offer-position").value,department:document.getElementById("offer-dept").value,notes:document.getElementById("offer-notes").value}),m.show("Offer已发送"),i(),l.forEach(e=>e.remove())})}function S(a){const s=[{key:"in-review",label:"审核中"},{key:"offer-pending",label:"Offer待发"},{key:"offer-sent",label:"已发送"},{key:"offer-accepted",label:"已接受"},{key:"offer-declined",label:"已拒绝"},{key:"rejected",label:"已淘汰"}].map(e=>`<option value="${e.key}" ${e.key===a.status?"selected":""}>${e.label}</option>`).join(""),l=document.createElement("div");l.innerHTML=`
      <div style="font-size:14px;color:#64748b;margin-bottom:16px">
        <span>候选人: <strong>${a.candidateName}</strong></span>
        <span style="margin-left:24px">职位: ${a.position}</span>
        <span style="margin-left:24px">决策: ${I(a.decision)}</span>
      </div>
      ${a.offerDetails?`<div style="font-size:14px;color:#64748b;margin-bottom:16px"><span>薪资: ${a.offerDetails.salary}</span><span style="margin-left:24px">入职: ${a.offerDetails.startDate}</span></div>`:""}
      <div class="form-group"><label class="form-label">状态</label><select class="form-select" id="detail-status">${s}</select></div>
      <div class="form-group"><label class="form-label">备注</label><textarea class="form-textarea" id="detail-comments">${a.comments||""}</textarea></div>
    `,v.show({title:`${a.candidateName} 的录用详情`,body:l,footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-save-btn">保存</button><button class="btn btn-danger modal-del-btn">删除</button>'});const n=document.querySelectorAll(".modal-overlay"),t=n[n.length-1].querySelector(".modal-content");t.querySelector(".modal-cancel-btn").addEventListener("click",()=>{n.forEach(e=>e.remove())}),t.querySelector(".modal-save-btn").addEventListener("click",()=>{c.update(a.id,{status:document.getElementById("detail-status").value,comments:document.getElementById("detail-comments").value}),m.show("已更新"),i(),n.forEach(e=>e.remove())}),t.querySelector(".modal-del-btn").addEventListener("click",()=>{c.delete(a.id),m.show("已删除"),i(),n.forEach(e=>e.remove())})}i()});
