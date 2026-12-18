export default {
  name: '新的 Astro 網站',
  description: '新的 Astro 描述',

  // 語系 → 網址前綴（預設語系留空字串）。只有一個語系時不輸出 hreflang；有英文版就加 en: '/en'
  locales: { 'zh-TW': '' } as Record<string, string>,

  apiBaseUrl: import.meta.env.PUBLIC_API_BASE_URL.replace(/\/$/, ''),
  // 未設定時用 Cloudflare 永遠通過的測試金鑰，正式站務必設定 PUBLIC_TURNSTILE_SITE_KEY
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA',
  // 追蹤碼本來就印在 HTML 上（公開值），名稱一律 PUBLIC_ 開頭；非 PUBLIC_ 的變數禁止用 import.meta.env 讀（env-guard C1）
  ga4TrackingId: import.meta.env.PUBLIC_GA4_TRACKING_ID,
  gtmId: import.meta.env.PUBLIC_GTM_ID,
  lineTagId: import.meta.env.PUBLIC_LINE_TAG_ID,
  clarityId: import.meta.env.PUBLIC_CLARITY_ID,
  fbPixelId: import.meta.env.PUBLIC_FB_PIXEL_ID,
};
