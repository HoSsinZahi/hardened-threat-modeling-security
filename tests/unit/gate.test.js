const { createModel } = require('../../src/services/modelService');
const { evaluateGate } = require('../../src/services/gateService');
const { seedUsers, sampleModel } = require('../helpers');

describe('gate service', () => {
  test('hardening gate fails on missing controls', () => {
    const actor = seedUsers().engineer;
    const model = createModel(sampleModel({ securityControls: ['strong_authentication', 'rbac'] }), {
      id: actor.id,
      role: actor.role
    });
    const gate = evaluateGate(model.id, { id: actor.id, role: 'security_architect' }, { reviewerApproval: true });
    expect(gate.status).toBe('failed');
    expect(gate.reasons).toContain('Required controls are missing');
  });

  test('hardening gate passes when controls and approval exist', () => {
    const actor = seedUsers().engineer;
    const model = createModel(sampleModel(), { id: actor.id, role: actor.role });
    const gate = evaluateGate(model.id, { id: actor.id, role: 'security_architect' }, { reviewerApproval: true });
    expect(gate.status).toBe('passed');
  });
});
