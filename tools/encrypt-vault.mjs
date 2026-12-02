// Encrypts the private chapters so they can live in a public repo.
// Usage:  VAULT_PASSWORD='your password' node tools/encrypt-vault.mjs path/to/vault.src.js
// Output: web/vault.enc.json  (AES-256-GCM, key from PBKDF2-SHA256, 310,000 iterations)
// Keep vault.src.js OUT of the repository. Without the password the output cannot be read.
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2];
const pw = process.env.VAULT_PASSWORD;
if (!src || !pw) { console.error("Usage: VAULT_PASSWORD='…' node tools/encrypt-vault.mjs vault.src.js"); process.exit(1); }
const { subtle } = globalThis.crypto;
const getRandomValues = a => globalThis.crypto.getRandomValues(a);
const salt = getRandomValues(new Uint8Array(16)), iv = getRandomValues(new Uint8Array(12)), iter = 310000;
const base = await subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(src)));
const b64 = u => Buffer.from(u).toString('base64');
writeFileSync(new URL('../web/vault.enc.json', import.meta.url), JSON.stringify({ v: 1, iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log('wrote web/vault.enc.json (' + ct.length + ' bytes encrypted)');
