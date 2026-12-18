import type { FetchOptions, MappedResponseType, ResponseType } from 'ofetch';
import { ofetch } from 'ofetch';
import siteConfig from '@/site.config';

// 內外網分流，詳見 README「API 網域設定」章節
// SSR（伺服器對伺服器）呼叫優先走內網 API_BASE_URL，加速並避開公開網路；未設定時 fallback 回 siteConfig.apiBaseUrl
// 瀏覽器端固定走 siteConfig.apiBaseUrl（公開網域）。這支檔案 Vue island 也會 import，astro:env/server 不能進瀏覽器端 bundle，
// 所以包在 import.meta.env.SSR 靜態分支裡動態 import（瀏覽器端建置時整段移除）；值在執行時讀 process.env，不會寫進 dist
const serverApiBaseUrl = import.meta.env.SSR
  ? (await import('astro:env/server')).API_BASE_URL?.replace(/\/$/, '')
  : undefined;
const baseURL = serverApiBaseUrl || siteConfig.apiBaseUrl;

async function apiFetch<T = any, R extends ResponseType = 'json'>(
  url: string,
  options: FetchOptions<R> = {},
): Promise<MappedResponseType<R, T>> {
  const response = await ofetch(url, {
    baseURL,
    ...options,
    async onRequest({ options: requestOptions }) {
      // 默認使用 zh_TW, 因為後端也是用 zh_TW, 雖然前端是使用 BCP 47 國際標準，html 的 lang 是使用 zh-TW ( 不是下底線 ）
      // 但語系因為跟著後端走，所以記得其他語系也是如此
      requestOptions.headers.set('Content-Language', 'zh_TW');
      requestOptions.headers.set('Time-Zone', 'Asia/Taipei');

      // if (userToken?.token) {
      //   options.headers.set('Authorization', `Bearer ${userToken.token}`)
      // }
    },
  });

  return response;
}

export default apiFetch;
