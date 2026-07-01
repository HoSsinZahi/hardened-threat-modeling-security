const { createModel } = require('../../src/services/modelService');
const { generateFindings } = require('../../src/services/analysisService');
const { validateControls } = require('../../src/services/controlService');
const { seedUsers, sampleModel } = require('../helpers');

describe('analysis service', () => {
  test('STRIDE threats generated', () => {
    const actor = seedUsers().engineer;
    const model = createModel(sampleModel(), { id: actor.id, role: actor.role });
    const { findings } = generateFindings(model.id, { id: actor.id, role: actor.role });
    expect(findings.filter((finding) => finding.type === 'STRIDE')).toHaveLength(6);
  });

  test('abuse cases generated', () => {
    const actor = seedUsers().engineer;
    const model = createModel(sampleModel(), { id: actor.id, role: actor.role });
    const { findings } = generateFindings(model.id, { id: actor.id, role: actor.role });
    expect(findings.filter((finding) => finding.type === 'ABUSE_CASE')).toHaveLength(6);
  });

  test('control validation detects missing controls', () => {
    const validation = validateControls({
      securityControls: ['strong_authentication', 'rbac']
    });
    expect(validation.missingControls.length).toBeGreaterThan(0);
    expect(validation.enabledControls).toEqual(expect.arrayContaining(['strong_authentication', 'rbac']));
  });
});
