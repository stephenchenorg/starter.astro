// 驗證 src/lib/cookie-session（自 astro-cookie-session 1.3.0 內化、拿掉 crypto-js）與舊套件的 cookie 完全相容。
// fixtures.json 是在移除舊套件前，用 astro-cookie-session@1.3.0 的 save() 與 crypto-js@4.2.0 產生的。
// 執行：npm run test（node --test，透過 Vite 載入 TypeScript 原始碼）
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  after, before, describe, it,
} from 'node:test';
import { createServer } from 'vite';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url), 'utf8'));
process.env.SECRET_KEY_BASE = fixtures.secret;

let server; let lib; let
  aes;
before(async () => {
  server = await createServer({
    configFile: false,
    root: new URL('../..', import.meta.url).pathname,
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
    // secret.ts 從 astro:env/server 讀金鑰；測試不經過 Astro，用替身照樣讀 process.env
    resolve: {
      alias: { 'astro:env/server': new URL('./astro-env-stub.mjs', import.meta.url).pathname },
    },
  });
  lib = await server.ssrLoadModule('/src/lib/cookie-session/index.ts');
  aes = await server.ssrLoadModule('/src/lib/cookie-session/aes.ts');
});
after(() => server?.close());

// AstroCookies 的最小替身
function cookieJar(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    get: (key) => (store.has(key) ? { value: store.get(key) } : undefined),
    set: (key, value) => store.set(key, value),
    has: (key) => store.has(key),
    delete: (key) => store.delete(key),
  };
}

function restore(jwt) {
  const { getSession } = lib.createCookieSessionStorage({ cookieName: fixtures.cookieName });
  return getSession(cookieJar({ [fixtures.cookieName]: jwt }));
}

describe('(a) 舊套件產生的資料，新程式讀得回來', () => {
  it('舊 save() 產生的 cookie JWT 還原出相同的 session 資料', () => {
    for (const { data, jwt } of fixtures.cookies) {
      const session = restore(jwt);
      for (const [key, value] of Object.entries(data)) {
        assert.deepEqual(session.get(key), value);
      }
      assert.equal(session.maintenanceUnlocked, true);
    }
    const session = restore(fixtures.cookies[1].jwt);
    assert.equal(session.userToken.token, 'eyJ.fixture.token');
    assert.deepEqual(session.flash.get('errors'), { email: ['請輸入 Email'] });
  });

  it('crypto-js AES.encrypt 的密文解得出原文', () => {
    for (const { plaintext, ciphertext } of fixtures.aes) {
      assert.equal(aes.decrypt(ciphertext, fixtures.secret), plaintext);
    }
  });
});

describe('(b) 新程式產生的資料，crypto-js 解得開（需 crypto-js 仍安裝時才跑）', async () => {
  const CryptoJS = await import('crypto-js').then((m) => m.default, () => null);

  it('新 encrypt() 的密文可被 CryptoJS.AES.decrypt 解開', { skip: !CryptoJS && 'crypto-js 已移除' }, () => {
    for (const { plaintext } of fixtures.aes) {
      const encrypted = aes.encrypt(plaintext, fixtures.secret);
      assert.equal(CryptoJS.AES.decrypt(encrypted, fixtures.secret).toString(CryptoJS.enc.Utf8), plaintext);
    }
  });
});

describe('(c) 新程式自己存、自己讀', () => {
  it('save() 後用同一個 cookie 還原，資料相同', () => {
    const { getSession } = lib.createCookieSessionStorage({ cookieName: fixtures.cookieName });
    const jar = cookieJar();
    const session = getSession(jar);
    const { data } = fixtures.cookies[1];
    for (const [key, value] of Object.entries(data)) session.set(key, value);
    session.maintenanceUnlocked = true;

    const restored = restore(jar.store.get(fixtures.cookieName));
    for (const [key, value] of Object.entries(data)) {
      assert.deepEqual(restored.get(key), value);
    }
  });

  it('每次加密用不同 salt，且都解得回原文', () => {
    const a = aes.encrypt('same text', fixtures.secret);
    const b = aes.encrypt('same text', fixtures.secret);
    assert.notEqual(a, b);
    assert.ok(Buffer.from(a, 'base64').subarray(0, 8).equals(Buffer.from('Salted__')));
    assert.equal(aes.decrypt(a, fixtures.secret), 'same text');
    assert.equal(aes.decrypt(b, fixtures.secret), 'same text');
  });

  it('竄改或別的金鑰簽的 cookie 一律當成空 session', () => {
    const { jwt } = fixtures.cookies[0];
    const tampered = `${jwt.slice(0, -2)}${jwt.endsWith('AA') ? 'BB' : 'AA'}`;
    assert.equal(restore(tampered).maintenanceUnlocked, undefined);
    assert.equal(restore('not-a-jwt').maintenanceUnlocked, undefined);
  });

  it('flash 讀過一次就從 cookie 移除', () => {
    const { getSession } = lib.createCookieSessionStorage({ cookieName: fixtures.cookieName });
    const jar = cookieJar({ [fixtures.cookieName]: fixtures.cookies[1].jwt });
    const session = getSession(jar);
    assert.deepEqual(session.flash.get('old'), fixtures.cookies[1].data['flash.old']);
    assert.equal(restore(jar.store.get(fixtures.cookieName)).flash.get('old'), undefined);
  });
});
