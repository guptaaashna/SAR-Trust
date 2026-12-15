/**
 * SAR-Trust Cryptographic & Verification Service
 *
 * Uses browser WebCrypto API for real SHA-256 digest computation and
 * deterministic simulated Ed25519 signatures for prototype demonstration.
 * Future backend: Python `cryptography` Ed25519 + TLS 1.3 mTLS.
 */

export async function computeSha256(inputString) {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(inputString);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback if subtle crypto is unavailable
  let acc = 0x811c9dc5;
  for (let i = 0; i < inputString.length; i += 1) {
    acc ^= inputString.charCodeAt(i);
    acc = Math.imul(acc, 0x01000193);
  }
  return (acc >>> 0).toString(16).padStart(64, 'a');
}

export function simulateEd25519Signature(sha256Hex, keyId = 'GS-OPS-KEY-01') {
  const seed = `${keyId}:${sha256Hex}`;
  let out = '';
  for (let i = 0; i < 64; i += 1) {
    const code = seed.charCodeAt(i % seed.length) ^ ((i * 31 + 17) & 0xff);
    out += (code & 0xf).toString(16);
  }
  return `ed25519_sim_${out}`;
}

export function generateNonce() {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
