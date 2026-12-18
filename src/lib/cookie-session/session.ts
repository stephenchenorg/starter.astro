/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 */
import type { DefaultFlash } from './flash';
import type { CookieStorage } from './storage';
import type { Nullable } from './utils';
import { Flash } from './flash';
import { addDictInterface } from './utils';

/**
 * The `Session` class manages session data using cookies and JSON Web Tokens (JWT).
 * It provides methods to get, set, and delete session data, as well as to restore
 * and save the session state.
 */
export class Session<T, F = DefaultFlash> {
  protected storage: CookieStorage;

  /**
   * The `Flash` object for managing flash messages.
   */
  flash: Flash<F> & Nullable<F>;

  constructor(storage: CookieStorage) {
    this.storage = storage;
    this.flash = Flash.from<F>(this.storage);
  }

  /**
   * Create a `Session` object from a `CookieStorage` object.
   */
  static from<T, F>(storage: CookieStorage): Session<T, F> & Nullable<T> {
    return addDictInterface(new this<T, F>(storage), ['flash'], ['has', 'get', 'set', 'delete']);
  }

  /**
   * Check if a key exists in the session data.
   */
  has<K extends keyof T>(key: K): boolean {
    return this.storage.has(key);
  }

  /**
   * Get a value from the session data.
   */
  get<K extends keyof T>(key: K): T[K] | undefined {
    return this.storage.get(key);
  }

  /**
   * Set a value in the session data.
   */
  set<K extends keyof T>(key: K, value: T[K]): void {
    this.storage.set(key, value);
  }

  /**
   * Delete a key from the session data. If no key is provided, all keys are deleted.
   */
  delete(key?: keyof T): void {
    this.storage.delete(key);
  }
}
