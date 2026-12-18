// astro:env/server 的測試替身（Astro 執行時也是讀 process.env）
// eslint-disable-next-line import-x/prefer-default-export -- 要跟 astro:env/server 一樣是具名匯出
export const { SECRET_KEY_BASE } = process.env;
