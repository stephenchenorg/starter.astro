/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 */
import type { CookieStorage } from './storage';
import type { Nullable } from './utils';
import { addDictInterface } from './utils';

export interface DefaultFlash {
  success: string;
  notice: string;
  alert: string;
  error: string;
}

const keyFor = (key: string) => `flash.${key}`;

/**
 * The `Flash` class manages flash messages using cookies.
 *
 * Flash messages are stored in cookies and are deleted after they are read.
 */
export class Flash<T> {
  private storage: CookieStorage;

  protected cache: Partial<T> = {};

  constructor(storage: CookieStorage) {
    this.storage = storage;
  }

  /**
   * Create a `Flash` object from a `CookieStorage` object.
   */
  static from<T>(storage: CookieStorage): Flash<T> & Nullable<T> {
    return addDictInterface(new this<T>(storage), [
      'cache',
      'storage',
      'has',
      'set',
      'get',
      'delete',
    ]);
  }

  /**
   * Check if a key exists in the flash messages.
   */
  has<K extends keyof T & string>(key: K): boolean {
    return key in this.cache || this.storage.has(keyFor(key));
  }

  /**
   * Set a flash message.
   */
  set<K extends keyof T & string>(key: K, value: T[K]): void {
    delete this.cache[key];
    this.storage.set(keyFor(key), value);
  }

  /**
   * Get a flash message.
   *
   * The flash message is deleted from the cookie after it is read.
   * The read value is temporarily cached. The cache is cleared when set or delete is called.
   */
  get<K extends keyof T & string>(key: K): T[K] | undefined {
    if (key in this.cache) return this.cache[key];
    this.cache[key] = this.storage.get(keyFor(key));
    this.storage.delete(keyFor(key));
    return this.cache[key];
  }

  /**
   * Delete a flash message.
   */
  delete<K extends keyof T & string>(key: K): void {
    delete this.cache[key];
    this.storage.delete(keyFor(key));
  }
}
