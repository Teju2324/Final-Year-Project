const crypto = require('crypto');

const fromB64 = (v) => (v ? Buffer.from(v, 'base64').toString('utf8') : '');

function keys() {
  const privateKey = fromB64(process.env.RSA_PRIVATE_KEY_B64);
  const publicKey = fromB64(process.env.RSA_PUBLIC_KEY_B64);
  if (!privateKey || !publicKey) {
    throw new Error('RSA keys missing. Run "npm run keys" and add them to .env');
  }
  return { privateKey, publicKey };
}

/** SHA-256 digest (hex) of raw file bytes. */
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

/** The signed message binds the hash to its Document ID. */
const message = (docId, hash) => Buffer.from(`${docId}:${hash}`);

/** Issuer signs the hash with the RSA private key (RSASSA-PKCS1-v1_5 + SHA-256). */
function signHash(docId, hash) {
  return crypto.sign('sha256', message(docId, hash), keys().privateKey).toString('base64');
}

/** Verifier checks the stored signature with the trusted RSA public key. */
function verifySignature(docId, hash, signatureB64) {
  try {
    return crypto.verify(
      'sha256',
      message(docId, hash),
      keys().publicKey,
      Buffer.from(signatureB64, 'base64')
    );
  } catch {
    return false;
  }
}

/** Human-friendly unique ID, e.g. DOC-7F3A91C2B4 */
const newDocId = () => 'DOC-' + crypto.randomBytes(5).toString('hex').toUpperCase();

module.exports = { sha256, signHash, verifySignature, newDocId };
