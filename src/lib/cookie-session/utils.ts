/**
 * Vendored from astro-cookie-session 1.3.0 (https://github.com/koyopro/astro-cookie-session)
 * Copyright (c) 2024 koyopro. Released under the MIT License (see ./LICENSE).
 */

export type Nullable<T> = {
  [P in keyof T]: T[P] | undefined;
};

export function addDictInterface(obj: any, props: string[], methods: string[] = []): any {
  return new Proxy(obj, {
    get(target, key, receiver) {
      if (props.includes(key as string)) return Reflect.get(target, key, receiver);
      if (methods.includes(key as string)) {
        return Reflect.get(target, key, receiver).bind(target);
      }
      return target.get(key);
    },
    set(target, key, value) {
      target.set(key, value);
      return true;
    },
  });
}
