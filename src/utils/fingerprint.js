const crypto = require('crypto');

function createFingerprint(model) {
  const normalized = JSON.stringify(model);
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

module.exports = { createFingerprint };
