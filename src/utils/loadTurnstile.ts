export interface TurnstileApi {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | undefined;

// 同一頁有多個表單時，Cloudflare script 只載一次
export function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => resolve(window.turnstile!);
    script.onerror = () => {
      // 載入失敗（網路斷線、被擋）時清掉快取，下次掛載可以重試
      loading = undefined;
      script.remove();
      reject(new Error('Turnstile script failed to load'));
    };
    document.head.append(script);
  });

  return loading;
}
