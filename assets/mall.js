/* ============================================================
   妆颜商城 · 前端逻辑
   商品浏览 / 购物车 / 结算 / 智能客服（LLM + 本地兜底）
   ============================================================ */

const IMG = {
  essence:'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=85',
  lotion:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=85',
  cream:'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=85',
  lipstick:'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=85',
  sun:'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=85',
  eye:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=85'
};
const PRODUCTS = [
  {id:'P01',brand:'雅诗兰黛',name:'小棕瓶精华',cat:'精华',price:680,oldPrice:880,img:IMG.essence,badge:'热销 TOP1',
   desc:'二裂酵母发酵产物溶胞物，修护维稳、淡化细纹，熬夜肌的救星。',specs:['50ml','100ml'],tags:['修护','抗老','任何肤质'],stock:42},
  {id:'P02',brand:'SK-II',name:'神仙水精华露',cat:'精华水',price:1540,oldPrice:1790,img:IMG.lotion,badge:'会员最爱',
   desc:'核心成分 PITERA™，调理角质、控油平衡，油皮混合皮的挚爱。',specs:['160ml','230ml'],tags:['控油','提亮','油皮'],stock:26},
  {id:'P03',brand:'兰蔻',name:'小黑瓶精华',cat:'精华',price:760,oldPrice:980,img:IMG.cream,badge:'新品',
   desc:'肌底修护，促进后续吸收，细腻毛孔，让肌肤更强韧。',specs:['50ml','100ml'],tags:['肌底液','修护','任何肤质'],stock:35},
  {id:'P04',brand:'迪奥',name:'999 烈焰蓝金唇膏',cat:'彩妆',price:390,oldPrice:450,img:IMG.lipstick,badge:'经典',
   desc:'经典正红色，高显色且滋润，一支搞定所有场合。',specs:['3.5g 正装'],tags:['口红','正红','滋润'],stock:58},
  {id:'P05',brand:'安耐晒',name:'金瓶防晒霜',cat:'防晒',price:218,oldPrice:298,img:IMG.sun,badge:'夏日必备',
   desc:'SPF50+ PA++++ 高倍防晒，防水防汗，户外通勤都安心。',specs:['60ml','90ml'],tags:['防晒','SPF50+','不油腻'],stock:120},
  {id:'P06',brand:'海蓝之谜',name:'经典面霜',cat:'面霜',price:2180,oldPrice:2580,img:IMG.eye,badge:'贵妇级',
   desc:'海藻提取物深度滋润，修护肌肤屏障，敏感肌的守护天使。',specs:['30ml','60ml'],tags:['修护','滋润','敏感肌'],stock:21}
];
const POLICIES = [
  {id:'POL-001',title:'7天无理由退货',text:'自签收之日起7日内，商品保持完好、不影响二次销售的，可申请无理由退货。化妆品拆封后如已影响二次销售，不适用无理由退货。'},
  {id:'POL-002',title:'拆封与试用',text:'化妆品一经拆封试用，因卫生原因原则上不支持无理由退货；如存在质量问题（过敏、破损、漏液等），经核实后可退货或换货。'},
  {id:'POL-003',title:'退货运费',text:'无理由退货由买家承担寄回运费；因商品质量问题或发错货产生的退货，运费由商家承担。'},
  {id:'POL-004',title:'换货规则',text:'收到商品15日内可申请换货，需保持商品及包装完好。同款换货免费，不同款按差价多退少补。'},
  {id:'POL-005',title:'退款到账',text:'仓库签收并验收合格后1-3个工作日内发起退款；微信支付1-3个工作日、银行卡3-7个工作日到账。'},
  {id:'POL-006',title:'发票开具',text:'支持电子普通发票与增值税专用发票。电子发票24小时内发送至预留邮箱。'},
  {id:'POL-007',title:'发货时效',text:'现货商品工作日14:00前下单当日发出，14:00后次日发出；预售商品按页面标注时间发出。'},
  {id:'POL-008',title:'优惠活动',text:'满300减50、满600减120，可与会员券叠加使用。退款按实付金额原路退回。'}
];
const ORDERS = [
  {id:'SO20261208001',date:'12-05',items:['小棕瓶精华 50ml ×1'],total:680,status:'已发货',express:'顺丰 SF1385927463',eta:'预计 12-09 送达'}
];

const $ = id=>document.getElementById(id);
function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function now(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function toast(msg){
  let t=$('_toast');if(!t){t=document.createElement('div');t.id='_toast';t.style.cssText='position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#1f2937;color:#fff;padding:10px 18px;border-radius:8px;font-size:12.5px;z-index:9999;opacity:0;transition:.3s;pointer-events:none';document.body.appendChild(t);}
  t.textContent=msg;t.style.opacity='1';clearTimeout(t._t);t._t=setTimeout(()=>t.style.opacity='0',2200);
}

/* ---------- 商品展示 ---------- */
let curCat='all', curSearch='';
function renderProducts(){
  const list=PRODUCTS.filter(p=>(curCat==='all'||p.cat===curCat)&&(!curSearch||(p.name+p.brand+p.tags.join('')).toLowerCase().includes(curSearch.toLowerCase())));
  $('productGrid').innerHTML=list.length?list.map(p=>`
    <div class="product-card" data-id="${p.id}">
      <span class="pc-badge">${esc(p.badge)}</span>
      <img class="pc-image" src="${p.img}" alt="${esc(p.name)}">
      <div class="pc-body">
        <div class="pc-brand">${esc(p.brand)}</div>
        <div class="pc-name">${esc(p.name)}</div>
        <div class="pc-desc">${esc(p.desc)}</div>
        <div class="pc-bottom">
          <div class="pc-price">¥${p.price}<small>¥${p.oldPrice}</small></div>
          <button class="pc-add" data-add="${p.id}">+</button>
        </div>
      </div>
    </div>`).join(''):'<div style="grid-column:1/-1;text-align:center;padding:60px;color:#cbd5e1">没有找到相关商品，换个关键词试试～</div>';
}
document.querySelectorAll('.cat-item').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.cat-item').forEach(x=>x.classList.remove('active'));b.classList.add('active');curCat=b.dataset.cat;renderProducts();
}));
$('searchInput').addEventListener('input',e=>{curSearch=e.target.value;renderProducts();});
$('heroBtn').addEventListener('click',()=>$('products').scrollIntoView({behavior:'smooth'}));
document.querySelectorAll('.sort-tabs button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.sort-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');
}));

/* ---------- 商品详情 ---------- */
let detailSpec='';
$('productGrid').addEventListener('click',e=>{
  const addBtn=e.target.closest('[data-add]');
  if(addBtn){addToCart(addBtn.dataset.add);return;}
  const card=e.target.closest('.product-card');
  if(card)openDetail(card.dataset.id);
});
function openDetail(id){
  const p=PRODUCTS.find(x=>x.id===id);if(!p)return;
  detailSpec=p.specs[0];
  $('detailModal').innerHTML=`
    <div class="modal-head"><h2>商品详情</h2><button onclick="document.getElementById('detailOverlay').classList.remove('show')">×</button></div>
    <img class="detail-img" src="${p.img}" alt="">
    <div class="detail-brand">${esc(p.brand)}</div>
    <div class="detail-name">${esc(p.name)}</div>
    <div class="detail-price">¥${p.price} <small style="font-size:13px;color:#9ca3af;text-decoration:line-through">¥${p.oldPrice}</small></div>
    <div class="detail-desc">${esc(p.desc)}</div>
    <div class="detail-tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
    <div class="detail-spec">选择规格</div>
    <div class="spec-options">${p.specs.map(s=>`<button class="${s===detailSpec?'active':''}" data-spec="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div class="detail-actions">
      <button class="btn-addcart" id="detailAdd">加入购物车</button>
      <button class="btn-buynow" id="detailBuy">立即购买</button>
    </div>`;
  $('detailOverlay').classList.add('show');
  $('detailModal').querySelectorAll('[data-spec]').forEach(b=>b.addEventListener('click',()=>{
    detailSpec=b.dataset.spec;$('detailModal').querySelectorAll('[data-spec]').forEach(x=>x.classList.remove('active'));b.classList.add('active');
  }));
  $('detailAdd').addEventListener('click',()=>{addToCart(id,detailSpec);$('detailOverlay').classList.remove('show');});
  $('detailBuy').addEventListener('click',()=>{addToCart(id,detailSpec);$('detailOverlay').classList.remove('show');openCart();setTimeout(()=>$('checkoutBtn').click(),300);});
}
$('detailOverlay').addEventListener('click',e=>{if(e.target===$('detailOverlay'))$('detailOverlay').classList.remove('show');});

/* ---------- 购物车 ---------- */
let cart=[];
function addToCart(id,spec){
  const p=PRODUCTS.find(x=>x.id===id);if(!p)return;
  const key=id+'|'+(spec||p.specs[0]);
  const found=cart.find(x=>x.key===key);
  if(found)found.qty++;else cart.push({key,id,spec:spec||p.specs[0],qty:1});
  renderCart();toast('已加入购物车');
}
function renderCart(){
  $('cartBadge').textContent=cart.reduce((a,b)=>a+b.qty,0);
  if(!cart.length){$('cartItems').innerHTML='<div class="cart-empty"><div class="ce-icon">🛍</div><p>购物车还是空的，去挑选好物吧～</p></div>';$('cartTotal').textContent='¥0';$('cartSaving').textContent='';$('checkoutBtn').disabled=true;return;}
  $('checkoutBtn').disabled=false;
  $('cartItems').innerHTML=cart.map(c=>{
    const p=PRODUCTS.find(x=>x.id===c.id);
    return `<div class="cart-item"><img src="${p.img}" alt=""><div class="ci-info"><div class="ci-name">${esc(p.name)}</div><div class="ci-spec">${esc(p.brand)} · ${esc(c.spec)}</div><div class="ci-price">¥${p.price}</div><div class="qty-ctrl"><button data-q="-1" data-k="${c.key}">−</button><span>${c.qty}</span><button data-q="1" data-k="${c.key}">+</button></div></div><span class="ci-remove" data-rm="${c.key}">移除</span></div>`;
  }).join('');
  const subtotal=cart.reduce((a,c)=>a+PRODUCTS.find(p=>p.id===c.id).price*c.qty,0);
  const discount=subtotal>=600?120:subtotal>=300?50:0;
  $('cartTotal').textContent='¥'+(subtotal-discount);
  $('cartSaving').textContent=discount?'已省¥'+discount:'';
}
$('cartItems').addEventListener('click',e=>{
  const q=e.target.closest('[data-q]');const rm=e.target.closest('[data-rm]');
  if(q){const c=cart.find(x=>x.key===q.dataset.k);c.qty+=+q.dataset.q;if(c.qty<1)cart=cart.filter(x=>x!==c);renderCart();}
  if(rm){cart=cart.filter(x=>x.key!==rm.dataset.rm);renderCart();}
});
function openCart(){$('cartDrawer').classList.add('open');$('drawerOverlay').classList.add('show');}
function closeCart(){$('cartDrawer').classList.remove('open');$('drawerOverlay').classList.remove('show');}
$('cartTrigger').addEventListener('click',openCart);
$('cartClose').addEventListener('click',closeCart);
$('drawerOverlay').addEventListener('click',closeCart);

/* ---------- 结算 ---------- */
$('checkoutBtn').addEventListener('click',()=>{
  if(!cart.length)return;
  const subtotal=cart.reduce((a,c)=>a+PRODUCTS.find(p=>p.id===c.id).price*c.qty,0);
  const discount=subtotal>=600?120:subtotal>=300?50:0;
  const total=subtotal-discount;
  $('checkoutModal').innerHTML=`
    <div class="modal-head"><h2>确认订单</h2><button id="coClose">×</button></div>
    <div class="order-summary">
      ${cart.map(c=>{const p=PRODUCTS.find(x=>x.id===c.id);return `<div class="os-row"><span>${esc(p.name)} ${esc(c.spec)} × ${c.qty}</span><b>¥${p.price*c.qty}</b></div>`;}).join('')}
      ${discount?`<div class="os-row" style="color:#10b981"><span>会员优惠</span><b>-¥${discount}</b></div>`:''}
      <div class="os-row"><span>运费</span><b>免运费</b></div>
      <div class="os-row total"><span>应付总额</span><b>¥${total}</b></div>
    </div>
    <div class="promo-hint">💡 下单后可享 7 天无忧退，拆封试用不影响二次销售的也可申请退货哦～</div>
    <div class="modal-actions"><button class="btn-cancel" id="coCancel">再看看</button><button class="btn-confirm" id="coConfirm">确认下单</button></div>`;
  $('modalOverlay').classList.add('show');
  $('coClose').addEventListener('click',()=>$('modalOverlay').classList.remove('show'));
  $('coCancel').addEventListener('click',()=>$('modalOverlay').classList.remove('show'));
  $('coConfirm').addEventListener('click',()=>{
    const orderNo='SO20261208'+String(Math.floor(Math.random()*900)+100);
    $('checkoutModal').innerHTML=`
      <div class="success-view"><div class="success-icon">✓</div><h3>下单成功！</h3>
      <p>订单号 <b class="mono">${orderNo}</b><br>我们会尽快为你发货，预计 1-2 天送达<br>有任何问题随时联系在线客服哦～</p>
      <button class="btn-confirm" style="width:100%" id="successClose">好的</button></div>`;
    $('successClose').addEventListener('click',()=>{cart=[];renderCart();closeCart();$('modalOverlay').classList.remove('show');});
  });
});
$('modalOverlay').addEventListener('click',e=>{if(e.target===$('modalOverlay'))$('modalOverlay').classList.remove('show');});

/* ---------- 智能客服 ---------- */
const INTENT_KW={
  price:['价格','多少钱','价钱','贵','划算','优惠'],spec:['规格','毫升','ml','区别','对比','哪个','spf','容量'],
  ingredient:['成分','配方','含','酒精','香精','酵母'],skin:['肤质','油皮','干皮','敏感肌','过敏','适合'],
  stock:['库存','有货','缺货','现货'],promotion:['优惠','活动','满减','券','折扣'],usage:['怎么用','用法','使用','涂抹'],
  ret:['退货','退换','无理由','拆封','运费','换货'],refund:['退款','到账','钱'],order:['订单','发货','物流','快递','签收'],
  invoice:['发票','开票','报销'],buy:['下单','购买','买'],complain:['投诉','举报','老板','领导','电话']
};
function detect(q){
  const ql=q.toLowerCase();let best='other',score=0;
  for(const [k,ws] of Object.entries(INTENT_KW)){const s=ws.filter(w=>ql.includes(w.toLowerCase())).length;if(s>score){score=s;best=k;}}
  if(/投诉|举报|老板|领导/.test(q))best='complain';
  return best;
}
function findProduct(q){
  const keys=['小棕瓶','神仙水','小黑瓶','口红','防晒','面霜','精华'];
  const hit=keys.find(k=>q.includes(k));
  return hit?PRODUCTS.find(p=>p.name.includes(hit)||p.tags.some(t=>t.includes(hit)))||PRODUCTS[0]:PRODUCTS[0];
}
function localAnswer(intent,q){
  const p=findProduct(q);
  switch(intent){
    case 'price':return `${esc(p.brand)}${esc(p.name)}现价 <b>¥${p.price}</b>（原价 ¥${p.oldPrice}），现在下单可享满300减50～`;
    case 'spec':return `${esc(p.name)}规格：${p.specs.map(s=>'· '+esc(s)).join('<br>')}。需要我帮你推荐适合你的规格吗？`;
    case 'ingredient':return `${esc(p.name)}的核心成分：${p.tags.join('、')}。${esc(p.desc)}`;
    case 'skin':return `${esc(p.name)}适合：${p.tags.filter(t=>/肤|油|干|敏感/.test(t)).join('、')||'各种肤质'}。你是哪种肤质呀？我可以帮你选～`;
    case 'stock':return `${esc(p.name)}目前库存充足（${p.stock} 件），下单当天就能发出哦～`;
    case 'promotion':return `会员专享：满 <b>300 减 50</b>，满 <b>600 减 120</b>，可与会员券叠加，太划算啦！`;
    case 'usage':return `${esc(p.desc)} 使用前记得先洁面哦～`;
    case 'ret':return `关于退货：自签收起 7 天内、商品完好可申请无理由退货；如已拆封影响二次销售，质量问题（过敏/破损）经核实也可退。需要我帮你发起退货吗？`;
    case 'refund':return `退款一般在仓库签收后 1-3 个工作日发起，微信支付 1-3 天到账，银行卡 3-7 天到账～`;
    case 'order':return `帮你查到最近订单：<br>订单号 <b>${ORDERS[0].id}</b>，${esc(ORDERS[0].items[0])}<br>状态：<b style="color:#e11d48">${ORDERS[0].status}</b> · ${ORDERS[0].eta}`;
    case 'invoice':return `支持电子发票和专票，下单后在订单详情里自助申请，24 小时内发到邮箱～`;
    case 'buy':return `好的～${esc(p.name)} ¥${p.price}，点击商品页「立即购买」就能下单啦！`;
    case 'complain':return `非常抱歉给你带来不好的体验😣 我已为你转接人工主管，会尽快联系你处理，请稍候～`;
    default:return `这个问题我需要确认一下，已为你转接人工客服，马上就来～`;
  }
}
async function askLLM(q){
  if(!window.LLM||!window.LLM.enabled())return null;
  const p=findProduct(q);
  const ctx=`商品：${p.brand}${p.name} ¥${p.price}，${p.desc}，标签${p.tags.join('、')}。政策：${POLICIES.map(x=>x.id+' '+x.title+' '+x.text).join('；')}。订单：${ORDERS[0].id} ${ORDERS[0].status} ${ORDERS[0].eta}`;
  try{
    const txt=await LLM.call(`你是美妆商城客服「小妆」，用亲切口语化的中文回答，60字以内，可用emoji。严格基于以下信息回答，不要编造：${ctx}`,q,{maxTokens:300});
    return txt&&txt.trim().length>3?txt.trim():null;
  }catch(e){return null;}
}
function openChat(){$('chatPanel').classList.add('open');$('chatFab').style.display='none';}
function closeChat(){$('chatPanel').classList.remove('open');$('chatFab').style.display='flex';}
$('chatFab').addEventListener('click',openChat);
$('chatClose').addEventListener('click',closeChat);
function appendMsg(role,html){
  const el=document.createElement('div');el.className='msg '+role;
  el.innerHTML=role==='bot'?`<div class="cp-avatar sm">妆</div><div class="msg-content"><div class="msg-bubble">${html}</div></div>`:`<div class="msg-content"><div class="msg-bubble">${html}</div></div>`;
  $('chatBody').appendChild(el);$('chatBody').scrollTop=$('chatBody').scrollHeight;
}
async function sendChat(text){
  const q=(text||$('chatInput').value).trim();if(!q)return;
  $('chatInput').value='';appendMsg('user',esc(q));
  const intent=detect(q);
  const llm=await askLLM(q);
  const p=findProduct(q);
  let html=llm?`<span class="llm-tag">✦ 智能回复</span>${esc(llm).replace(/\n/g,'<br>')}`:localAnswer(intent,q);
  if(['price','spec','ingredient','skin','stock','usage'].includes(intent)){
    html+=`<div class="mini-product"><img src="${p.img}" alt=""><div class="mp-info"><div class="mp-name">${esc(p.name)}</div><div class="mp-price">¥${p.price}</div></div><button style="background:#e11d48;color:#fff;padding:5px 10px;border-radius:6px;font-size:11px" data-add="${p.id}">加购</button></div>`;
  }
  appendMsg('bot',html);
}
$('chatSend').addEventListener('click',()=>sendChat());
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendChat();}});
document.querySelectorAll('.quick-asks button').forEach(b=>b.addEventListener('click',()=>sendChat(b.textContent)));
$('chatBody').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b){addToCart(b.dataset.add);toast('已加入购物车');}});

/* 初始化 */
renderProducts();renderCart();
