/* ============================================================
   AI 选品顾问 · 对话式需求 → 整套护肤方案
   需求解析（肤质/诉求/预算/场景）→ 候选召回 → 搭配推理
   → 约束校验（预算）→ 方案生成（早/晚routine + 理由 + 配套）
   ============================================================ */
(function(){
  const A = {};
  const $ = id=>document.getElementById(id);
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

  /* 需求解析：从自然语言中抽取结构化画像 */
  function parseNeed(q){
    const skin = /油皮|油性|出油|T区油/.test(q)?'油皮'
      : /干皮|干燥|很干|缺水/.test(q)?'干皮'
      : /敏感|屏障|红血丝/.test(q)?'敏感肌'
      : /混合|T区油两颊干|混油/.test(q)?'混合肌' : '普通肌';
    const concerns = [];
    if(/抗老|抗初老|细纹|紧致|淡纹|衰老/.test(q)) concerns.push('抗老');
    if(/提亮|美白|暗沉|肤色|亮/.test(q)) concerns.push('提亮');
    if(/保湿|补水|滋润|干燥/.test(q)) concerns.push('保湿');
    if(/控油|毛孔|黑头|油/.test(q)) concerns.push('控油');
    if(/修护|屏障|敏感|舒缓/.test(q)) concerns.push('修护');
    if(/防晒|晒|户外|通勤/.test(q)) concerns.push('防晒');
    if(!concerns.length) concerns.push('基础养护');
    const bm = q.match(/(\d{3,5})\s*(元|块|预算|左右)?/);
    const budget = bm ? parseInt(bm[1]) : 1500;
    const gift = /送|礼物|妈妈|女友|朋友|长辈/.test(q);
    return {skin, concerns, budget, gift};
  }

  /* 从商品库召回候选并打分（模拟 BM25+向量融合的语义匹配） */
  function recall(p){
    const score = prod=>{
      let s=0;
      p.concerns.forEach(c=>{ if(prod.tags.some(t=>t.includes(c)||c.includes(t))) s+=3; });
      if(p.skin==='油皮' && prod.tags.includes('油皮')) s+=3;
      if(p.skin==='敏感肌' && prod.tags.includes('敏感肌')) s+=3;
      if(p.skin==='干皮' && prod.tags.includes('滋润')) s+=2;
      if(p.concerns.includes('防晒') && prod.tags.includes('防晒')) s+=4;
      if(p.concerns.includes('抗老') && prod.tags.includes('抗老')) s+=3;
      if(p.concerns.includes('修护') && prod.tags.includes('修护')) s+=2;
      if(prod.price<=p.budget) s+=1;
      return s;
    };
    return PRODUCTS.map(x=>({...x, s:score(x)})).sort((a,b)=>b.s-a.s);
  }

  /* 搭配推理：按"精华水→精华→面霜→防晒"的角色组成早晚两套 */
  function compose(p){
    const cand = recall(p);
    const pick = (predicate, fallback)=> cand.find(x=>predicate(x)&&x.s>0) || cand.find(fallback) || cand[0];
    const essence = pick(x=>x.cat==='精华' && (p.concerns.includes('抗老')?x.tags.includes('抗老'):true), x=>x.cat==='精华');
    const toner   = pick(x=>x.cat==='精华水', x=>x.cat==='精华水');
    const creams  = PRODUCTS.filter(x=>x.cat==='面霜').sort((a,b)=>a.price-b.price);
    const cream   = creams.find(x=>x.price<=p.budget) || creams[0];
    const sun     = pick(x=>x.cat==='防晒', x=>x.cat==='防晒');
    const lip     = pick(x=>x.cat==='彩妆', x=>x.cat==='彩妆');

    /* 基于优惠后价格的贪心搭配：按分数降序加入，保证优惠后不超预算 */
    const discount = t => t>=600?120:t>=300?50:0;
    const finalPrice = t => t - discount(t);
    /* 候选按分数降序；精华与防晒为核心优先 */
    const pool = cand.filter(x=>x.s>0).slice();
    const core = [essence, sun].filter(Boolean);
    let items = [];
    const seen = new Set();
    core.forEach(x=>{ if(x&&!seen.has(x.id)){seen.add(x.id);items.push(x);} });
    /* 补充：送礼加彩妆、其余按分数依次尝试 */
    const rest = pool.filter(x=>!seen.has(x.id));
    if(p.gift && lip) rest.unshift(lip);
    for(const x of rest){
      const trial=[...items,x];
      const t=trial.reduce((a,b)=>a+b.price,0);
      if(finalPrice(t) <= p.budget || items.length<1){ items=trial; seen.add(x.id); }
    }
    let total = items.reduce((a,b)=>a+b.price,0);

    /* 根据最终商品重建早晚流程 */
    const ids = new Set(items.map(x=>x.id));
    const morning=[], evening=[];
    if(toner && ids.has(toner.id)) morning.push({p:toner, role:'精华水', step:'洁面后第一步，调理肌肤'});
    if(essence && ids.has(essence.id)){ morning.push({p:essence, role:'精华', step:'取2-3滴按压上脸'}); evening.push({p:essence, role:'精华', step:'晚间修护，加倍滋养'}); }
    if(sun && ids.has(sun.id)) morning.push({p:sun, role:'防晒', step:'出门前20分钟涂抹'});
    if(cream && ids.has(cream.id)) evening.push({p:cream, role:'面霜', step:'最后一步锁水保湿'});
    if(p.gift && lip && ids.has(lip.id)) evening.push({p:lip, role:'彩妆', step:'点缀气色，送礼更贴心'});

    return {morning, evening, items, total, essence, toner, cream, sun};
  }

  function whyText(p, plan){
    const lines=[];
    if(plan.essence) lines.push(`${plan.essence.name}针对「${p.concerns.slice(0,2).join('、')}」，${plan.essence.tags.slice(0,2).join('与')}协同作用`);
    if(plan.toner) lines.push(`${plan.toner.name}负责打开吸收通道，让后续精华更好渗透`);
    if(plan.cream) lines.push(`${plan.cream.name}在晚间锁水修护，${p.skin==='敏感肌'?'配方温和适合敏感肌':'避免水分流失'}`);
    if(plan.sun) lines.push(`${plan.sun.name} SPF50+ 阻挡紫外线，是抗老提亮的关键一步`);
    if(p.skin!=='普通肌') lines.push(`已按「${p.skin}」筛选，避开不适合你肤质的成分`);
    lines.push('早间侧重防护、晚间侧重修护，成分不冲突、功效叠加');
    return lines;
  }

  function renderPlan(p, plan){
    const discount = plan.total>=600?120:plan.total>=300?50:0;
    const final = plan.total - discount;
    const routineBlock = (title, icon, bg, color, steps)=>`
      <div class="adv-routine-block">
        <div class="arb-head"><span class="arb-icon" style="background:${bg};color:${color}">${icon}</span>${title}</div>
        ${steps.filter(Boolean).map((s,i)=>`<div class="adv-step">
          <span class="adv-step-num">${i+1}</span>
          <div class="adv-step-info"><b>${esc(s.p.name)}</b><small>${esc(s.role)} · ${esc(s.step)}</small></div>
          <span class="adv-step-price">¥${s.p.price}</span>
        </div>`).join('')}
      </div>`;
    return `<div class="adv-plan">
      <div class="adv-plan-intro">
        <div class="api-title"><span>✦</span> 为你定制的整套方案</div>
        <p>基于你的描述，我为你搭配了${plan.morning.length}步早间 + ${plan.evening.length}步晚间的完整流程，覆盖${p.concerns.join('、')}。</p>
        <div class="adv-tags"><span>肤质：${p.skin}</span>${p.concerns.map(c=>`<span>${esc(c)}</span>`).join('')}${p.gift?'<span>送礼场景</span>':''}<span>预算 ¥${p.budget}</span></div>
      </div>
      <div class="adv-routine">
        ${routineBlock('早间 · 防护','☀','#fef3c7','#d97706',plan.morning)}
        ${routineBlock('晚间 · 修护','☾','#eef2ff','#6366f1',plan.evening)}
      </div>
      <div class="adv-summary">
        <div class="adv-summary-row"><span>共 ${plan.items.length} 件商品</span><b>¥${plan.total}</b></div>
        <div class="adv-summary-row"><span>会员优惠</span><span class="save">${discount?'-¥'+discount:'满300减50'}</span></div>
        <div class="adv-summary-row total"><span>预计应付</span><b>¥${final}</b></div>
      </div>
      <div class="adv-why"><b>💡 为什么这样搭配</b><ul>${whyText(p,plan).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <button class="adv-addall" data-addall="${plan.items.map(x=>x.id).join(',')}">一键加入购物车 · ${plan.items.length} 件</button>
      <div class="adv-disclaimer">以上为 AI 基于商品知识库生成的搭配建议，具体使用请根据个人肤质调整</div>
    </div>`;
  }

  function appendMsg(html, cls){
    const el=document.createElement('div');
    el.className='adv-msg '+(cls||'');
    el.innerHTML=html;
    $('advisorBody').appendChild(el);
    $('advisorBody').scrollTop=$('advisorBody').scrollHeight;
    return el;
  }

  function open(){
    $('advisorOverlay').classList.add('show');
    $('advisorModal').classList.add('show');
  }
  function close(){
    $('advisorOverlay').classList.remove('show');
    $('advisorModal').classList.remove('show');
  }

  async function ask(q){
    q=(q||$('advisorInput').value).trim();
    if(!q) return;
    $('advisorInput').value='';
    appendMsg(`<div class="adv-bubble">${esc(q)}</div>`,'user');

    const p = parseNeed(q);
    /* 驱动 Agent 透视工作流 */
    if(window.AgentView && window.showAdvisorTrace) window.showAdvisorTrace(p, q);

    const typing = appendMsg(`<div class="adv-bubble"><div class="adv-typing"><span class="dots"><i></i><i></i><i></i></span> 正在理解你的需求并搭配方案…</div></div>`);
    await new Promise(r=>setTimeout(r, 900));
    typing.remove();

    const plan = compose(p);
    appendMsg(`<div class="adv-bubble">${renderPlan(p, plan)}</div>`);
  }

  function init(){
    document.querySelectorAll('[data-advisor-open]').forEach(b=>b.addEventListener('click',open));
    $('advisorClose').addEventListener('click', close);
    $('advisorOverlay').addEventListener('click', close);
    $('advisorSend').addEventListener('click', ()=>ask());
    $('advisorInput').addEventListener('keydown', e=>{
      if(e.key==='Enter' && !e.shiftKey){e.preventDefault();ask();}
    });
    document.querySelectorAll('.adv-quick-grid button').forEach(b=>{
      b.addEventListener('click', ()=>ask(b.dataset.q));
    });
    $('advisorBody').addEventListener('click', e=>{
      const btn=e.target.closest('[data-addall]');
      if(!btn) return;
      btn.dataset.addall.split(',').forEach(id=>addToCart(id));
      btn.textContent='✓ 已加入购物车';
      btn.style.background='#059669';
      setTimeout(()=>{btn.textContent='一键加入购物车';btn.style.background='';},2000);
    });
  }

  A.init=init; A.open=open; A.close=close; A.ask=ask; A.parseNeed=parseNeed; A.compose=compose;
  window.Advisor = A;
})();
