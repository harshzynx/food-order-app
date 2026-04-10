const crypto = require('crypto');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default_dev_encryption_key_32_bytes!';
const IV_LENGTH = 16;
const KEY = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest();

exports.encryptData = (value) => {
  if (!value) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  let encrypted = cipher.update(value, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const authTag = cipher.getAuthTag().toString('base64');
  return `${iv.toString('base64')}:${authTag}:${encrypted}`;
};

exports.decryptData = (encryptedValue) => {
  if (!encryptedValue) return '';
  const [ivBase64, authTagBase64, encrypted] = encryptedValue.split(':');
  if (!ivBase64 || !authTagBase64 || !encrypted) return '';
  const iv = Buffer.from(ivBase64, 'base64');
  const authTag = Buffer.from(authTagBase64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};
