import { initApp } from '../app.js';
import { initLayout } from '../components/layout.js';
import { statusBadge } from '../components/status-badge.js';
import { Modal } from '../components/modal.js';
import { Toast } from '../components/toast.js';
import { InterviewService } from '../services/interview-service.js';
import { ResumeService } from '../services/resume-service.js';
import { ResultService } from '../services/result-service.js';
import { ReportService } from '../services/report-service.js';
import { INTERVIEW_TYPE_LABEL } from '../models/interview.js';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  const main = initLayout('dashboard');
  const interviewService = new InterviewService();
  const resumeService = new ResumeService();
  const resultService = new ResultService();
  const reportService = new ReportService();
  const allResumes = resumeService.getAll();
  const allInterviews = interviewService.getAll();
  const allResults = resultService.getAll();
  const today = new Date();
  const todayStr = today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  const newResumes = resumeService.getByStatus('new');
  const pendingResumes = resumeService.getByStatus('pending');
  const scheduledInterviews = allInterviews.filter(i => i.status === 'scheduled' || i.status === 'in-progress');
  const completedInterviews = allInterviews.filter(i => i.status === 'completed');
  const completedWithoutReport = completedInterviews.filter(i => !reportService.getByInterviewId(i.id));
  const pipeline = resultService.getPipeline();
  const openPositions = 12;
  const todayNewResumes = allResumes.filter(r => r.createdAt && r.createdAt.split('T')[0] === todayStr).length || 3;
  const monthHired = allResults.filter(r => r.status === 'offer-accepted').length;
  const pendingTasks = newResumes.length + pendingResumes.length + scheduledInterviews.length;

  const activities = [];
  scheduledInterviews.slice(0,3).forEach(i => activities.push({ type:'interview', name:i.candidateName, action:'已确认面试', time:i.updatedAt, pos:i.position }));
  completedInterviews.slice(0,2).forEach(i => activities.push({ type:'feedback', name:i.candidateName, action:'待填写反馈', time:i.updatedAt, pos:i.position }));
  allResults.filter(r=>r.status==='offer-sent').slice(0,1).forEach(r => activities.push({ type:'offer', name:r.candidateName, action:'Offer已发送', time:r.updatedAt, pos:r.position }));
  activities.sort((a,b) => new Date(b.time) - new Date(a.time));

  const risks = [];
  if (completedWithoutReport.length) risks.push({ text: completedWithoutReport.length+'场面试未提交反馈', link:'/reports.html', urgent:true });
  const oldInterviews = allInterviews.filter(i => i.scheduledDate < todayStr && (i.status==='scheduled'||i.status==='in-progress'));
  if (oldInterviews.length) risks.push({ text: oldInterviews.length+'场历史面试未处理', link:'/interviews.html', urgent:true });
  if (!risks.length) risks.push({ text: '所有面试均已按时完成', link:'', urgent:false });

  const positions = [
    { name:'前端开发工程师', stage:'面试中', bottleneck:'等待二面反馈', urgency:'高', owner:'王经理' },
    { name:'Java后端开发', stage:'简历筛选中', bottleneck:'简历量不足', urgency:'高', owner:'李主管' },
    { name:'高级产品经理', stage:'Offer阶段', bottleneck:'候选人待确认', urgency:'高', owner:'张总监' },
    { name:'UI/UX设计师', stage:'面试中', bottleneck:'—', urgency:'低', owner:'王经理' },
    { name:'数据分析师', stage:'已入职', bottleneck:'—', urgency:'低', owner:'李主管' },
  ];

  main.innerHTML = `<div class="page-header"><div><h1 class="page-header__title">今日工作流</h1><p class="page-header__subtitle">${today.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'})} · <span id="live-clock" style="font-weight:600;color:#2563eb"></span></p></div><div style="display:flex;gap:8px"><a href="/resumes.html" class="btn btn-primary btn-sm">+ 上传简历</a><a href="/interviews.html" class="btn btn-secondary btn-sm">安排面试</a><a href="/interview-assistant.html?interviewId=${(allInterviews.filter(i=>i.scheduledDate===todayStr&&(i.status==='scheduled'||i.status==='in-progress'))[0]||{}).id||''}" <span style="position:relative;display:inline-flex" id="start-iv-wrap"><button class="btn btn-sm" style="background:#16a34a;color:#fff;font-weight:500;border:none;cursor:pointer" id="start-iv-btn">▶ 开始面试 ▾</button><div style="display:none;position:absolute;top:100%;right:0;margin-top:4px;background:#fff;border:1px solid #e4e6eb;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.12);z-index:50;min-width:130px;overflow:hidden" id="start-iv-menu"><a href="/interviews.html" style="display:block;padding:10px 16px;font-size:13px;color:#1a1a1e;text-decoration:none;border-bottom:1px solid #f0f1f3">选择面试者</a><a href="/interview-assistant.html?interviewId=${(allInterviews.filter(i=>i.scheduledDate===todayStr&&(i.status==='scheduled'||i.status==='in-progress'))[0]||{}).id||''}" style="display:block;padding:10px 16px;font-size:13px;color:#1a1a1e;text-decoration:none">▶ 直接开始</a></div></span></div></div>
<div class="stat-grid"><div class="stat-card"><div class="stat-card__label">招聘中岗位</div><div class="stat-card__value">${openPositions}</div><div class="stat-card__trend up">+2 本周</div></div><div class="stat-card"><div class="stat-card__label">今日新增简历</div><div class="stat-card__value">${todayNewResumes}</div><div class="stat-card__trend up">较昨日 +3</div></div><div class="stat-card"><div class="stat-card__label">本月入职</div><div class="stat-card__value">${monthHired}</div><div class="stat-card__trend up">完成目标</div></div><div class="stat-card"><div class="stat-card__label">待处理事项</div><div class="stat-card__value">${pendingTasks}</div><div class="stat-card__trend warn">需关注</div></div></div>
<div style="display:grid;grid-template-columns:1fr 280px;gap:20px">
  <div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">
      <a href="/review.html?type=new" class="task-card task-card--blue"><div class="task-card__count">${newResumes.length}</div><div class="task-card__label">待筛选简历</div><div class="task-card__action">开始审阅 →</div></a>
      <a href="/interviews.html" class="task-card task-card--amber"><div class="task-card__count">${scheduledInterviews.length}</div><div class="task-card__label">待安排面试</div><div class="task-card__action">查看日程 →</div></a>
      <a href="/reports.html" class="task-card task-card--purple"><div class="task-card__count">${completedWithoutReport.length}</div><div class="task-card__label">待填写反馈</div><div class="task-card__action">立即填写 →</div></a>
      <a href="/results.html" class="task-card task-card--green"><div class="task-card__count">${(pipeline['in-review']||[]).length+(pipeline['offer-pending']||[]).length}</div><div class="task-card__label">Offer待审批</div><div class="task-card__action">进入审批 →</div></a>
    </div>
    <div class="card"><div class="card-header"><span>🔔 今日面试</span><div style="display:flex;gap:8px;align-items:center"><a href="/interviews.html" style="font-size:12px;color:#2563eb;text-decoration:none">全部 →</a></div></div><div class="card-body card-body--tight" id="schedule-container"></div></div>
    <div class="card"><div class="card-header"><span>岗位招聘控制台</span><a href="/results.html" style="font-size:12px;color:#2563eb;text-decoration:none">全部 →</a></div><div class="card-body card-body--tight"><table class="pos-table" style="margin:0;width:100%"><thead><tr><th>岗位名称</th><th>当前阶段</th><th>卡点</th><th>优先级</th><th>负责人</th></tr></thead><tbody>${positions.map(p=>`<tr class="${p.urgency==='高'?'row-urgent':''}"><td style="font-weight:600">${p.name}</td><td><span class="badge ${p.stage==='Offer阶段'?'badge-success':p.stage==='面试中'?'badge-warning':'badge-info'}">${p.stage}</span></td><td style="font-size:12px;color:${p.bottleneck==='—'?'#8c8c96':'#dc2626'}">${p.bottleneck}</td><td><span class="badge ${p.urgency==='高'?'badge-danger':p.urgency==='中'?'badge-warning':'badge-neutral'}">${p.urgency==='高'?'⚠ 关注':p.urgency==='中'?'中等':'正常'}</span></td><td style="font-size:12px;color:#8c8c96">${p.owner}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <div>
    <div class="card"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center"><span>快捷操作</span><span style="font-size:11px;color:#2563eb;cursor:pointer" id="btn-quick-settings">自定义</span></div><div class="card-body card-body--tight" style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="quick-actions-body"><a href="/resumes.html" class="quick-btn">上传简历</a><a href="/interviews.html" class="quick-btn">安排面试</a><a href="/review.html?type=new" class="quick-btn">审阅简历</a><a href="/resumes.html" class="quick-btn">人才库</a></div></div>
    <div class="card"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center"><span>本月指标</span><span style="font-size:11px;color:#2563eb;cursor:pointer" id="btn-kpi-settings">设置</span></div><div class="card-body card-body--tight" id="kpi-body"></div></div>
    <div class="card"><div class="card-header" id="mini-cal-title"></div><div class="card-body card-body--tight" style="padding:8px 16px"><div id="mini-cal" style="text-align:center"></div></div></div>
    <div class="card"><div class="card-header">风险提醒</div><div class="card-body card-body--tight">${risks.map(r=>`<a href="${r.link||'#'}" class="risk-item"><span class="risk-dot ${r.urgent?'warn':'ok'}"></span><span style="flex:1;min-width:0;font-size:12px;color:${r.urgent?'#92400e':'inherit'}">${r.text}</span>${r.link?'<span style="font-size:11px;color:#b0b0b8">→</span>':''}</a>`).join('')}</div></div>
  </div>
</div>
<div class="card" style="margin-top:24px"><div class="card-header">招聘漏斗</div><div class="card-body"><div class="funnel-row">${[{label:'新简历',count:allResumes.filter(r=>!r.deleted).length,color:'#e2e8f0'},{label:'初筛通过',count:allResumes.filter(r=>r.status==='passed'||r.status==='interviewed'||r.status==='offered'||r.status==='accepted').length,color:'#bfdbfe'},{label:'面试中',count:allInterviews.filter(i=>i.status==='scheduled'||i.status==='in-progress'||i.status==='completed').length,color:'#93c5fd'},{label:'Offer中',count:allResults.filter(r=>r.status==='offer-pending'||r.status==='offer-sent').length,color:'#60a5fa'},{label:'已入职',count:allResults.filter(r=>r.status==='offer-accepted').length,color:'#2563eb'}].map(f=>`<div class="funnel-item"><div class="funnel-val" style="color:${f.color}">${f.count}</div><div class="funnel-label">${f.label}</div></div>`).join('')}</div></div></div>`;

  // KPI
  var kpiTargets = JSON.parse(localStorage.getItem('hr_kpi_targets') || '{"resume":20,"interview":12,"offer":5,"hire":3}');
  function saveKPITargets() { localStorage.setItem('hr_kpi_targets', JSON.stringify(kpiTargets)); }
  function renderKPI() {
    var data = [
      {id:'resume', key:'筛选', done:allResumes.filter(function(r){return !r.deleted;}).length, color:'#2563eb'},
      {id:'interview', key:'面试', done:allInterviews.length, color:'#0891b2'},
      {id:'offer', key:'Offer', done:allResults.filter(function(r){return r.status==='offer-sent'||r.status==='offer-accepted'||r.status==='offer-declined';}).length, color:'#7c3aed'},
      {id:'hire', key:'入职', done:allResults.filter(function(r){return r.status==='offer-accepted';}).length, color:'#16a34a'},
    ];
    var el = document.getElementById('kpi-body');
    if (!el) return;
    el.innerHTML = data.map(function(k){
      var target = kpiTargets[k.id] || 5;
      var pct = Math.min(100, Math.round(k.done / target * 100));
      return '<div class="kpi-item"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;color:#52525b"><span>'+k.key+'</span><span>'+k.done+'/'+target+'</span></div><div style="height:5px;background:#f1f2f5;border-radius:3px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:'+k.color+';border-radius:3px"></div></div></div>';
    }).join('');
  }
  renderKPI();

  document.getElementById('btn-kpi-settings').addEventListener('click', function(){
      var body = document.createElement('div');
      var items = [{id:'resume',label:'简历筛选',val:kpiTargets.resume},{id:'interview',label:'面试安排',val:kpiTargets.interview},{id:'offer',label:'Offer发放',val:kpiTargets.offer},{id:'hire',label:'入职到岗',val:kpiTargets.hire}];
      body.innerHTML = items.map(function(k){return '<div class="form-group"><label class="form-label">'+k.label+' 目标</label><input class="form-input" type="number" min="1" id="kpi-'+k.id+'" value="'+k.val+'"></div>';}).join('');
      Modal.show({title:'设置本月指标', body:body, footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-save-btn">保存</button>'});
      var overlays = document.querySelectorAll('.modal-overlay'), content = overlays[overlays.length-1].querySelector('.modal-content');
      content.querySelector('.modal-cancel-btn').addEventListener('click',function(){overlays.forEach(function(o){o.remove();});});
      content.querySelector('.modal-save-btn').addEventListener('click',function(){
        items.forEach(function(k){kpiTargets[k.id]=parseInt(document.getElementById('kpi-'+k.id).value)||1;});
        saveKPITargets(); renderKPI(); Toast.show('指标已更新'); overlays.forEach(function(o){o.remove();});
      });
    });

  // Calendar
  var calSelectedDate = '';
  function renderMiniCal() {
    var now = new Date(), yr = now.getFullYear(), mo = now.getMonth();
    var title = document.getElementById('mini-cal-title');
    if (title) title.textContent = yr+'年'+(mo+1)+'月';
    var cal = document.getElementById('mini-cal');
    if (!cal) return;
    var wd = ['日','一','二','三','四','五','六'];
    var dim = new Date(yr,mo+1,0).getDate(), fd = new Date(yr,mo,1).getDay();
    var tdy = now.getDate();
    var ivDays = {};
    allInterviews.filter(function(i){return i.scheduledDate;}).forEach(function(i){var d=i.scheduledDate.split('-')[2];ivDays[d]=(ivDays[d]||0)+1;});
    var html = '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:0;font-size:12px;text-align:center;position:relative">';
    wd.forEach(function(d){html+='<div style="padding:6px 0;color:#b0b0b8;font-size:10px">'+d+'</div>';});
    var pmd = new Date(yr,mo,0).getDate();
    for (var i=0;i<fd;i++) html+='<div style="padding:5px 0;color:#e2e8f0;font-size:12px">'+(pmd-fd+i+1)+'</div>';
    for (var d=1;d<=dim;d++){
      var ds=yr+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),it=d===tdy,is=ds===calSelectedDate,iv=ivDays[String(d).padStart(2,'0')];
      var cls='mini-cal__day';if(it)cls+=' today';else if(is)cls+=' sel';else if(iv)cls+=' iv';
      html+='<div class="'+cls+'" data-date="'+ds+'" style="padding:5px 0;cursor:pointer;font-size:12px;border-radius:6px">'+d+(iv?'<span class="mini-cal__dot'+(it?'" style="background:#fff"':'')+'"></span>':'')+'</div>';
    }
    html+='<div class="cal-popover" id="cal-popover" style="display:none"></div></div>';
    cal.innerHTML=html;
    cal.querySelectorAll('.mini-cal__day').forEach(function(day){day.addEventListener('click',function(e){e.stopPropagation();calSelectedDate=day.dataset.date;renderMiniCal();showCalPopover(day,calSelectedDate);});});
  }
  renderMiniCal();
  function showCalPopover(target,ds){
    var pop=document.getElementById('cal-popover');if(!pop)return;
    var list=allInterviews.filter(function(i){return i.scheduledDate===ds&&i.status!=='cancelled';});
    if(!list.length){pop.style.display='none';return;}
    pop.innerHTML='<div style="font-size:11px;color:#8c8c96;margin-bottom:6px">'+ds+'</div>'+list.map(function(iv){return '<div class="cal-pop-item"><div style="width:24px;height:24px;border-radius:50%;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;flex-shrink:0">'+iv.candidateName[0]+'</div><div><div style="font-size:12px;font-weight:600">'+iv.candidateName+'</div><div style="font-size:10px;color:#8c8c96">'+iv.startTime+'-'+iv.endTime+' · '+INTERVIEW_TYPE_LABEL[iv.type]+'</div></div>'+statusBadge(iv.status)+'</div>';}).join('');
    pop.style.display='block';
  }
  document.addEventListener('click',function(e){if(!e.target.closest('.mini-cal__day')&&!e.target.closest('#cal-popover')){var p=document.getElementById('cal-popover');if(p)p.style.display='none';calSelectedDate='';renderMiniCal();}});

  // Interview schedule
  function updateInterviewSchedule(ds){
    var c=document.getElementById('schedule-container');if(!c)return;
    var list=allInterviews.filter(function(i){return i.scheduledDate===ds&&i.status!=='cancelled';});
    if(!list.length){c.innerHTML='<div class="schedule-empty">今日暂无面试</div>';return;}
    c.innerHTML=list.map(function(iv){return '<div class="db-row"><span style="font-weight:600;font-size:13px;min-width:85px">'+iv.startTime+'-'+iv.endTime+'</span><div style="width:34px;height:34px;border-radius:50%;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;flex-shrink:0">'+iv.candidateName[0]+'</div><div style="flex:1;min-width:0"><div style="font-weight:600;font-size:13px">'+iv.candidateName+' <span style="font-weight:400;font-size:12px;color:#8c8c96">'+iv.position+'</span></div><div style="font-size:11px;color:#8c8c96;margin-top:1px">'+INTERVIEW_TYPE_LABEL[iv.type]+' · 第'+iv.round+'轮 · '+(iv.interviewers||[]).join('、')+'</div></div>'+statusBadge(iv.status)+'<div style="display:flex;gap:4px;flex-shrink:0"><a href="/resume-detail.html?id='+iv.resumeId+'" class="btn btn-sm btn-ghost">简历</a>'+(iv.status==='scheduled'||iv.status==='in-progress'?'<a href="/interview-assistant.html?interviewId='+iv.id+'" class="btn btn-sm btn-primary">进入</a>':'')+'</div></div>';}).join('');
  }
  // Custom quick actions
  var defaultQuickActions = [
    {label:'上传简历',link:'/resumes.html'},{label:'安排面试',link:'/interviews.html'},
    {label:'审阅简历',link:'/review.html?type=new'},{label:'人才库',link:'/resumes.html'}
  ];
  var quickActions = JSON.parse(localStorage.getItem('hr_quick_actions')||'null') || defaultQuickActions;
  function renderQuickActions(){
    var el = document.getElementById('quick-actions-body');
    if(el) el.innerHTML = quickActions.map(function(a){return '<a href="'+a.link+'" class="quick-btn">'+a.label+'</a>';}).join('');
  }
  document.getElementById('btn-quick-settings').addEventListener('click',function(){
    var items = JSON.parse(JSON.stringify(quickActions));
    function renderForm(){
      return items.map(function(a,i){return '<div style="display:flex;gap:8px;margin-bottom:8px;align-items:center"><input class="form-input" value="'+a.label+'" data-idx="'+i+'" data-field="label" style="flex:1" placeholder="名称"><input class="form-input" value="'+a.link+'" data-idx="'+i+'" data-field="link" style="flex:1" placeholder="链接"><button class="btn btn-sm btn-ghost" style="color:var(--color-danger)" data-idx="'+i+'" data-action="del">×</button></div>';}).join('');
    }
    var body = document.createElement('div');
    body.innerHTML = renderForm()+'<button class="btn btn-sm btn-ghost" id="btn-add-quick" style="color:#2563eb">+ 添加</button>';
    Modal.show({title:'自定义快捷操作', body:body, footer:'<button class="btn btn-secondary modal-cancel-btn">取消</button><button class="btn btn-primary modal-save-btn">保存</button>'});
    var overlays = document.querySelectorAll('.modal-overlay'), content = overlays[overlays.length-1].querySelector('.modal-content');
    function refreshForm(){ content.querySelector('.modal-body').innerHTML = renderForm()+'<button class="btn btn-sm btn-ghost" id="btn-add-quick" style="color:#2563eb">+ 添加</button>'; bindEvents(); }
    function bindEvents(){
      content.querySelectorAll('input').forEach(function(inp){inp.addEventListener('input',function(){var i=parseInt(inp.dataset.idx);items[i][inp.dataset.field]=inp.value;});});
      content.querySelectorAll('[data-action="del"]').forEach(function(b){b.addEventListener('click',function(){items.splice(parseInt(b.dataset.idx),1);refreshForm();});});
      var addBtn = content.querySelector('#btn-add-quick'); if(addBtn) addBtn.addEventListener('click',function(){items.push({label:'新操作',link:'/'});refreshForm();});
    }
    bindEvents();
    content.querySelector('.modal-cancel-btn').addEventListener('click',function(){overlays.forEach(function(o){o.remove();});});
    content.querySelector('.modal-save-btn').addEventListener('click',function(){
      quickActions = items.filter(function(a){return a.label&&a.link;});
      localStorage.setItem('hr_quick_actions',JSON.stringify(quickActions));
      renderQuickActions();
      Toast.show('快捷操作已更新');
      overlays.forEach(function(o){o.remove();});
    });
  });

  updateInterviewSchedule(todayStr);

  // Start interview dropdown
  setTimeout(function(){
    var btn = document.getElementById('start-iv-btn');
    var menu = document.getElementById('start-iv-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', function(e){ e.stopPropagation(); menu.style.display = menu.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', function(){ menu.style.display = 'none'; });
  }, 0);

  function tick(){var el=document.getElementById('live-clock');if(el){var d=new Date();el.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0');}}
  tick();setInterval(tick,1000);
});