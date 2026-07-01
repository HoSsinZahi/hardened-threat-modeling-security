const { createModel } = require('../../src/services/modelService');
const { generateFindings } = require('../../src/services/analysisService');
const { updateMitigation } = require('../../src/services/mitigationService');
const { seedUsers, sampleModel } = require('../helpers');
const { ValidationError } = require('../../src/utils/errors');
const { listAuditEvents } = require('../../src/services/auditService');

describe('mitigation service', () => {
  test('mitigation update works', () => {
    const users = seedUsers();
    const model = createModel(sampleModel(), { id: users.engineer.id, role: users.engineer.role });
    const { findings } = generateFindings(model.id, { id: users.engineer.id, role: users.engineer.role });
    const updated = updateMitigation(findings[0].id, { id: users.developer.id, role: 'developer' }, { status: 'in_progress', notes: 'Started' });
    expect(updated.mitigation.status).toBe('in_progress');
    expect(updated.mitigation.notes).toBe('Started');
  });

  test('invalid mitigation transition rejected', () => {
    const users = seedUsers();
    const model = createModel(sampleModel(), { id: users.engineer.id, role: users.engineer.role });
    const { findings } = generateFindings(model.id, { id: users.engineer.id, role: users.engineer.role });
    expect(() =>
      updateMitigation(findings[0].id, { id: users.developer.id, role: 'developer' }, { status: 'verified' })
    ).toThrow(ValidationError);
  });

  test('audit logs are created', () => {
    const users = seedUsers();
    const model = createModel(sampleModel(), { id: users.engineer.id, role: users.engineer.role });
    const { findings } = generateFindings(model.id, { id: users.engineer.id, role: users.engineer.role });
    updateMitigation(findings[0].id, { id: users.developer.id, role: 'developer' }, { status: 'in_progress' });
    expect(listAuditEvents().some((event) => event.type === 'mitigation_updated')).toBe(true);
  });
});
