// 規則在 cs-standards 套件（公司共用、唯一一份）；這裡只寫本專案不檢查的檔
import { astro } from 'cs-standards/eslint';

// envGuard：機密不可進產物，主設定也檢查 import.meta.env（pre-commit／pre-push 提早提醒）
export default astro({
  envGuard: true,
  ignores: [
    'src/layouts/scripts/*.astro',
    // 自 astro-cookie-session 內化的第三方程式碼，保持與上游一致不套公司風格（env-guard C1 建置時仍會檢查）
    'src/lib/cookie-session/**',
    // 上面內化版與舊套件的 cookie 相容測試（照抄 sye，crypto-js 有裝時才跑的那段會 import 它）
    'tests/cookie-session/**',
  ],
});
