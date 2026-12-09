/* Terralume — cloud provider data (DRAFT: confirm every line with the client before launch).
   Becomes assets/data/clouds.json in Phase C. A JS global here because fetch() is blocked on file://.
   Logos: drop the official SVGs (from each partner's brand kit) into design/assets/partners/<id>.svg.
   Until a file exists, a neutral monogram is shown instead. */
window.TL_CLOUDS = [
  {
    id: 'aws', name: 'AWS', full: 'Amazon Web Services', mono: 'AWS',
    line: 'The widest range of cloud services, with mature tools for almost any workload.',
    best: 'Global SaaS, fast-growing start-ups, teams already on AWS',
    hk: true, china: 'Separate China regions, run by local partners',
    tags: ['global', 'china', 'data', 'regulated']
  },
  {
    id: 'azure', name: 'Microsoft Azure', full: 'Microsoft Azure', mono: 'Az',
    line: 'The natural home for Microsoft 365, Entra ID and Windows Server workloads.',
    best: 'Microsoft-first companies, .NET apps, hybrid set-ups',
    hk: true, china: 'Separate China regions, run by 21Vianet',
    tags: ['global', 'china', 'microsoft', 'regulated']
  },
  {
    id: 'google-cloud', name: 'Google Cloud', full: 'Google Cloud', mono: 'G',
    line: 'Strong in data, analytics and Kubernetes, with Vertex AI and Gemini built in.',
    best: 'Data-heavy products, analytics, container platforms, AI apps',
    hk: true, china: false,
    tags: ['global', 'data']
  },
  {
    id: 'alibaba-cloud', name: 'Alibaba Cloud', full: 'Alibaba Cloud', mono: 'Ali',
    line: 'The largest cloud in mainland China, with deep CDN coverage across Asia.',
    best: 'Selling into mainland China, e-commerce, China–APAC set-ups',
    hk: true, china: 'Many mainland regions',
    tags: ['china', 'budget']
  },
  {
    id: 'tencent-cloud', name: 'Tencent Cloud', full: 'Tencent Cloud', mono: 'Tc',
    line: 'Built for games, real-time audio and video, and the WeChat ecosystem.',
    best: 'Games, live streaming, WeChat mini-programs, social apps',
    hk: true, china: 'Many mainland regions',
    tags: ['china', 'media', 'budget']
  },
  {
    id: 'huawei-cloud', name: 'Huawei Cloud', full: 'Huawei Cloud', mono: 'Hw',
    line: 'Strong in hybrid and regulated industries, with its own Ascend AI chips.',
    best: 'Government and regulated sectors, hybrid cloud, emerging markets',
    hk: true, china: 'Many mainland regions',
    tags: ['china', 'regulated']
  },
  {
    id: 'byteplus', name: 'BytePlus / Volcengine', full: 'ByteDance’s cloud: BytePlus internationally, Volcengine (火山引擎) in mainland China', mono: 'BP',
    line: 'ByteDance’s enterprise cloud and AI: recommendation, video tools and Doubao models, through ModelArk on BytePlus or Volcano Ark on Volcengine.',
    best: 'Consumer apps, video and live commerce, AI features on a budget, in or out of mainland China',
    hk: null, china: 'Mainland regions through Volcengine (火山引擎)',
    tags: ['china', 'media', 'budget']
  }
];

/* "What matters most?" chips for the Cloud Finder */
window.TL_NEEDS = [
  { id: 'china',     label: 'Mainland China' },
  { id: 'global',    label: 'Global reach' },
  { id: 'microsoft', label: 'Microsoft stack' },
  { id: 'data',      label: 'Data & analytics' },
  { id: 'media',     label: 'Video & games' },
  { id: 'regulated', label: 'Regulated industry' },
  { id: 'budget',    label: 'Tight budget' }
];

/* Chinese pages (design/zh-cn/): the same data in Simplified Chinese. Brand names that Chinese readers
   use in English (AWS, Azure, Google Cloud) stay in English. BytePlus also shows its mainland name, 火山引擎. */
const TL_ZH = document.documentElement.lang.startsWith('zh');
if (TL_ZH) {
  const zh = {
    'aws': { line: '云服务种类最全，几乎任何工作负载都有成熟的工具。', best: '全球化 SaaS、快速成长的初创企业、已在使用 AWS 的团队' },
    'azure': { line: 'Microsoft 365、Entra ID 和 Windows Server 工作负载的天然归属。', best: '以微软技术为主的企业、.NET 应用、混合云架构' },
    'google-cloud': { line: '数据、分析和 Kubernetes 实力强劲，内置 Vertex AI 和 Gemini。', best: '数据密集型产品、数据分析、容器平台、AI 应用' },
    'alibaba-cloud': { name: '阿里云', full: '阿里云', line: '中国内地规模最大的云，CDN 覆盖亚洲各地。', best: '进入中国内地市场、电商、中国与亚太联动的架构' },
    'tencent-cloud': { name: '腾讯云', full: '腾讯云', line: '专为游戏、实时音视频和微信生态打造。', best: '游戏、直播、微信小程序、社交应用' },
    'huawei-cloud': { name: '华为云', full: '华为云', line: '擅长混合云和受监管行业，拥有自研昇腾 AI 芯片。', best: '政府及受监管行业、混合云、新兴市场' },
    'byteplus': { name: '火山引擎 / BytePlus', full: '字节跳动旗下云服务：中国内地为火山引擎，国际版为 BytePlus', line: '字节跳动的企业级云与 AI：推荐算法、视频工具和豆包大模型，可通过火山引擎的火山方舟或 BytePlus 的 ModelArk 使用。', best: '消费类应用、视频与直播电商、预算有限的 AI 功能，中国内地与海外均可' }
  };
  window.TL_CLOUDS.forEach(c => Object.assign(c, zh[c.id]));
  const needs = { china: '中国内地', global: '全球覆盖', microsoft: '微软技术栈', data: '数据与分析', media: '视频与游戏', regulated: '受监管行业', budget: '预算有限' };
  window.TL_NEEDS.forEach(n => { n.label = needs[n.id] || n.label; });
}

/* Folder this script sits in, so logos load from the Chinese pages in zh-cn/ too */
const TL_ROOT = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;

/* Logo with monogram fallback. Used by the marquee and the finder. */
window.TL_logo = function (c, cls) {
  const span = document.createElement('span');
  span.className = cls;
  span.dataset.mono = c.mono;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => { img.remove(); span.classList.add('no-logo'); };
  img.src = TL_ROOT + 'assets/partners/' + c.id + '.svg';
  span.appendChild(img);
  return span;
};
