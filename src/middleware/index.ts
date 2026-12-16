import { sequence } from 'astro:middleware';
import auth from './auth';
import guest from './guest';
import originCheck from './originCheck';

// Astro 規定 middleware 入口必須是具名匯出 onRequest，無法改 default
// eslint-disable-next-line import-x/prefer-default-export
export const onRequest = sequence(
  originCheck,
  guest,
  auth,
);
