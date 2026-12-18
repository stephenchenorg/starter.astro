/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 */

import { SECRET_KEY_BASE } from 'astro:env/server';

// 2026-12-18 改由 astro:env 讀：原本的 import.meta.env?.[envVar] 動態存取會讓 Vite 把整包環境變數（含本金鑰）寫進 dist
export function getSecret(): string {
  if (SECRET_KEY_BASE) {
    return SECRET_KEY_BASE;
  }
  const message = 'Please set SECRET_KEY_BASE as an environment variable. [astro-cookie-session]';
  switch (process.env.NODE_ENV || '') {
    case 'test':
      return 'test-secret-key-base';
    case 'development':
      console.warn(`Warning: ${message}`);
      return 'development-secret-key-base';
    default:
      throw new Error(message);
  }
}
