const { getModel } = require('./modelService');
const { summarizeFindings } = require('./analysisService');
const { getMitigationSummary } = require('./mitigationService');
const { listAuditEvents } = require('./auditService');
const { requiredControls } = require('../config/constants');

function countBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function generateReport(modelId) {
  const model = getModel(modelId);
  const findings = summarizeFindings(modelId);
  const controlValidation = model.controlValidation || { missingControls: requiredControls, recommendations: [] };
  const findingsBySeverity = countBy(findings, (finding) => finding.severity);
  const findingsByCategory = countBy(findings, (finding) => finding.category);
  const gateStatus = model.gateEvaluations[model.gateEvaluations.length - 1]?.status || 'not_evaluated';
  const mitigationSummary = getMitigationSummary(modelId);
  const auditEventsCount = listAuditEvents().filter((event) => event.metadata && event.metadata.targetId === model.id).length;
  const unresolved = findings.filter((finding) => finding.mitigation.status !== 'verified');
  const productionReadinessNotes = [];

  if (gateStatus !== 'passed') {
    productionReadinessNotes.push(`Gate status is ${gateStatus}`);
  }
  if (controlValidation.missingControls.length > 0) {
    productionReadinessNotes.push('Required controls are missing');
  }
  if (unresolved.length > 0) {
    productionReadinessNotes.push('Some findings still require mitigation');
  }
  if (productionReadinessNotes.length === 0) {
    productionReadinessNotes.push('Model is ready for production consideration');
  }

  return {
    modelName: model.modelName,
    applicationName: model.applicationName,
    environment: model.environment,
    fingerprint: model.fingerprint,
    totalFindings: findings.length,
    findingsBySeverity,
    findingsByCategory,
    missingControls: controlValidation.missingControls,
    gateStatus,
    remediationPlan: findings
      .filter((finding) => finding.mitigation.status !== 'verified')
      .map((finding) => ({
        findingId: finding.id,
        title: finding.title,
        recommendedControls: finding.recommendedControls,
        mitigationStatus: finding.mitigation.status
      })),
    mitigationSummary,
    auditEventsCount,
    productionReadinessNotes,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  generateReport
};
