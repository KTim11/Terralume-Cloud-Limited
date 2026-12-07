/* Terralume — Asia-Pacific cities with cloud regions, for the sky map.
   DRAFT: confirm every city and provider list with the client before launch. Regions open and
   close often; this is a design sample, checked only against public announcements up to mid-2026.
   Becomes assets/data/regions.json in Phase C.

   lat/lon: city position. label: which side the name sits on (l, r, t, b).
   cn: mainland China (ICP filing note). home: our base. */
window.TL_MAP = { w: 68, e: 178, n: 44, s: -44 };   // map window in degrees (equirectangular)

window.TL_REGIONS = [
  { id: 'hong-kong', city: 'Hong Kong', country: 'Hong Kong SAR', lat: 22.32, lon: 114.17, label: 'l', home: true,
    clouds: ['aws', 'azure', 'google-cloud', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud'] },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud', 'byteplus'] },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.69, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud', 'alibaba-cloud', 'tencent-cloud'] },
  { id: 'seoul', city: 'Seoul', country: 'South Korea', lat: 37.57, lon: 126.98, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud', 'alibaba-cloud', 'tencent-cloud'] },
  { id: 'beijing', city: 'Beijing', country: 'Mainland China', lat: 39.9, lon: 116.4, label: 'l', cn: true,
    clouds: ['aws', 'azure', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud'] },
  { id: 'shanghai', city: 'Shanghai', country: 'Mainland China', lat: 31.23, lon: 121.47, label: 'r', cn: true,
    clouds: ['azure', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud'] },
  { id: 'taipei', city: 'Taipei', country: 'Taiwan', lat: 25.03, lon: 121.56, label: 'r',
    clouds: ['aws', 'google-cloud'] },
  { id: 'manila', city: 'Manila', country: 'Philippines', lat: 14.6, lon: 120.98, label: 'r',
    clouds: ['alibaba-cloud'] },
  { id: 'bangkok', city: 'Bangkok', country: 'Thailand', lat: 13.75, lon: 100.5, label: 'l',
    clouds: ['aws', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud'] },
  { id: 'jakarta', city: 'Jakarta', country: 'Indonesia', lat: -6.2, lon: 106.85, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud', 'alibaba-cloud', 'tencent-cloud', 'huawei-cloud'] },
  { id: 'mumbai', city: 'Mumbai', country: 'India', lat: 19.08, lon: 72.88, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud', 'tencent-cloud'] },
  { id: 'sydney', city: 'Sydney', country: 'Australia', lat: -33.87, lon: 151.2, label: 'r',
    clouds: ['aws', 'azure', 'google-cloud'] },
  { id: 'melbourne', city: 'Melbourne', country: 'Australia', lat: -37.81, lon: 144.96, label: 'l',
    clouds: ['aws', 'azure', 'google-cloud'] },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', lat: -36.85, lon: 174.76, label: 'l',
    clouds: ['aws', 'azure'] }
];
