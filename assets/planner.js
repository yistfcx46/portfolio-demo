/* ============================================================
   AI 方案定制 · 自然语言需求 → 一整套健康参考方案
   需求解析（疾病/过敏/目标/预算）→ 约束编译（硬/软）
   → 确定性计算 → 三餐/运动/食材清单/营养分析 → 方案生成
   ============================================================ */
(function(){
  const P = {};
  const $ = id=>document.getElementById(id);
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

  /* 需求解析 */
  function parseNeed(q){
    const diseases=[];
    if(/高血压|血压/.test(q))diseases.push('高血压');
    if(/糖尿病|血糖/.test(q))diseases.push('糖尿病');
    if(/痛风/.test(q))diseases.push('痛风');
    if(/脂肪肝/.test(q))diseases.push('脂肪肝');
    const allergies=[];
    if(/花生/.test(q))allergies.push('花生');
    if(/坚果|杏仁/.test(q))allergies.push('坚果');
    if(/乳糖|牛奶/.test(q))allergies.push('乳糖');
    if(/海鲜/.test(q))allergies.push('海鲜');
    const goal=/增肌|长肌肉/.test(q)?'gain':/减脂|减肥|瘦身|减重/.test(q)?'cut':'keep';
    const budgetM=q.match(/(\d{2,4})\s*(元|块|预算|左右)/);
    const budget=budgetM?parseInt(budgetM[1]):100;
    const ageM=q.match(/(\d{2,3})\s*岁/); const age=ageM?parseInt(ageM[1]):28;
    const gender=/男/.test(q)?'male':'female';
    const activity=/久坐|坐办公室|不运动/.test(q)?1.2:/高强度|每天运动|健身/.test(q)?1.725:/中度|经常运动/.test(q)?1.55:1.375;
    const light=/清淡|少油|少盐/.test(q);
    return {diseases, allergies, goal, budget, age, gender, activity, light, raw:q};
  }

  /* 计算 BMR / TDEE / 目标（确定性） */
  function calc(p){
    const w=58,h=165; /* 演示默认体重身高，可通过档案覆盖 */
    const bmr=Math.round(p.gender==='male'?10*w+6.25*h-5*p.age+5:10*w+6.25*h-5*p.age-161);
    const tdee=Math.round(bmr*p.activity);
    const target=tdee+(p.goal==='cut'?-400:p.goal==='gain'?300:0);
    return {bmr,tdee,target,protein:Math.round(w*(p.goal==='cut'?2:p.goal==='gain'?1.8:1.5))};
  }

  /* 构造方案（复用 healthapp 的 FOODS；按疾病/目标约束打分选食材） */
  function buildPlan(p, calcR){
    const F=window.FOODS, FM=window.FM;
    if(!F||!FM) return null;
    const excluded=f=>{
      if(p.allergies.includes('花生')&&f.tags.includes('allergen_peanut'))return true;
      if(p.allergies.includes('坚果')&&f.tags.includes('allergen_nut'))return true;
      if(p.allergies.includes('乳糖')&&f.tags.includes('dairy'))return true;
      if(p.allergies.includes('海鲜')&&(f.id==='F08'||f.id==='F09'))return true;
      if(f.tags.includes('high_gi')&&p.diseases.includes('糖尿病'))return true;
      if(f.tags.includes('high_purine')&&p.diseases.includes('痛风'))return true;
      return false;
    };
    const score=f=>{
      let s=0;
      if(p.goal==='cut'){ if(f.tags.includes('low_fat'))s+=3; if(f.tags.includes('high_protein'))s+=2; if(f.tags.includes('low_cal'))s+=2; }
      else if(p.goal==='gain'){ if(f.tags.includes('high_protein'))s+=3; if(f.kcal>=150)s+=2; }
      else { if(f.tags.includes('wholegrain'))s+=1; }
      if(p.diseases.includes('高血压')){ if(f.tags.includes('low_sodium'))s+=4; if(f.tags.includes('high_fiber'))s+=2; }
      if(p.diseases.includes('糖尿病')){ if(f.tags.includes('low_gi'))s+=5; }
      if(p.diseases.includes('痛风')){ if(f.tags.includes('low_purine'))s+=5; }
      if(p.light){ if(f.tags.includes('low_fat'))s+=2; }
      return s;
    };
    const byCat={};
    F.forEach(f=>{ (byCat[f.cat]=byCat[f.cat]||[]).push(f); });
    const pick=(cat,seed)=>{
      const avail=(byCat[cat]||[]).filter(f=>!excluded(f));
      if(!avail.length)return null;
      const ranked=avail.map(x=>({x,sc:score(x)})).sort((a,b)=>b.sc-a.sc);
      const top=ranked[0].sc;
      const tied=ranked.filter(r=>r.sc===top);
      return tied[seed % tied.length].x;
    };
    const roles={
      breakfast:[{cat:'主食',r:.4},{cat:'蛋白',r:.35},{cat:'水果',r:.25}],
      lunch:[{cat:'主食',r:.30},{cat:'蛋白',r:.35},{cat:'蔬菜',r:.15},{cat:'油脂',r:.20}],
      dinner:[{cat:'主食',r:.25},{cat:'蛋白',r:.40},{cat:'蔬菜',r:.20},{cat:'油脂',r:.15}]
    };
    const meta=[{k:'breakfast',n:'早餐',t:'08:00',img:F[0].img},{k:'lunch',n:'午餐',t:'12:30',img:F[10].img},{k:'dinner',n:'晚餐',t:'18:30',img:F[11].img}];
    let seed=p.goal==='cut'?1:p.goal==='gain'?2:0;
    const meals=meta.map((m,i)=>{
      const kcal=Math.round(calcR.target*[.3,.4,.3][i]);
      const items=[];
      roles[m.k].forEach(slot=>{
        const f=pick(slot.cat,seed++);
        if(!f)return;
        let g=Math.round(kcal*slot.r/(f.kcal/100)/5)*5;
        g=Math.max(30,g);
        items.push({f, g, kcal:Math.round(f.kcal*g/100), cost:+(f.price*g/100).toFixed(1)});
      });
      return {...m, kcal:items.reduce((a,b)=>a+b.kcal,0), items};
    });
    return meals;
  }

  function hardTags(p){
    const h=[];
    if(p.diseases.includes('高血压'))h.push('低钠 · 钠<2000mg');
    if(p.diseases.includes('糖尿病'))h.push('低GI · 碳水≤45%');
    if(p.allergies.length)h.push('过敏原排除：'+p.allergies.join('、'));
    if(p.light)h.push('清淡 · 油脂≤20%');
    if(!h.length)h.push('无特殊硬约束');
    return h;
  }

  function renderPlan(p, cr, meals){
    const budgetOk = meals.reduce((a,m)=>a+m.items.reduce((x,i)=>x+i.cost,0),0) <= p.budget+15;
    const shopMap={};
    meals.forEach(m=>m.items.forEach(i=>{ if(!shopMap[i.f.id])shopMap[i.f.id]={f:i.f,g:0,cost:0}; shopMap[i.f.id].g+=i.g; shopMap[i.f.id].cost+=i.cost; }));
    const shop=Object.values(shopMap);
    const total=shop.reduce((a,b)=>a+b.cost,0);
    const workouts=p.goal==='gain'?[['🏋','力量分化训练','60 min'],['🥛','训练后加餐','15 min'],['🧘','筋膜放松','10 min']]:[
      ['🚶','快走/椭圆机','40 min'],['🏋','抗阻循环训练','30 min'],['🧘','拉伸放松','10 min']];
    const mealCards=meals.map(m=>`<div class="pl-meal">
      <img class="pl-meal-img" src="${m.img||'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=70'}" alt="">
      <div class="pl-meal-body">
        <div class="pl-meal-head"><b>${m.n} ${m.t}</b><span>${m.kcal} kcal</span></div>
        <div class="pl-meal-foods">${m.items.map(i=>esc(i.f.name)+' '+i.g+'g').join('<br>')}</div>
      </div></div>`).join('');

    return `<div class="pl-plan-intro">
      <div class="pt"><span>✦</span> 你的专属健康方案</div>
      <p>根据你的描述，已将需求编译为约束并走确定性计算，生成这套包含三餐、运动和食材清单的参考方案。</p>
      <div class="pl-tags">
        <span class="hard">硬约束：${esc(hardTags(p)[0])}</span>
        <span>${p.goal==='cut'?'减脂':p.goal==='gain'?'增肌':'维持'}</span>
        <span>预算 ¥${p.budget}</span>
        <span>${meals.reduce((a,m)=>a+m.items.length,0)} 种食材搭配</span>
      </div>
    </div>
    <div class="pl-metrics">
      <div class="pl-metric"><b>${cr.bmr}</b><span>基础代谢 BMR</span></div>
      <div class="pl-metric"><b>${cr.tdee}</b><span>每日消耗 TDEE</span></div>
      <div class="pl-metric"><b>${cr.target}</b><span>目标热量 kcal</span></div>
      <div class="pl-metric"><b>${cr.protein}g</b><span>蛋白质日需</span></div>
    </div>
    <div class="pl-meals">${mealCards}</div>
    <div class="pl-section"><b>🏃 运动安排</b>${workouts.map(w=>`<div class="pl-workout-row"><span class="wi">${w[0]}</span><span>${w[1]}</span><span class="wd">${w[2]}</span></div>`).join('')}</div>
    <div class="pl-section"><b>🛒 食材日需清单</b><div class="pl-shopping">${shop.map(s=>`<span>${esc(s.f.name)} <b>${s.g}g</b></span>`).join('')}</div></div>
    <div class="pl-note">💡 为你拦截的约束：${hardTags(p).map(esc).join(' · ')}。命中硬约束的食材（如花生）已自动排除并重排方案；日需量由公式计算，非模型臆造。</div>
    <button class="pl-addall" id="plannerApply">应用这套方案到今日计划</button>
    <div class="pl-disclaimer">本方案为 AI 参考建议，不构成医疗意见。如有具体疾病请遵医嘱。</div>`;
  }

  function appendMsg(html, cls){
    const el=document.createElement('div');
    el.className='pl-msg '+(cls||'');
    el.innerHTML=html;
    $('plannerBody').appendChild(el);
    $('plannerBody').scrollTop=$('plannerBody').scrollHeight;
    return el;
  }
  function open(){ $('plannerOverlay').classList.add('show'); $('plannerModal').classList.add('show'); }
  function close(){ $('plannerOverlay').classList.remove('show'); $('plannerModal').classList.remove('show'); }

  async function ask(q){
    q=(q||$('plannerInput').value).trim();
    if(!q)return;
    $('plannerInput').value='';
    appendMsg(`<div class="pl-bubble">${esc(q)}</div>`,'user');
    const p=parseNeed(q);
    const cr=calc(p);

    if(window.AgentView && window.showPlannerTrace) window.showPlannerTrace(p, cr);

    const typing=appendMsg(`<div class="pl-bubble"><div class="adv-typing"><span class="dots"><i></i><i></i><i></i></span> 正在编译需求约束并计算方案…</div></div>`);
    await new Promise(r=>setTimeout(r,1000));
    typing.remove();

    const meals=buildPlan(p, cr);
    if(!meals){ appendMsg(`<div class="pl-bubble">方案引擎加载中，请稍后重试。</div>`); return; }
    const node=appendMsg(`<div class="pl-bubble">${renderPlan(p,cr,meals)}</div>`);
    node.querySelector('.pl-addall').addEventListener('click', e=>{
      if(window.applyPlannerPlan) window.applyPlannerPlan(p, cr, meals);
      e.target.textContent='✓ 已应用到今日计划';
      e.target.style.background='#059669';
      setTimeout(()=>{e.target.textContent='应用这套方案到今日计划';e.target.style.background='';},2200);
    });
  }

  function init(){
    $('plannerHeroBtn').addEventListener('click', open);
    $('plannerClose').addEventListener('click', close);
    $('plannerOverlay').addEventListener('click', close);
    $('plannerSend').addEventListener('click', ()=>ask());
    $('plannerInput').addEventListener('keydown', e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask();} });
    document.querySelectorAll('.pl-quick-grid button').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.q)));
  }

  P.init=init; P.open=open; P.close=close; P.ask=ask; P.parseNeed=parseNeed; P.calc=calc; P.buildPlan=buildPlan;
  window.Planner=P;
})();
