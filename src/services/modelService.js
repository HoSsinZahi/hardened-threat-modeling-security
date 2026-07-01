const { database } = require('../storage/database');
const { createId } = require('../utils/id');
const {
  ensureObject,
  ensureRequiredFields,
  ensureMaxSize,
  normalizeString,
  normalizeStringArray
} = require('../utils/validators');
const { ValidationError, NotFoundError } = require('../utils/errors');
const { createFingerprint } = require('../utils/fingerprint');
const { recordAuditEvent } = require('./auditService');
const { normalizeControlList } = require('./controlService');

const requiredModelFields = [
  'modelName',
  'applicationName',
  'environment',
  'assets',
  'actors',
  'dataFlows',
  'trustBoundaries',
  'technologies',
  'securityControls',
  'deploymentAssumptions'
];

function normalizeModelInput(input) {
  ensureObject(input, 'model');
  ensureMaxSize(input, 64000);
  ensureRequiredFields(input, requiredModelFields);
  const model = {
    modelName: normalizeString(input.modelName),
    applicationName: normalizeString(input.applicationName),
    environment: normalizeString(input.environment).toLowerCase(),
    assets: normalizeStringArray(input.assets),
    actors: normalizeStringArray(input.actors),
    dataFlows: normalizeStringArray(input.dataFlows),
    trustBoundaries: normalizeStringArray(input.trustBoundaries),
    technologies: normalizeStringArray(input.technologies),
    securityControls: normalizeControlList(input.securityControls),
    deploymentAssumptions: normalizeStringArray(input.deploymentAssumptions)
  };
  if (!model.modelName || !model.applicationName || !model.environment) {
    throw new ValidationError('Model fields cannot be empty');
  }
  if (
    !model.assets.length ||
    !model.actors.length ||
    !model.dataFlows.length ||
    !model.trustBoundaries.length ||
    !model.technologies.length ||
    !model.securityControls.length ||
    !model.deploymentAssumptions.length
  ) {
    throw new ValidationError('Model arrays cannot be empty');
  }
  return model;
}

function createModel(input, actor) {
  const modelData = normalizeModelInput(input);
  const model = {
    id: createId('model'),
    ...modelData,
    createdBy: actor ? actor.id : null,
    createdByRole: actor ? actor.role : null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fingerprint: null,
    findings: [],
    controlValidation: null,
    gateEvaluations: []
  };
  model.fingerprint = createFingerprint({
    modelName: model.modelName,
    applicationName: model.applicationName,
    environment: model.environment,
    assets: model.assets,
    actors: model.actors,
    dataFlows: model.dataFlows,
    trustBoundaries: model.trustBoundaries,
    technologies: model.technologies,
    securityControls: model.securityControls,
    deploymentAssumptions: model.deploymentAssumptions
  });
  database.models.set(model.id, model);
  recordAuditEvent('model_created', actor, { targetId: model.id, modelName: model.modelName });
  return model;
}

function listModels() {
  return Array.from(database.models.values()).map((model) => ({
    id: model.id,
    modelName: model.modelName,
    applicationName: model.applicationName,
    environment: model.environment,
    fingerprint: model.fingerprint,
    findingsCount: model.findings.length,
    gateStatus: model.gateEvaluations[model.gateEvaluations.length - 1]?.status || 'not_evaluated'
  }));
}

function getModel(id) {
  const model = database.models.get(id);
  if (!model) {
    throw new NotFoundError('Model not found');
  }
  return model;
}

function persistModel(model) {
  model.updatedAt = new Date().toISOString();
  database.models.set(model.id, model);
  return model;
}

module.exports = {
  createModel,
  listModels,
  getModel,
  persistModel,
  normalizeModelInput
};
