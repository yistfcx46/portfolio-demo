/* ============================================================
 * 公开演示版配置
 * 为保护 API Key，公开站点不内置任何密钥，智能功能走本地规则引擎，
 * 所有交互（商品咨询、下单、健康方案、打卡、审核）均可完整演示。
 * ============================================================ */
window.DEMO_CONFIG = {
  apiKey: '',
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-flash',
  useLLM: false,
  temperature: 0.3,
  maxTokens: 700,
  timeoutMs: 25000
};
