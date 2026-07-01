const { requiredControls } = require('../config/constants');

function normalizeControlList(controls) {
  if (!Array.isArray(controls)) {
    return [];
  }
  return controls.map((control) => String(control).trim().toLowerCase()).filter(Boolean);
}

function validateControls(model) {
  const enabled = normalizeControlList(model.securityControls);
  const enabledSet = new Set(enabled);
  const missing = requiredControls.filter((control) => !enabledSet.has(control));
  const recommendations = missing.map((control) => ({
    control,
    recommendation: `Enable ${control.replace(/_/g, ' ')}`
  }));
  return {
    enabledControls: requiredControls.filter((control) => enabledSet.has(control)),
    missingControls: missing,
    recommendations
  };
}

module.exports = {
  validateControls,
  normalizeControlList
};
