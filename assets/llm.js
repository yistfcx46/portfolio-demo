/* ============================================================
 * LLM 调用封装：DeepSeek OpenAI-compatible API
 * 失败时由调用方自动回退到本地规则引擎，保证演示不中断
 * ============================================================ */
(function(){
  const C = window.DEMO_CONFIG || {};
  const enabled = () => !!(C.useLLM && (C.apiKey || (C.baseUrl||'').indexOf('localhost') >= 0));

  async function call(system, user, opts){
    if(!enabled()) throw new Error('LLM 未启用');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), C.timeoutMs || 25000);
    try{
      const headers = { 'Content-Type': 'application/json' };
      if(C.apiKey) headers.Authorization = 'Bearer ' + C.apiKey;
      const res = await fetch((C.baseUrl || 'https://api.deepseek.com') + '/chat/completions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: (opts && opts.model) || C.model || 'deepseek-flash',
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user }
          ],
          temperature: (opts && opts.temperature) != null ? opts.temperature : (C.temperature != null ? C.temperature : 0.3),
          max_tokens: (opts && opts.maxTokens) || C.maxTokens || 700,
          stream: false
        }),
        signal: ctrl.signal
      });
      if(!res.ok){
        let detail = '';
        try{ const j = await res.json(); detail = (j.error && j.error.message) || ''; }catch(e){}
        throw new Error('API ' + res.status + (detail ? ' · ' + detail.slice(0,80) : ''));
      }
      const data = await res.json();
      const choice = data.choices && data.choices[0];
      if(!choice || !choice.message) throw new Error('空响应');
      return choice.message.content || '';
    } finally {
      clearTimeout(timer);
    }
  }

  function paintBadge(){
    const el = document.getElementById('engineBadge');
    if(!el) return;
    if(enabled()){
      el.className = 'engine-badge on';
      el.innerHTML = '<i class="eb-dot"></i> DeepSeek 已接入 <span class="eb-model">' + (C.model || 'deepseek-flash') + '</span>';
    }else{
      el.className = 'engine-badge';
      el.innerHTML = '<i class="eb-dot"></i> 本地规则引擎';
    }
  }

  // 供页面调用的 UUID（用于演示日志）
  function shortId(){
    return 'llm-' + Math.random().toString(36).slice(2,8);
  }

  window.LLM = { enabled, call, paintBadge, shortId, config: C };
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', paintBadge);
  }else{
    paintBadge();
  }
})();
