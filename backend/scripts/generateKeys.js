// Generates a 2048-bit RSA key pair and prints .env-ready base64 values.
const crypto = require('crypto');

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

const b64 = (s) => Buffer.from(s).toString('base64');
console.log('\nCopy these two lines into backend/.env (keep the private key secret!):\n');
console.log(`RSA_PRIVATE_KEY_B64=${b64(privateKey)}`);
console.log(`RSA_PUBLIC_KEY_B64=${b64(publicKey)}\n`);
