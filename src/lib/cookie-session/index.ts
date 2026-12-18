/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 *
 * Same API and cookie format as the npm package; only crypto-js was replaced by node:crypto (./aes).
 */
import type { AstroCookieSetOptions } from 'astro';
import type { DefaultFlash } from './flash';
import type { Cookies } from './storage';
import type { Nullable } from './utils';
import { Flash } from './flash';
import { Session } from './session';
import { CookieStorage } from './storage';

export { CookieStorage, Flash, Session };
export type { Cookies, DefaultFlash, Nullable };

export interface Options {
  /**
   * The name of the cookie to be stored in the browser. Defalut is "astro.session".
   */
  cookieName?: string;
  /**
   * Cookie setting options.
   */
  cookieSetOptions?: AstroCookieSetOptions;
}

type Dict = Record<string, any>;

/**
 * Creates a cookie session storage.
 *
 * @example
 * ```ts
 * export const { getSession } = createCookieSessionStorage<SessionData, FlashData>({ cookieName, cookieSetOptions })
 * const session = getSession(Astro.cookies)
 * ```
 */
export function createCookieSessionStorage<T extends Record<string, any> = Dict, F extends Record<string, any> = DefaultFlash>(options?: Options) {
  return {
    /**
     * Prepare a session object from AstroCookies.
     */
    getSession: (cookies: Cookies): Session<T, F> & Nullable<T> => Session.from<T, F>(new CookieStorage(cookies, options)),
  };
}
