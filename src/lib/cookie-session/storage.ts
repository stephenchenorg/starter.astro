/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 *
 * Change from upstream: crypto-js (unmaintained) replaced by ./aes (node:crypto),
 * which reads and writes the exact same encrypted format.
 */
import type { AstroCookies, AstroCookieSetOptions } from 'astro';
import pkg from 'jsonwebtoken';
import type { Options } from '.';
import { decrypt, encrypt } from './aes';
import { getSecret } from './secret';

const { sign, verify, JsonWebTokenError } = pkg;

export type Cookies = Omit<AstroCookies, 'merge'>;

export class CookieStorage {
  private cookies: Cookies;

  key = 'astro.session';

  setOptions: AstroCookieSetOptions = {
    httpOnly: true,
    secure: import.meta.env.PROD,
  };

  protected data: Record<PropertyKey, any> = {};

  protected secret: string;

  constructor(cookies: Cookies, options: Options = {}) {
    this.cookies = cookies;
    this.key = options.cookieName || this.key;
    Object.assign(this.setOptions, options.cookieSetOptions);
    this.secret = getSecret();
    this.data = {};
    const jwt = this.cookies.get(this.key)?.value;
    this.restore(jwt);
  }

  has(key: PropertyKey): boolean {
    // same as upstream `!= undefined`: null and undefined both count as missing
    const value = this.get(key);
    return value !== undefined && value !== null;
  }

  get(key: PropertyKey): any {
    return this.data[key];
  }

  set(key: PropertyKey, value: any): void {
    this.data[key] = value;
    this.save();
  }

  delete(key?: PropertyKey): void {
    if (key) {
      delete this.data[key];
    } else {
      this.data = {};
    }
    this.save();
  }

  restore(jwt: string | undefined): void {
    if (!jwt) return;
    try {
      let payload = verify(jwt, this.secret, {
        algorithms: ['HS256'],
      });
      if (!payload) return;
      if (typeof payload === 'string') {
        const jsonData = decrypt(payload, this.secret);
        payload = JSON.parse(jsonData);
      }
      Object.assign(this.data, payload);
    } catch (e) {
      if (e instanceof JsonWebTokenError || e instanceof SyntaxError) {
        // Ignore invalid JWT or JSON parse errors
        return;
      }
      throw e;
    }
  }

  save(): void {
    // Create a JWT with a payload encrypted using AES-CBC
    // - PASETO or JWE (AES-GCM) libraries with synchronous APIs were not found
    // - AES-CBC alone does not provide tamper resistance, but it is protected by the JWT signature
    const encryptedData = encrypt(JSON.stringify(this.data), this.secret);
    const jwt = sign(encryptedData, this.secret, { algorithm: 'HS256' });
    this.cookies.set(this.key, jwt, this.setOptions);
  }
}
