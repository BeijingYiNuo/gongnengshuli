import{i as O,a as R,R as j,T as h,c as N,d as T,b as D}from"./resume-service-B-QZ7HuQ.js";/* empty css                      */import{s as z}from"./status-badge-CEy4GzKa.js";import{A as w}from"./ai-service-B5gE9bmF.js";import{f as J}from"./format-q7st_ORJ.js";const c="review_queue",u="review_index",y="review_history",v="review_log";document.addEventListener("DOMContentLoaded",()=>{O();const I=R("resumes"),d=new j,E=new URLSearchParams(window.location.search),f=E.get("id"),b=E.get("type")||"new";let s=[],n=0,m=[];function A(){s=d.getByStatus(b).map(o=>o.id),!f&&s.length>0&&(sessionStorage.getItem(c)||sessionStorage.removeItem(v));const i=sessionStorage.getItem(c);if(i&&(s=JSON.parse(i).filter(l=>{const t=d.getById(l);return t&&t.status===b})),s.length===0){sessionStorage.removeItem(c),sessionStorage.removeItem(u),sessionStorage.removeItem(y);return}if(sessionStorage.setItem(c,JSON.stringify(s)),f&&s.includes(f))n=s.indexOf(f);else{const o=sessionStorage.getItem(u);n=o?Math.min(parseInt(o),s.length-1):0}const r=sessionStorage.getItem(y);m=r?JSON.parse(r):[]}function S(){sessionStorage.setItem(c,JSON.stringify(s)),sessionStorage.setItem(u,String(n)),sessionStorage.setItem(y,JSON.stringify(m))}function x(){if(s.length===0||n>=s.length)return null;const e=d.getById(s[n]);return e&&e.status!==b?(L(),S(),n>=s.length?null:d.getById(s[n])):e}function _(){if(T(I),s.length===0||n>=s.length){const t=JSON.parse(sessionStorage.getItem(v)||"[]");$(t);return}const e=x();if(!e){const t=JSON.parse(sessionStorage.getItem(v)||"[]");$(t);return}const i=w.scoreResume(e),r=w.generateTags(e),o=w.generateSummary(e),l=i>=85?"success":i>=65?"warning":"danger";I.innerHTML=`
      <!-- Review Progress Bar -->
      <div class="review-bar">
        <div class="review-bar__progress">
          审阅进度 <strong>${n+1}</strong> / ${s.length}
        </div>
        <div class="review-bar__nav">
          <button class="btn btn-sm btn-secondary" id="btn-prev" ${m.length===0?"disabled":""}>← 上一份</button>
          <button class="btn btn-sm btn-ghost" id="btn-back-list">返回列表</button>
        </div>
      </div>

      <!-- Candidate Header -->
      <div class="card" style="margin-bottom:var(--space-6)">
        <div class="card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
            <div>
              <div class="candidate-name">${e.name}</div>
              <div class="candidate-position">${e.position}</div>
              <div style="margin-top:var(--space-2);display:flex;align-items:center;gap:12px;flex-wrap:wrap">
                ${z(e.status)}
                <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">来源: ${D[e.source]||e.source}</span>
                <span style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${J(e.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Analysis -->
      <div class="card" style="margin-bottom:var(--space-6);border-left:4px solid var(--color-${l})">
        <div class="card-header" style="display:flex;align-items:center;gap:12px">
          🤖 AI 智能分析
          <span class="badge badge-${l}">综合评分 ${i}/100</span>
        </div>
        <div class="card-body">
          <p style="font-size:var(--font-size-sm);line-height:var(--line-height-relaxed);margin-bottom:var(--space-3)">${o}</p>
          <div class="section-title">🏷 自动标签</div>
          <div class="detail-skills">${r.map(t=>`<span class="tag-pill tag-pill--large">${t}</span>`).join("")}</div>
        </div>
      </div>

      <!-- Detail Grid -->
      <div class="detail-grid">
        <div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">📧 联系方式</div>
              <div class="detail-field"><div class="detail-field__label">邮箱</div><div class="detail-field__value">${e.email||"-"}</div></div>
              <div class="detail-field"><div class="detail-field__label">电话</div><div class="detail-field__value">${e.phone||"-"}</div></div>
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">💡 技能</div>
              <div class="detail-skills">${e.skills.length?e.skills.map(t=>`<span class="skill-tag">${t}</span>`).join(""):'<span class="detail-empty">暂无</span>'}</div>
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">🎓 教育</div>
              ${e.education.length?e.education.map(t=>`<div style="margin-bottom:8px"><strong style="font-size:14px">${t.school}</strong><div style="font-size:12px;color:var(--color-text-secondary)">${t.degree} · ${t.major} · ${t.startYear}-${t.endYear}</div></div>`).join(""):'<span class="detail-empty">暂无</span>'}
            </div>
          </div>
        </div>
        <div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">💼 工作经历</div>
              ${e.experience.length?e.experience.map(t=>`<div style="margin-bottom:12px"><strong style="font-size:14px">${t.title} · ${t.company}</strong><div style="font-size:12px;color:var(--color-text-secondary)">${t.startDate} ~ ${t.endDate}</div><div style="font-size:13px;color:var(--color-text-secondary);margin-top:4px">${t.description}</div></div>`).join(""):'<span class="detail-empty">暂无</span>'}
            </div>
          </div>
          <div class="detail-section card" style="margin-bottom:var(--space-4)">
            <div class="card-body">
              <div class="detail-section__title">📝 备注</div>
              <textarea class="form-textarea" id="review-notes" style="min-height:80px">${e.notes||""}</textarea>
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
    `,document.getElementById("btn-pass").addEventListener("click",()=>g("passed","通过")),document.getElementById("btn-pending").addEventListener("click",()=>g("pending","待定")),document.getElementById("btn-reject").addEventListener("click",()=>g("rejected","淘汰")),document.getElementById("btn-prev").addEventListener("click",B),document.getElementById("btn-back-list").addEventListener("click",()=>{sessionStorage.removeItem(c),sessionStorage.removeItem(u),sessionStorage.removeItem(y),window.location.href="/resumes.html"}),document.getElementById("review-notes").addEventListener("input",t=>{d.update(e.id,{notes:t.target.value})})}function g(e,i){const r=x();if(!r)return;const o=document.getElementById("review-notes");o&&d.update(r.id,{notes:o.value}),d.update(r.id,{status:e}),h.show(`${r.name} → ${i}`);const l=JSON.parse(sessionStorage.getItem(v)||"[]");l.push({id:r.id,name:r.name,position:r.position,status:e,statusLabel:N[e]||e,summary:w.generateSummary(r).substring(0,80)+"...",time:new Date().toISOString()}),sessionStorage.setItem(v,JSON.stringify(l)),m.push(n),L(),S(),n>=s.length?(sessionStorage.removeItem(c),sessionStorage.removeItem(u),sessionStorage.removeItem(y),$(l)):_()}function L(){for(let e=n+1;e<s.length;e++){const i=d.getById(s[e]);if(i&&i.status===b){n=e;return}}for(let e=0;e<n;e++){const i=d.getById(s[e]);if(i&&i.status===b){n=e;return}}n=s.length}function B(){m.length!==0&&(n=m.pop(),S(),_())}function $(e){const i=e.filter(a=>a.status==="pending"),r=e.filter(a=>a.status!=="pending"),o={};e.forEach(a=>{o[a.statusLabel]=(o[a.statusLabel]||0)+1});const l=Object.entries(o).map(([a,p])=>`${a} ${p} 人`).join(" · ");I.innerHTML=`
      <div class="review-empty">
        <div class="review-empty__icon">🎉</div>
        <div class="review-empty__title">审阅完成</div>
        <div class="review-empty__desc">本次共审阅 ${e.length} 份简历 · ${l}</div>
        <a href="/resumes.html" class="btn btn-primary" style="margin-bottom:var(--space-6)">返回简历列表</a>
      </div>

      ${r.length>0?`
      <div class="card" style="margin-bottom:var(--space-6)">
        <div class="card-header">📋 已审阅 · ${r.length} 人</div>
        <div class="card-body card-body--tight">
          <table class="data-table">
            <thead><tr><th>姓名</th><th>职位</th><th>AI摘要</th><th>结果</th></tr></thead>
            <tbody>
              ${r.map(a=>`
                <tr>
                  <td style="font-weight:var(--font-weight-medium)">${a.name}</td>
                  <td style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${a.position}</td>
                  <td style="font-size:var(--font-size-xs);color:var(--color-text-secondary);max-width:300px">${a.summary}</td>
                  <td>${z(a.status)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
      `:""}

      ${i.length>0?`
      <div class="card" style="border-left:4px solid var(--color-warning)">
        <div class="card-header" style="display:flex;align-items:center;justify-content:space-between">
          <span>⏸ 待定 · ${i.length} 人</span>
          <div style="display:flex;gap:var(--space-2)">
            <button class="btn btn-sm btn-secondary" id="btn-wait-later">等等再看</button>
            <button class="btn btn-sm btn-warning" id="btn-review-again">再看一次</button>
          </div>
        </div>
        <div class="card-body card-body--tight">
          <table class="data-table">
            <thead><tr><th>姓名</th><th>职位</th><th>AI摘要</th></tr></thead>
            <tbody>
              ${i.map(a=>`
                <tr>
                  <td style="font-weight:var(--font-weight-medium)">${a.name}</td>
                  <td style="font-size:var(--font-size-sm);color:var(--color-text-secondary)">${a.position}</td>
                  <td style="font-size:var(--font-size-xs);color:var(--color-text-secondary);max-width:300px">${a.summary}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
      `:""}
    `;const t=document.getElementById("btn-wait-later");t&&t.addEventListener("click",()=>{sessionStorage.removeItem(v),h.show("待定简历已保留，可在简历列表查看"),window.location.href="/resumes.html"});const k=document.getElementById("btn-review-again");k&&k.addEventListener("click",()=>{const a=i.map(p=>p.id).filter(p=>p&&d.getById(p));if(a.length===0){h.warning("没有可重新审阅的简历");return}sessionStorage.setItem(c,JSON.stringify(a)),sessionStorage.setItem(u,"0"),sessionStorage.removeItem(y),sessionStorage.removeItem(v),h.show(`重新审阅 ${a.length} 份待定简历`),window.location.href="/review.html?type=pending"})}document.addEventListener("keydown",e=>{e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA"||e.target.tagName==="SELECT"||(e.key==="ArrowRight"?(e.preventDefault(),g("passed","通过")):e.key==="ArrowDown"?(e.preventDefault(),g("pending","待定")):e.key==="ArrowLeft"?(e.preventDefault(),g("rejected","淘汰")):e.key==="Backspace"&&!e.target.closest("textarea")&&(e.preventDefault(),B()))}),A(),_()});
