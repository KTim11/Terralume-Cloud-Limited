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
    id: 'byteplus', name: 'BytePlus', full: 'BytePlus (ByteDance)', mono: 'BP',
    line: 'ByteDance’s enterprise tech: recommendation, video tools and ModelArk AI models.',
    best: 'Consumer apps, video and live commerce, AI features on a budget',
    hk: null, china: false,
    tags: ['media', 'budget']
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

/* Logo with monogram fallback. Used by the marquee and the finder. */
window.TL_logo = function (c, cls) {
  const span = document.createElement('span');
  span.className = cls;
  span.dataset.mono = c.mono;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => { img.remove(); span.classList.add('no-logo'); };
  img.src = 'assets/partners/' + c.id + '.svg';
  span.appendChild(img);
  return span;
};
