/* ============================================================
   Agent 技术透视面板 · 两个项目共用
   以「幕后工作台」形式展示 Agent 编排与数据处理，默认关闭，
   点击右下角入口滑出，不干扰商业化产品界面。
   ============================================================ */
(function(){
  const $ = id=>document.getElementById(id);
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

  const AV = {
    type:null, steps:[], timer:null,

    /* 初始化：注入 DOM（两个页面结构中已预留容器则复用） */
    init(type, title, sub){
      this.type = type;
      if($('avPanel')) return;
      const toggle = document.createElement('button');
      toggle.className='av-toggle'; toggle.id='avToggle';
      toggle.innerHTML='<span class="av-iq">◇</span> Agent 透视 <span class="av-dot"></span>';
      document.body.appendChild(toggle);

      const overlay = document.createElement('div');
      overlay.className='av-overlay'; overlay.id='avOverlay';
      document.body.appendChild(overlay);

      const panel = document.createElement('aside');
      panel.className='av-panel'; panel.id='avPanel';
      panel.innerHTML=`
        <div class="av-head">
          <div class="av-title">
            <div class="av-logo">◇</div>
            <div><h3>${esc(title)}</h3><div class="av-sub">${esc(sub)}</div></div>
          </div>
          <button class="av-close" id="avClose">×</button>
        </div>
        <div class="av-body" id="avBody"></div>
        <div class="av-foot"><b>演示说明</b>　此处展示的是产品背后的 Agent 编排与数据处理过程，点击主界面即可像真实用户一样体验。</div>`;
      document.body.appendChild(panel);

      toggle.addEventListener('click',()=>this.open());
      overlay.addEventListener('click',()=>this.close());
      $('avClose').addEventListener('click',()=>this.close());
    },

    open(){ $('avPanel')?.classList.add('open'); $('avOverlay')?.classList.add('show'); },
    close(){ $('avPanel')?.classList.remove('open'); $('avOverlay')?.classList.remove('show'); },

    /* 渲染面板内容 */
    render(html){ const b=$('avBody'); if(b) b.innerHTML=html; },

    /* 工作流节点：依次点亮动画 */
    runFlow(steps){
      this.steps = steps;
      clearInterval(this.timer);
      this.render(`<div class="av-section">
        <div class="av-sec-title">Agent 工作流 <span class="av-badge">实时执行</span></div>
        <div class="av-flow">${steps.map((s,i)=>`
          <div class="av-node" data-i="${i}">
            <div class="av-node-icon">${s.icon||'◆'}</div>
            <div class="av-node-body">
              <div class="av-node-name">${esc(s.name)}</div>
              <div class="av-node-desc">${esc(s.desc)}</div>
              <div class="av-node-meta">${(s.chips||[]).map(c=>`<span class="av-chip ${c.cls||''}">${esc(c.t)}</span>`).join('')}</div>
            </div>
          </div>`).join('')}</div></div>`);
      let i=0;
      const nodes = $('avBody').querySelectorAll('.av-node');
      this.timer = setInterval(()=>{
        nodes.forEach((n,idx)=>{
          n.classList.remove('active');
          if(idx<i) n.classList.add('done');
          if(idx===i) n.classList.add('active');
        });
        if(i>=steps.length){ clearInterval(this.timer); nodes.forEach(n=>{n.classList.remove('active');n.classList.add('done');}); }
        i++;
      }, 520);
    },

    /* 追加区块到面板底部 */
    append(html){ const b=$('avBody'); if(b) b.insertAdjacentHTML('beforeend', html); },

    /* 重置 */
    reset(){ clearInterval(this.timer); this.render(''); }
  };

  window.AgentView = AV;
})();
