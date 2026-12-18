/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly PUBLIC_API_BASE_URL: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_GA4_TRACKING_ID?: string;
  readonly PUBLIC_GTM_ID?: string;
  readonly PUBLIC_LINE_TAG_ID?: string;
  readonly PUBLIC_CLARITY_ID?: string;
  readonly PUBLIC_FB_PIXEL_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
