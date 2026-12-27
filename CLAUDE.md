# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Setup and Installation
- **Install dependencies**: `npm install` (requires Node.js 22.x)
- **Environment setup**: Copy `.env.example` to `.env` and set `SECRET_KEY_BASE` using `openssl rand -hex 64`
- **機密不可進 dist（cs-standards astro-env-guard，`astro.config.ts` 的 `envGuard()`）**：`import.meta.env` 只准讀 `PUBLIC_` 開頭與 Astro 內建欄位（C1）；機密在 `env.schema` 宣告 `access: 'secret'`、用 `import { X } from 'astro:env/server'` 讀（被 Vue island import 的檔案要包在 `import.meta.env.SSR` 分支裡動態 import，見 `src/api/index.ts`）。建置前要有 `.env`、建完用真值掃 dist（C2／C4）；`APP_ENV` 不是 `local` 時缺 `SECRET_KEY_BASE` 或用開發金鑰就拒絕啟動（C3）。例外只能寫進 `security/env-allowlist.json`
- **Cookie session**：`src/lib/cookie-session` 是 astro-cookie-session 1.3.0 內化版（npm 版的動態 `import.meta.env[...]` 會把整包環境變數打包進 dist），相容測試 `npm run test`

### Development Server
- **Development**: `npm run dev` or `npm run dev`
- **Staging mode**: `npm run dev -- --mode staging`
- **Production mode**: `npm run dev -- --mode production`

### Build and Preview
- **Build**: `npm run build` or `npm run build` (includes Astro type checking)
- **Staging build**: `npm run build -- --mode staging`
- **Production build**: `npm run build -- --mode production`
- **Preview**: `npm run preview` or `npm run preview`

### Code Quality
- **Lint**: `npm run lint` or `npm run lint`
- **Lint with auto-fix**: `npm run lint -- --fix`

### Storybook
- **Development**: `npm run storybook` (runs on port 6006)
- **Build**: `npm run build-storybook` or `npm run build-storybook`

## Architecture Overview

### Tech Stack
- **Framework**: Astro 5.x with Vue 3 integration and server-side rendering
- **Adapter**: Node.js (`@astrojs/node`, standalone mode)
- **Styling**: TailwindCSS 4.x
- **Icons**: Unplugin Icons with Vue 3 compiler (Heroicons + Tabler)
- **Session Management**: Astro Cookie Session with custom middleware
- **API Client**: ofetch for GraphQL API calls
- **Development Tools**: Storybook for component development, ESLint for code quality

### Project Structure
- **Pages**: `/src/pages/` — Astro pages and API routes
- **Components**: `/src/components/` — Reusable Vue/Astro components, UI components in `/src/components/ui/`
- **Layouts**: `/src/layouts/` — Astro layout components with partials in `/layouts/partials/`
- **Middleware**: `/src/middleware/` — Request processing pipeline (origin check, guest handling, auth)
- **API**: `/src/api/` — GraphQL API fetch functions
- **Types**: `/src/types/` — TypeScript type definitions (alert, api, user types)
- **Utils**: `/src/utils/` — Utility functions (cn, formatDate, formatNumber, dayjs, log)
- **Styles**: `/src/styles/` — Global CSS and theme configuration
- **Sessions**: `/src/sessions.ts` — Cookie session management (JWT token storage)
- **Site Config**: `/src/site.config.ts` — Site name, description, API URL, analytics IDs

### Middleware Pipeline
The middleware runs in sequence: `originCheck` → `guest` → `auth`. Custom origin checking is implemented instead of Astro's built-in security feature.

### Key Configuration
- **Path aliases**: `@/*` maps to `./src/*`
- **TypeScript**: Strict configuration with Vue 3 JSX support
- **Build format**: File-based output with trailing slash handling disabled
- **Environment variables**: Configured through `src/site.config.ts` with API base URL and analytics tracking

---

## Backend Integration

This frontend communicates with a Laravel backend via **GraphQL API**.

### API 通訊方式
- **Endpoint**: `/graphql` (POST)
- **Client**: `src/api/index.ts` 的 `apiFetch()` (基於 ofetch)
- **Auth**: JWT token 存在 Cookie Session，自動附帶 `Authorization: Bearer {token}`
- **Headers**: 自動附帶 `Content-Language: zh_TW` + `Time-Zone: Asia/Taipei`

### 內外網 API 分流（重要）
`apiFetch()` 的 `baseURL` 會依「誰在發出請求」自動切換（用 Astro 內建的 `import.meta.env.SSR` 判斷，建置時就固定，不是執行期才決定），詳細原理見 README「API 網域設定」章節：

- SSR（`.astro` frontmatter、`src/api/*.ts`）→ 優先用內網 `API_BASE_URL`，未設定則 fallback 回 `PUBLIC_API_BASE_URL`
- 瀏覽器（Vue `client:load`/`client:idle`、`<script>` 標籤）→ 固定用 `PUBLIC_API_BASE_URL`，因為是建置時就分支好的靜態值，瀏覽器端的打包結果裡不會包含 `API_BASE_URL` 這個分支，所以就算不小心在瀏覽器端呼叫到 `apiFetch()`，也只會安全地退回外網網址，不會壞掉、也不會外洩內網位址

**寫新程式碼時仍建議**：`apiFetch()` 主要設計給伺服器端用（`.astro` frontmatter 或被其呼叫的 `src/api/*.ts`）。雖然不小心在瀏覽器端呼叫不會直接壞掉，但會讓瀏覽器直接打到 Laravel 的 GraphQL API，繞過原本「伺服器代打」的設計，也可能之後補上的 session token 附加邏輯（`Authorization` header）失效。瀏覽器端需要打 API 時，優先考慮走 Astro 自己的 `src/pages/api/*` 路由（伺服器端代理），而不是直接把 `apiFetch()` 拉進 Vue 元件用。

### 新增 API 函式
在 `src/api/{模組}.ts` 中封裝 GraphQL query/mutation：

```typescript
import apiFetch from '@/api'

export async function fetchXxxs(page = 1) {
  const query = `
    query ($page: Int) {
      xxxs(page: $page, per_page: 15) {
        data { id translation { name } }
        paginatorInfo { total current_page last_page }
      }
    }
  `
  const res = await apiFetch('/graphql', {
    method: 'POST',
    body: { query, variables: { page } },
  })
  return res.data.xxxs
}
```

### 新增型別定義
在 `src/types/{模組}.ts` 中定義，對應後端 GraphQL Type。

---

## SEO 規範 (重要)

本專案以 SEO 為優先考量，所有開發必須遵守以下規則：

### Vue 元件 Hydration 策略

**預設使用 `client:idle`，不要用 `client:load`。**

| 優先順序 | 指令 | 使用時機 |
|---------|------|---------|
| 1 (最佳) | 不使用 (純 Astro 元件) | 不需要互動的內容，零 JS |
| 2 (預設) | `client:idle` | **一般互動元件，這是預設選項** |
| 3 | `client:visible` | 頁面下方、滾動到才需要的元件 |
| 4 | `client:load` | 僅限需要立即互動的元件（表單驗證、即時搜尋） |
| 5 (最差) | `client:only="vue"` | 僅限純客戶端才能運作的元件 |

**原則：能不用 Vue 就不用（直接寫 Astro 元件），必須用 Vue 時預設 `client:idle`。**

### 頁面 SEO 必備項目
- 每個頁面都要有唯一的 `<title>` 和 `<meta name="description">`
- 每個頁面都要設定 canonical URL
- 使用 BaseLayout 的 OG tags 和 JSON-LD 結構化資料
- 所有圖片必須有 `alt`、`width`、`height` 屬性

---

## 新增功能模組 SOP

每次新增一個功能模組（例如「作品集」），依以下順序：

### Step 1: 定義 TypeScript Types
```
src/types/portfolio.ts
```

### Step 2: 封裝 API 函式
```
src/api/portfolio.ts  →  fetchPortfolios(), fetchPortfolio(id)
```

### Step 3: 建立頁面
```
src/pages/portfolio/index.astro   →  列表頁
src/pages/portfolio/[id].astro    →  詳情頁
```

**找不到資料時（動態路由）**：就地顯示 404 頁並回 HTTP 404，**不要** `Astro.redirect('/404')`。
轉址會先回 302、網址變成 /404、語系前綴也會掉，搜尋引擎會把不存在的網址當成正常頁面。

```astro
if (!item) return Astro.rewrite('/404')   // 英文頁用 '/en/404'，保留語系
```

完成後用 `curl -I` 確認不存在的網址回的是 `404`，不是 `302` 或 `200`。

### Step 4: 建立元件 (如需要)
```
src/components/PortfolioCard.vue  →  使用 client:idle
```

### Step 5: 調整導航
```
src/layouts/partials/Header.astro  →  加入選單項目
```

---

## 內建工具函式

| 函式 | 路徑 | 用途 |
|------|------|------|
| `cn()` | `src/utils/className.ts` | 合併 class name (clsx + tailwind-merge) |
| `formatDate()` | `src/utils/formatDate.ts` | 格式化日期為 YYYY/MM/DD |
| `formatNumber()` | `src/utils/formatNumber.ts` | 數字格式化 (含萬/億人性化) |
| `dayjs` | `src/utils/dayjs.ts` | 預設 zh-tw locale + relativeTime |
| `log()` | `src/utils/log.ts` | 開發環境 console.log |

## 公開表單（聯絡我們等）

後端的公開表單 mutation 必填 `turnstile_token`，且依訪客 IP／Email 限流（超過回 `validation.throttle`，直接顯示給使用者）。

- **前端元件**：`src/components/form/CloudflareTurnstile.vue`（`client:idle` 或 `client:visible`）
  ```vue
  <CloudflareTurnstile ref="turnstile" v-model:token="form.turnstile_token" />
  <!-- 每次送出後（不論成功失敗）呼叫 turnstile.value.reset()：token 只能用一次 -->
  ```
- **Site key**：`.env` 的 `PUBLIC_TURNSTILE_SITE_KEY`（經 `siteConfig.turnstileSiteKey`），未設定時用 Cloudflare 測試金鑰
- **Astro 代送（`src/pages/api/*`）**：要把 `turnstile_token` 原樣轉給後端，並**覆寫** `X-Forwarded-For` 為訪客真實 IP，否則後端只看到 Astro 主機 IP，所有訪客共用同一個限流額度
  ```ts
  headers: { 'X-Forwarded-For': context.request.headers.get('cf-connecting-ip') ?? context.clientAddress }
  ```
  後端 `.env` 的 `TRUSTED_PROXIES` 要填 Astro 主機 IP，才會採信這個標頭並啟用依 IP 限流（未設定時後端只依 Email 限流）。
- **代送錯誤對照**：後端錯誤在 `errors[0].data.validation`，代理轉成前端好判斷的格式
  | 後端 | 代理回應 |
  |------|----------|
  | `throttle` | `429 { error: 'throttle', message }`（message 直接顯示） |
  | `turnstile_token`（驗證失敗） | `422 { error: 'turnstile' }` |
  | 請求沒帶 token（代理先擋） | `400 { error: 'turnstile' }` |
  | 其他 | `{ error: 'failed' }` |
- **語系標頭**：轉給後端的 `Content-Language` 只能是 `zh_TW` 或 `en`，不要把瀏覽器的 `Accept-Language` 原樣轉送

## 從 Upstream 同步更新

```bash
git remote add upstream git@github.com:stephenchenorg/starter.astro.git
git fetch upstream
git merge upstream/main --allow-unrelated-histories --strategy=recursive
```
