const { ValidationError } = require('./errors');

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateStrongPassword(password) {
  if (typeof password !== 'string') {
    return false;
  }
  const lengthOk = password.length >= 12;
  const upperOk = /[A-Z]/.test(password);
  const lowerOk = /[a-z]/.test(password);
  const digitOk = /\d/.test(password);
  const specialOk = /[^A-Za-z0-9]/.test(password);
  return lengthOk && upperOk && lowerOk && digitOk && specialOk;
}

function normalizeString(value) {
  return String(value || '').trim();
}

function normalizeStringArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }
  return values.map(normalizeString).filter(Boolean);
}

function ensureObject(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError(`${name} must be an object`);
  }
}

function ensureRequiredFields(payload, fields) {
  const missing = fields.filter((field) => {
    const value = payload[field];
    if (Array.isArray(value)) {
      return value.length === 0;
    }
    return value === undefined || value === null || String(value).trim() === '';
  });
  if (missing.length > 0) {
    throw new ValidationError('Missing required fields', { missing });
  }
}

function ensureMaxSize(payload, maxBytes) {
  const size = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  if (size > maxBytes) {
    throw new ValidationError('Payload too large', { maxBytes, size });
  }
}

module.exports = {
  isEmail,
  validateStrongPassword,
  normalizeString,
  normalizeStringArray,
  ensureObject,
  ensureRequiredFields,
  ensureMaxSize
};
