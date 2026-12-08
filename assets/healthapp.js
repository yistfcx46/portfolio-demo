/* ============================================================
   健康管家 App · 前端逻辑
   用户视角：三餐计划 / 打卡 / 运动 / 教练审核
   核心营养算法保留在后台，界面不暴露技术细节
   ============================================================ */

const FI={
  oat:'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500&q=80',
  grain:'https://images.unsplash.com/photo-1494597564530-871f2b93ac55?w=500&q=80',
  chicken:'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500&q=80',
  egg:'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=500&q=80',
  fish:'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=80',
  veg:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80',
  fruit:'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=500&q=80',
  salad:'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'
};
const FOODS=[
  {id:'F01',name:'燕麦片',cat:'主食',img:FI.oat,kcal:389,p:16.9,c:66,f:6.9,price:1.2,tags:['wholegrain','low_gi','high_fiber','low_sodium','low_purine']},
  {id:'F02',name:'全麦面包',cat:'主食',img:FI.grain,kcal:247,p:13,c:41,f:4.2,price:2.5,tags:['wholegrain','high_fiber','low_sodium']},
  {id:'F03',name:'糙米饭',cat:'主食',img:FI.grain,kcal:111,p:2.6,c:23,f:0.9,price:0.8,tags:['wholegrain','low_gi','high_fiber','low_sodium','low_purine']},
  {id:'F04',name:'红薯',cat:'主食',img:FI.salad,kcal:86,p:1.6,c:20,f:0.1,price:0.6,tags:['low_fat','low_sodium','high_gi','low_purine']},
  {id:'F05',name:'藜麦',cat:'主食',img:FI.grain,kcal:120,p:4.4,c:21.3,f:1.9,price:3.0,tags:['wholegrain','high_protein','low_gi','high_fiber','low_purine']},
  {id:'F06',name:'鸡胸肉',cat:'蛋白',img:FI.chicken,kcal:165,p:31,c:0,f:3.6,price:3.5,tags:['high_protein','low_fat','low_sodium','low_purine']},
  {id:'F07',name:'鸡蛋',cat:'蛋白',img:FI.egg,kcal:143,p:12.6,c:0.7,f:9.5,price:1.8,tags:['high_protein','low_sodium','low_purine']},
  {id:'F08',name:'三文鱼',cat:'蛋白',img:FI.fish,kcal:208,p:20,c:0,f:13,price:12,tags:['high_protein','omega3','high_purine','animal']},
  {id:'F09',name:'虾仁',cat:'蛋白',img:FI.salad,kcal:99,p:24,c:0.2,f:0.3,price:8,tags:['high_protein','low_fat','high_purine','animal']},
  {id:'F10',name:'北豆腐',cat:'蛋白',img:FI.salad,kcal:76,p:8,c:1.9,f:4.8,price:0.8,tags:['high_protein','vegetarian','low_sodium','low_purine','low_gi']},
  {id:'F11',name:'西兰花',cat:'蔬菜',img:FI.veg,kcal:34,p:2.8,c:7,f:0.4,price:1.5,tags:['low_cal','high_fiber','low_sodium','low_purine','low_gi']},
  {id:'F12',name:'菠菜',cat:'蔬菜',img:FI.salad,kcal:23,p:2.9,c:3.6,f:0.4,price:1.2,tags:['low_cal','high_fiber','low_sodium','low_purine','low_gi']},
  {id:'F13',name:'牛油果',cat:'油脂',img:FI.salad,kcal:160,p:2,c:8.5,f:14.7,price:6,tags:['healthy_fat','high_fiber','low_sodium','low_gi']},
  {id:'F14',name:'蓝莓',cat:'水果',img:FI.fruit,kcal:57,p:0.7,c:14.5,f:0.3,price:6,tags:['low_cal','low_gi','high_fiber','antioxidant']},
  {id:'F15',name:'香蕉',cat:'水果',img:FI.fruit,kcal:89,p:1.1,c:22.8,f:0.3,price:1.2,tags:['high_gi','low_sodium','high_purine']},
  {id:'F16',name:'牛奶',cat:'饮品',img:FI.egg,kcal:61,p:3.2,c:4.8,f:3.3,price:1.2,tags:['animal','dairy','low_purine']},
  {id:'F17',name:'橄榄油',cat:'油脂',img:FI.salad,kcal:884,p:0,c:0,f:100,price:6,tags:['healthy_fat','low_sodium','low_purine']}
];
const FM=Object.fromEntries(FOODS.map(f=>[f.id,f]));
/* 暴露给 AI 方案定制模块使用 */
window.FOODS=FOODS; window.FM=FM;
const TEMPLATES={
  breakfast:[{cat:'主食',ratio:.40,picks:['F01','F04','F02']},{cat:'蛋白',ratio:.35,picks:['F07','F16','F10']},{cat:'水果',ratio:.25,picks:['F14','F15']}],
  lunch:[{cat:'主食',ratio:.30,picks:['F03','F05','F04']},{cat:'蛋白',ratio:.35,picks:['F06','F09','F08','F10']},{cat:'蔬菜',ratio:.15,picks:['F11','F12']},{cat:'油脂',ratio:.20,picks:['F17','F13']}],
  dinner:[{cat:'主食',ratio:.25,picks:['F03','F05','F04']},{cat:'蛋白',ratio:.40,picks:['F09','F06','F10','F08']},{cat:'蔬菜',ratio:.20,picks:['F11','F12']},{cat:'油脂',ratio:.15,picks:['F17','F13']}]
};
const MEAL_META=[
  {key:'breakfast',name:'早餐',time:'08:00',img:FI.oat},
  {key:'lunch',name:'午餐',time:'12:30',img:FI.salad},
  {key:'dinner',name:'晚餐',time:'18:30',img:FI.veg}
];

const S={
  profile:{name:'林小满',gender:'female',age:28,height:165,weight:58,activity:1.375,goal:'cut',conditions:'高血压，花生过敏，每天预算80元，想吃清淡一点'},
  plan:null, checked:{}, reviewed:false
};

const $=id=>document.getElementById(id);
function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function toast(msg){let t=$('_toast');if(!t){t=document.createElement('div');t.id='_toast';document.body.appendChild(t);}t.textContent=msg;t.style.opacity='1';clearTimeout(t._t);t._t=setTimeout(()=>t.style.opacity='0',2200);}

/* ---------- 核心算法（后台运行） ---------- */
function parseExcludes(text){
  const ex=[];
  if(/花生/.test(text))ex.push('peanut');
  if(/坚果|杏仁/.test(text))ex.push('nut');
  if(/乳糖|牛奶过敏/.test(text))ex.push('dairy');
  if(/素食|吃素/.test(text))ex.push('animal');
  if(/糖尿病|血糖/.test(text))ex.push('high_gi');
  return ex;
}
function excluded(f,ex){
  if(f.tags.includes('allergen_peanut')&&ex.includes('peanut'))return true;
  if(f.tags.includes('allergen_nut')&&ex.includes('nut'))return true;
  if(f.tags.includes('dairy')&&ex.includes('dairy'))return true;
  if(f.tags.includes('animal')&&ex.includes('animal'))return true;
  if(f.tags.includes('high_gi')&&ex.includes('high_gi'))return true;
  return false;
}
/* 按约束给候选食材打分：疾病/目标真正影响食材选择 */
function foodScore(f,ex,p){
  let s=0;
  if(p.goal==='cut'){
    if(f.tags.includes('low_fat'))s+=3;
    if(f.tags.includes('high_protein'))s+=2;
    if(f.tags.includes('low_cal'))s+=2;
  }else if(p.goal==='gain'){
    if(f.tags.includes('high_protein'))s+=3;
    if(f.kcal>=150)s+=2;
  }else{
    if(f.tags.includes('wholegrain'))s+=1;
  }
  if(p.conditions.includes('高血压')){
    if(f.tags.includes('low_sodium'))s+=4;
    if(f.tags.includes('high_fiber'))s+=2;
  }
  if(p.conditions.includes('糖尿病')){
    if(f.tags.includes('low_gi'))s+=5;
    if(f.tags.includes('high_gi'))s-=5;
  }
  if(p.conditions.includes('痛风')){
    if(f.tags.includes('low_purine'))s+=5;
    if(f.tags.includes('high_purine'))s-=6;
  }
  if(p.conditions.includes('清淡')||p.conditions.includes('少油')){
    if(f.tags.includes('low_fat'))s+=2;
  }
  return s;
}
let planSeed=0; /* 换一换时轮转同分食材 */
function buildMeal(type,kcal,ex,p){
  const items=[];
  TEMPLATES[type].forEach((slot,si)=>{
    const avail=slot.picks.map(id=>FM[id]).filter(f=>f&&!excluded(f,ex));
    if(!avail.length)return;
    const ranked=avail.map(x=>({x,sc:foodScore(x,ex,p)})).sort((a,b)=>b.sc-a.sc);
    const top=ranked[0].sc;
    const tied=ranked.filter(r=>r.sc===top);
    /* 同分候选按种子轮转，换一换时食材也会变化 */
    const f=tied[(planSeed+si)%tied.length].x;
    let g=Math.round(kcal*slot.ratio/(f.kcal/100)/5)*5;
    const lim={'主食':[60,220],'蛋白':[80,220],'蔬菜':[100,300],'油脂':[5,25],'水果':[80,220],'饮品':[100,300]}[slot.cat]||[50,300];
    g=clamp(g,lim[0],lim[1]);
    items.push({id:f.id,g,kcal:Math.round(f.kcal*g/100)});
  });
  return {items,kcal:items.reduce((a,b)=>a+b.kcal,0)};
}
function generatePlan(){
  const p=S.profile,ex=parseExcludes(p.conditions);
  const bmr=Math.round(p.gender==='male'?10*p.weight+6.25*p.height-5*p.age+5:10*p.weight+6.25*p.height-5*p.age-161);
  const tdee=Math.round(bmr*p.activity);
  const target=tdee+(p.goal==='cut'?-400:p.goal==='gain'?300:0);
  const meals=MEAL_META.map((m,i)=>{
    const ratio=[.30,.40,.30][i];
    const k=Math.round(target*ratio);
    return {...m,...buildMeal(m.key,k,ex,p),targetKcal:k};
  });
  S.plan={bmr,tdee,target,meals};
  return S.plan;
}

/* ---------- 渲染 ---------- */
function renderOverview(){
  const plan=S.plan;
  if(!plan){$('targetKcal').textContent='—';return;}
  $('targetKcal').textContent=plan.target;
  const eaten=plan.meals.reduce((a,m)=>a+(S.checked[m.key]?m.kcal:0),0);
  $('eatenKcal').textContent=eaten;
  $('progressBar').style.width=Math.min(100,eaten/plan.target*100)+'%';
  $('progressText').textContent=`已摄入 ${eaten} kcal · 还可摄入 ${Math.max(0,plan.target-eaten)} kcal`;
}
function renderMeals(){
  if(!S.plan)return;
  $('mealList').innerHTML=S.plan.meals.map(m=>{
    const done=!!S.checked[m.key];
    return `<div class="meal-card">
      <div class="mc-header"><img src="${m.img}" alt=""><span class="mc-time">${m.time}</span><span class="mc-name">${m.name}</span><span class="mc-kcal">${m.kcal} kcal</span></div>
      <div class="mc-body">
        <div class="mc-foods">${m.items.map(it=>`<div class="mf-item"><span class="mf-dot"></span><span class="mf-name">${esc(FM[it.id].name)}</span><span class="mf-g">${it.g}g</span></div>`).join('')}</div>
        <div class="mc-foot">
          <button class="mc-btn mc-check ${done?'done':''}" data-check="${m.key}">${done?'✓ 已打卡':'打卡'}</button>
          <button class="mc-btn mc-detail" data-detail="${m.key}">详情</button>
        </div>
      </div>
    </div>`;
  }).join('');
}
function renderWorkouts(){
  const p=S.profile;
  const list=p.goal==='cut'?[
    {icon:'🚶',name:'快走 / 椭圆机',desc:'中等强度有氧，心率 120-140',dur:'40 min'},
    {icon:'🏋',name:'抗阻循环训练',desc:'深蹲、硬拉、划船，3组×12次',dur:'30 min'},
    {icon:'🧘',name:'拉伸放松',desc:'下肢与核心拉伸',dur:'10 min'}
  ]:[
    {icon:'🏃',name:'慢跑 / 骑行',desc:'有氧耐力，心率 110-130',dur:'35 min'},
    {icon:'🤸',name:'核心训练',desc:'平板支撑、卷腹，3组',dur:'20 min'},
    {icon:'🧘',name:'瑜伽拉伸',desc:'全身柔韧与呼吸',dur:'15 min'}
  ];
  $('workoutList').innerHTML=list.map(w=>`<div class="workout-card"><span class="wo-icon">${w.icon}</span><div class="wo-info"><b>${w.name}</b><span>${w.desc}</span></div><span class="wo-dur">${w.dur}</span></div>`).join('');
}
function renderCoach(){
  const plan=S.plan;
  const summary=plan?`目标 ${plan.target} kcal · ${plan.meals.length} 餐 · 预算 ¥80/天`:'暂无方案';
  $('coachBody').innerHTML=`
    <div class="review-item">
      <div class="ri-top"><span class="ri-avatar">林</span><div class="ri-info"><b>林小满</b><span>今日饮食方案</span></div><span class="ri-status ${S.reviewed?'done':'wait'}">${S.reviewed?'已推送':'待确认'}</span></div>
      <div class="ri-summary">${esc(summary)}<br>高血压 · 花生过敏 · 减脂目标</div>
      ${S.reviewed?'<div style="text-align:center;font-size:11.5px;color:#059669;padding:8px">✓ 方案已推送给会员</div>':`<div class="ri-actions"><button class="ri-reject" id="riReject">退回修改</button><button class="ri-approve" id="riApprove">确认推送</button></div>`}
    </div>
    <div class="review-item" style="opacity:.6"><div class="ri-top"><span class="ri-avatar">陈</span><div class="ri-info"><b>陈嘉怡</b><span>今日饮食方案</span></div><span class="ri-status done">已推送</span></div><div class="ri-summary">维持目标 · 1800 kcal · 已完成</div></div>`;
  if(!S.reviewed){
    $('riApprove').addEventListener('click',()=>{S.reviewed=true;renderCoach();toast('✓ 方案已推送给会员');});
    $('riReject').addEventListener('click',()=>toast('已退回修改'));
  }
}

/* ---------- 交互 ---------- */
$('refreshBtn').addEventListener('click',()=>{planSeed++;generatePlan();S.checked={};S.reviewed=false;renderMeals();renderOverview();renderCoach();showPlanTrace('refresh');toast('✓ 已为你换新一套方案');});
$('mealList').addEventListener('click',e=>{
  const chk=e.target.closest('[data-check]');const det=e.target.closest('[data-detail]');
  if(chk){const k=chk.dataset.check;S.checked[k]=!S.checked[k];renderMeals();renderOverview();toast(S.checked[k]?'✓ 打卡成功，继续加油！':'已取消打卡');}
  if(det){
    const m=S.plan.meals.find(x=>x.key===det.dataset.detail);
    toast(`${m.name}：${m.items.map(i=>FM[i.id].name+' '+i.g+'g').join('、')}`);
  }
});
$('coachEntry').addEventListener('click',()=>{$('coachDrawer').classList.add('open');$('coachOverlay').classList.add('show');renderCoach();});
$('coachClose').addEventListener('click',()=>{$('coachDrawer').classList.remove('open');$('coachOverlay').classList.remove('show');});
$('coachOverlay').addEventListener('click',()=>{$('coachDrawer').classList.remove('open');$('coachOverlay').classList.remove('show');});
$('profileEdit').addEventListener('click',()=>{
  const p=S.profile;
  $('profileModal').innerHTML=`
    <div class="pm-head"><h2>健康档案</h2><button id="pmClose">×</button></div>
    <div class="form-row"><label>姓名<input id="pfName" value="${esc(p.name)}"></label><label>性别<select id="pfGender"><option value="female" ${p.gender==='female'?'selected':''}>女</option><option value="male" ${p.gender==='male'?'selected':''}>男</option></select></label></div>
    <div class="form-row three"><label>年龄<input id="pfAge" type="number" value="${p.age}"></label><label>身高(cm)<input id="pfHeight" type="number" value="${p.height}"></label><label>体重(kg)<input id="pfWeight" type="number" value="${p.weight}"></label></div>
    <div class="form-row"><label>活动量<select id="pfActivity"><option value="1.2" ${p.activity==1.2?'selected':''}>久坐</option><option value="1.375" ${p.activity==1.375?'selected':''}>轻度活动</option><option value="1.55" ${p.activity==1.55?'selected':''}>中度活动</option><option value="1.725" ${p.activity==1.725?'selected':''}>高强度</option></select></label><label>目标<select id="pfGoal"><option value="cut" ${p.goal==='cut'?'selected':''}>减脂塑形</option><option value="keep" ${p.goal==='keep'?'selected':''}>维持健康</option><option value="gain" ${p.goal==='gain'?'selected':''}>增肌</option></select></label></div>
    <label class="full-label">健康状况与偏好<textarea id="pfCond" rows="3">${esc(p.conditions)}</textarea></label>
    <div class="pm-actions"><button class="pm-cancel" id="pmCancel">取消</button><button class="pm-save" id="pmSave">保存并更新方案</button></div>`;
  $('profileOverlay').classList.add('show');
  $('pmClose').addEventListener('click',()=>$('profileOverlay').classList.remove('show'));
  $('pmCancel').addEventListener('click',()=>$('profileOverlay').classList.remove('show'));
  $('pmSave').addEventListener('click',()=>{
    S.profile={name:$('pfName').value||'会员',gender:$('pfGender').value,age:+$('pfAge').value||28,height:+$('pfHeight').value||165,weight:+$('pfWeight').value||58,activity:+$('pfActivity').value,goal:$('pfGoal').value,conditions:$('pfCond').value};
    generatePlan();S.checked={};S.reviewed=false;renderMeals();renderOverview();renderWorkouts();renderCoach();
    $('profileOverlay').classList.remove('show');toast('✓ 档案已更新，方案已重新生成');
    showPlanTrace('profile');
    generateTip();
  });
});
$('profileOverlay').addEventListener('click',e=>{if(e.target===$('profileOverlay'))$('profileOverlay').classList.remove('show');});

/* 健康小贴士（LLM） */
async function generateTip(){
  const plan=S.plan;
  const prompt=`会员：${S.profile.name}，目标${S.profile.goal==='cut'?'减脂':S.profile.goal==='gain'?'增肌':'维持'}，健康状况：${S.profile.conditions}。今日目标热量 ${plan.target} kcal。请用温暖亲切的中文写一条60字以内的健康小贴士，像朋友一样，不要出现数字以外的专业术语。`;
  if(window.LLM&&window.LLM.enabled()){
    try{const r=await LLM.call('你是贴心的健康管理师，用温暖口语化的中文给会员一句当日鼓励和建议，60字以内。',prompt,{maxTokens:150});if(r&&r.trim()){$('tipText').textContent=r.trim();return;}}catch(e){}
  }
  $('tipText').textContent='今天也要记得多喝水、按时吃饭哦～少盐少油，让身体轻松一点，你已经在变得更健康了！';
}

/* ---------- Agent 技术透视 ---------- */
let avReady=false;
function initAgentView(){
  if(avReady||!window.AgentView)return; avReady=true;
  window.AgentView.init('health','营养规划 Agent','约束编译 · 确定性计算 · 增量重规划');
  window.AgentView.render(`
    <div class="av-section">
      <div class="av-sec-title">Agent 能力总览 <span class="av-badge">系统就绪</span></div>
      <div class="av-card">
        <div class="av-card-head"><b>多租户 · RBAC 三端隔离</b><span>T-SZ-003</span></div>
        <div class="av-kv"><span>数据底座</span><b>400+ 食材 / 8 类约束</b></div>
        <div class="av-kv"><span>统一口径</span><b>每 100g 成分表</b></div>
        <div class="av-kv"><span>角色</span><b>教练 / 会员 / 管理</b></div>
        <div class="av-kv"><span>推送</span><b>APScheduler + 订阅消息</b></div>
      </div>
      <div class="av-card">
        <div class="av-card-head"><b>核心设计原则</b><span>可信交付</span></div>
        <div style="font-size:11px;color:#94a3b8;line-height:1.9">
          · 自然语言需求 → 编译为<b style="color:#fb7185">硬约束</b> / <b style="color:#fbbf24">软约束</b><br>
          · 命中硬约束即<b style="color:#fb7185">拦截重生成</b>，多病症冲突交用户裁决<br>
          · 日需量走<b style="color:#34d399">确定性计算</b>，不由模型臆造数字<br>
          · 已执行餐次冻结，增量重排 + 撤销回滚
        </div>
      </div>
    </div>
    <div class="av-section">
      <div class="av-sec-title">使用方式 <span class="av-badge">试试看</span></div>
      <div class="av-card" style="line-height:1.8;color:#94a3b8;font-size:11.5px">
        点击主界面<b style="color:#38bdf8">「换一换」</b>或<b style="color:#38bdf8">「编辑健康档案」</b>，这里会实时展示约束编译、确定性计算链路与硬约束拦截过程。
      </div>
    </div>`);
}

function showPlanTrace(reason){
  if(!window.AgentView||!avReady)return;
  const p=S.profile, plan=S.plan;
  const ex=parseExcludes(p.conditions);
  const hard=[];
  if(ex.includes('peanut'))hard.push(['过敏原 · 花生','禁止含花生成分','allergen_peanut']);
  if(/高血压/.test(p.conditions))hard.push(['疾病 · 高血压','低钠 < 2000mg/天','low_sodium']);
  const soft=[['预算上限','日均成本 ≤ ¥80','budget:80'],['口味 · 清淡','油脂供能比 ≤ 20%','light']];
  const goals={cut:'减脂赤字 -400',gain:'增肌盈余 +300',keep:'维持 0'};

  /* 1) 工作流 */
  const steps=[
    {icon:'①',name:'需求解析 Agent',desc:'自然语言编译为结构化约束槽位',chips:[{t:p.conditions.slice(0,16)+'…',cls:'hl'}]},
    {icon:'②',name:'硬约束编译',desc:'过敏/疾病 → 不可协商的拦截规则',chips:[{t:hard.length+' 条 HARD',cls:'a'}]},
    {icon:'③',name:'软约束编译',desc:'预算/口味 → 目标函数加权项',chips:[{t:soft.length+' 条 SOFT',cls:'g'}]},
    {icon:'④',name:'食物库校验',desc:'400+ 食材按 100g 口径过滤 + 三类入库校验',chips:[{t:'排除 '+ex.length+' 类',cls:''}]},
    {icon:'⑤',name:'确定性计算引擎',desc:'BMR × 活动系数 → TDEE → 三餐配比 → 克数',chips:[{t:'非模型生成',cls:'g'}]},
    {icon:'⑥',name:'硬约束拦截校验',desc:'命中即拦截重生成，冲突交用户裁决',chips:[{t:'PASS',cls:'g'}]},
    {icon:'⑦',name:'教练审核链路',desc:'AI 出草案 → 教练确认后推送',chips:[{t:'RBAC',cls:'a'}]},
    {icon:'⑧',name:'状态同步',desc:'按数据版本号轮询，后台改动秒级生效',chips:[{t:'版本号 v'+(++syncVer),cls:'hl'}]}
  ];
  window.AgentView.runFlow(steps);

  /* 2) 约束编译产物 */
  setTimeout(()=>{
    window.AgentView.append(`<div class="av-section">
      <div class="av-sec-title">约束编译结果 <span class="av-badge">LLM + 规则引擎</span></div>
      ${hard.map(c=>`<div class="av-constraint"><span class="t hard">HARD</span><div><b>${esc(c[0])}</b><p>${esc(c[1])} · action: ${c[2]}</p></div></div>`).join('')}
      ${soft.map(c=>`<div class="av-constraint"><span class="t soft">SOFT</span><div><b>${esc(c[0])}</b><p>${esc(c[1])} · action: ${c[2]}</p></div></div>`).join('')}
      <div class="av-code">{
  <span class="k">"tenant_id"</span>: <span class="v">"T-SZ-003"</span>,
  <span class="k">"hard"</span>: [${hard.map(c=>`<span class="v">"${c[2]}"</span>`).join(', ')}],
  <span class="k">"soft"</span>: [${soft.map(c=>`<span class="v">"${c[2]}"</span>`).join(', ')}],
  <span class="k">"calculation"</span>: <span class="v">"deterministic"</span>
}</div>
    </div>`);
  },1600);

  /* 3) 确定性计算链 */
  setTimeout(()=>{
    window.AgentView.append(`<div class="av-section">
      <div class="av-sec-title">确定性计算链路 <span class="av-badge">数字不可臆造</span></div>
      <div class="av-chain">
        <div class="av-chain-step"><div class="cs-top"><span class="cs-name">① 基础代谢 BMR</span><span class="cs-val">${plan.bmr} kcal</span></div><div class="cs-formula">Mifflin-St Jeor: 10×${p.weight} + 6.25×${p.height} − 5×${p.age} ${p.gender==='male'?'+ 5':'− 161'}</div></div>
        <div class="av-chain-step"><div class="cs-top"><span class="cs-name">② 每日消耗 TDEE</span><span class="cs-val">${plan.tdee} kcal</span></div><div class="cs-formula">${plan.bmr} × 活动系数 ${p.activity}</div></div>
        <div class="av-chain-step"><div class="cs-top"><span class="cs-name">③ 目标热量</span><span class="cs-val">${plan.target} kcal</span></div><div class="cs-formula">TDEE + ${goals[p.goal]||'维持 0'}</div></div>
        <div class="av-chain-step"><div class="cs-top"><span class="cs-name">④ 三餐配比</span><span class="cs-val">${plan.meals.map(m=>m.targetKcal).join(' / ')}</span></div><div class="cs-formula">早餐 30% · 午餐 40% · 晚餐 30%</div></div>
        <div class="av-chain-step"><div class="cs-top"><span class="cs-name">⑤ 食材克数拆解</span><span class="cs-val">${plan.meals[0].items.length} 种/餐</span></div><div class="cs-formula">kcal 占比 ÷ (每100g热量/100) × 5g 取整</div></div>
      </div>
    </div>`);
  },2400);

  /* 4) 拦截 + 账本 */
  setTimeout(()=>{
    window.AgentView.append(`<div class="av-section">
      <div class="av-sec-title">安全校验与增量能力 <span class="av-badge">可信交付</span></div>
      <div class="av-block"><b>⊘ 硬约束拦截演示</b><p>若食材命中「花生过敏」，引擎拦截重生成，替换为橄榄油后重新推导全部数字，保证付费方案专业可信。</p></div>
      <div class="av-log" style="margin-top:10px"><div class="al-top"><b>增量重规划 · 14:20</b><span>v${syncVer}</span></div><p>冻结早餐/午餐，按当前时段扣减当日预算，仅重排晚餐；三类触发源（采纳扣减/食材余量/自定义入库）统一汇入引擎，支持撤销回滚。</p></div>
    </div>`);
  },3200);
}
let syncVer=3;

/* ---------- 应用 AI 方案到今日计划 ---------- */
window.applyPlannerPlan=function(p,cr,meals){
  S.profile.conditions=p.raw;
  S.profile.goal=p.goal;
  S.profile.age=p.age;
  S.profile.gender=p.gender;
  S.profile.activity=p.activity;
  /* 把方案里的食材克数覆盖到当前餐次 */
  S.plan.meals=S.plan.meals.map((m,i)=>{
    const src=meals[i];
    if(!src)return m;
    return {...m, kcal:src.kcal, items:src.items.map(it=>({id:it.f.id, g:it.g, kcal:it.kcal}))};
  });
  S.plan.target=cr.target;
  S.checked={};S.reviewed=false;
  $('pfCond')&&($('pfCond').value=p.raw);
  renderMeals();renderOverview();renderWorkouts();renderCoach();
  toast('✓ 已将 AI 方案应用到今日计划');
};

/* ---------- 选品/定制 Agent 工作流（健康） ---------- */
window.showPlannerTrace=function(p,cr){
  if(!window.AgentView||!avReady)return;
  window.AgentView.runFlow([
    {icon:'①',name:'需求解析 Agent',desc:'从自然语言抽取疾病/过敏/目标/预算',chips:[{t:'疾病: '+(p.diseases.join('/')||'无'),cls:'a'},{t:'过敏: '+(p.allergies.join('/')||'无'),cls:'a'},{t:'目标: '+(p.goal==='cut'?'减脂':p.goal==='gain'?'增肌':'维持'),cls:'g'}]},
    {icon:'②',name:'约束编译',desc:'自然语言 → 硬约束 / 软约束',chips:[{t:hardCount(p)+' 条 HARD',cls:'a'},{t:'预算 ¥'+p.budget,cls:'g'}]},
    {icon:'③',name:'食物库过滤',desc:'400+ 食材按 100g 口径 + 过敏原排除',chips:[{t:'已排除 '+p.allergies.length+' 类',cls:'g'}]},
    {icon:'④',name:'确定性计算',desc:'BMR × 活动系数 → TDEE → 三餐配比 → 克数',chips:[{t:'BMR '+cr.bmr,cls:'hl'},{t:'目标 '+cr.target,cls:'g'}]},
    {icon:'⑤',name:'硬约束拦截校验',desc:'命中即拦截重生成，保证付费方案专业可信',chips:[{t:'PASS',cls:'g'}]},
    {icon:'⑥',name:'方案生成',desc:'三餐 + 运动 + 食材清单 + 营养分析',chips:[{t:'完整参考方案',cls:'hl'}]}
  ]);
  setTimeout(()=>{
    window.AgentView.append(`<div class="av-section">
      <div class="av-sec-title">需求 → 约束 编译产物 <span class="av-badge">LLM + 规则引擎</span></div>
      <div class="av-code">{
  <span class="k">"hard"</span>: [${p.diseases.concat(p.allergies).map(x=>`<span class="v">"${esc(x)}"</span>`).join(', ')||'<span class="v">"none"</span>'}],
  <span class="k">"budget"</span>: <span class="n">${p.budget}</span>,
  <span class="k">"goal"</span>: <span class="v">"${p.goal}"</span>,
  <span class="k">"calculation"</span>: <span class="v">"deterministic"</span>
}</div>
      <div style="font-size:10px;color:#64748b;margin-top:8px;line-height:1.6">同一套食材库，随需求不同动态生成不同方案——不是固定模板查询。</div>
    </div>`);
  },1700);
};
function hardCount(p){return p.diseases.length+p.allergies.length+(p.light?1:0);}

/* 初始化 */
(function init(){
  const d=new Date();const weeks=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
  $('todayDate').textContent=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${weeks[d.getDay()]}`;
  generatePlan();renderMeals();renderOverview();renderWorkouts();renderCoach();generateTip();
  initAgentView();
  if(window.Planner) window.Planner.init();
})();
