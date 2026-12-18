/**
 * Replacement for CryptoJS.AES.encrypt(str, passphrase).toString() and
 * CryptoJS.AES.decrypt(str, passphrase).toString(CryptoJS.enc.Utf8), built on node:crypto.
 *
 * Same "OpenSSL passphrase" format as CryptoJS 4.2.0 (so existing cookies stay valid):
 *   base64("Salted__" + 8-byte random salt + ciphertext)
 *   key/IV = EVP_BytesToKey(MD5, 1 iteration, UTF-8 passphrase, salt) -> 32-byte key + 16-byte IV
 *   AES-256-CBC with PKCS7 padding
 */
import {
  createCipheriv, createDecipheriv, createHash, randomBytes,
} from 'node:crypto';

const SALTED_PREFIX = Buffer.from('Salted__', 'latin1');
const SALT_LENGTH = 8;
const KEY_LENGTH = 32;
const IV_LENGTH = 16;

// OpenSSL EVP_BytesToKey with MD5 and a single iteration (CryptoJS EvpKDF defaults)
function evpBytesToKey(passphrase: Buffer, salt: Buffer) {
  const blocks: Buffer[] = [];
  let derivedLength = 0;
  let block: Buffer = Buffer.alloc(0);
  while (derivedLength < KEY_LENGTH + IV_LENGTH) {
    block = createHash('md5').update(Buffer.concat([block, passphrase, salt])).digest();
    blocks.push(block);
    derivedLength += block.length;
  }
  const derived = Buffer.concat(blocks);
  return {
    key: derived.subarray(0, KEY_LENGTH),
    iv: derived.subarray(KEY_LENGTH, KEY_LENGTH + IV_LENGTH),
  };
}

export function encrypt(plaintext: string, passphrase: string): string {
  const salt = randomBytes(SALT_LENGTH);
  const { key, iv } = evpBytesToKey(Buffer.from(passphrase, 'utf8'), salt);
  const cipher = createCipheriv('aes-256-cbc', key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  return Buffer.concat([SALTED_PREFIX, salt, ciphertext]).toString('base64');
}

export function decrypt(encrypted: string, passphrase: string): string {
  const data = Buffer.from(encrypted, 'base64');
  if (data.length < SALTED_PREFIX.length + SALT_LENGTH || !data.subarray(0, SALTED_PREFIX.length).equals(SALTED_PREFIX)) {
    throw new Error('Invalid encrypted data');
  }
  const salt = data.subarray(SALTED_PREFIX.length, SALTED_PREFIX.length + SALT_LENGTH);
  const ciphertext = data.subarray(SALTED_PREFIX.length + SALT_LENGTH);
  const { key, iv } = evpBytesToKey(Buffer.from(passphrase, 'utf8'), salt);
  const decipher = createDecipheriv('aes-256-cbc', key, iv);
  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  // Like CryptoJS.enc.Utf8.stringify: throw on malformed UTF-8 instead of substituting U+FFFD
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(plaintext);
}
