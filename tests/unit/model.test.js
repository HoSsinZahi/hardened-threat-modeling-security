const { createModel, normalizeModelInput } = require('../../src/services/modelService');
const { sampleModel, seedUsers } = require('../helpers');

describe('model service', () => {
  test('model validation works', () => {
    seedUsers();
    expect(() => createModel(sampleModel({ assets: [] }), { id: 'u', role: 'security_engineer' })).toThrow();
  });

  test('model fingerprint generated', () => {
    const actor = seedUsers().engineer;
    const model = createModel(sampleModel(), { id: actor.id, role: actor.role });
    expect(model.fingerprint).toMatch(/^[a-f0-9]{64}$/);
  });

  test('model input is normalized', () => {
    const normalized = normalizeModelInput(
      sampleModel({
        modelName: '  Demo  ',
        environment: ' Production ',
        assets: [' a ', 'b']
      })
    );
    expect(normalized.modelName).toBe('Demo');
    expect(normalized.environment).toBe('production');
    expect(normalized.assets).toEqual(['a', 'b']);
  });
});
