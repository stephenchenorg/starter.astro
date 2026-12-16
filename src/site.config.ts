export default {
  name: '新的 Astro 網站',
  description: '新的 Astro 描述',

  // 語系 → 網址前綴（預設語系留空字串）。只有一個語系時不輸出 hreflang；有英文版就加 en: '/en'
  locales: { 'zh-TW': '' } as Record<string, string>,

  apiBaseUrl: import.meta.env.PUBLIC_API_BASE_URL.replace(/\/$/, ''),
  // 未設定時用 Cloudflare 永遠通過的測試金鑰，正式站務必設定 PUBLIC_TURNSTILE_SITE_KEY
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA',
  ga4TrackingId: import.meta.env.GA4_TRACKING_ID,
  gtmId: import.meta.env.GTM_ID,
  lineTagId: import.meta.env.LINE_TAG_ID,
  clarityId: import.meta.env.CLARITY_ID,
  fbPixelId: import.meta.env.FB_PIXEL_ID,
};
