const { getModel, persistModel } = require('./modelService');
const { summarizeFindings } = require('./analysisService');
const { gateRequiredControls } = require('../config/constants');
const { recordAuditEvent } = require('./auditService');

function evaluateGate(modelId, actor, input = {}) {
  const model = getModel(modelId);
  const findings = summarizeFindings(modelId);
  const controlValidation = model.controlValidation || { missingControls: [] };
  const criticalUnmitigated = findings.filter((finding) => finding.severity === 'critical' && finding.mitigation.status !== 'verified');
  const highOrMediumUnmitigated = findings.filter(
    (finding) => (finding.severity === 'high' || finding.severity === 'medium') && finding.mitigation.status !== 'verified'
  );
  const missingRequired = gateRequiredControls.filter((control) => !model.securityControls.includes(control));
  const reviewerApprovalPresent = Boolean(input.reviewerApproval);
  const reasons = [];
  const remediationSteps = [];

  if (criticalUnmitigated.length > 0) {
    reasons.push('Critical findings remain unmitigated');
    remediationSteps.push('Mitigate and verify all critical findings');
  }
  if (missingRequired.length > 0) {
    reasons.push('Required controls are missing');
    remediationSteps.push('Enable the required hardening controls');
  }
  if (!reviewerApprovalPresent) {
    reasons.push('Reviewer approval is missing');
    remediationSteps.push('Obtain security architect approval');
  }
  if (!model.securityControls.includes('audit_logging')) {
    reasons.push('Audit logging is missing');
    remediationSteps.push('Enable audit logging');
  }
  if (!model.securityControls.includes('encryption_in_transit')) {
    reasons.push('Encryption in transit is missing');
    remediationSteps.push('Enable encryption in transit');
  }
  if (!model.securityControls.includes('rbac')) {
    reasons.push('RBAC is missing');
    remediationSteps.push('Enable RBAC');
  }

  let status = 'passed';
  if (criticalUnmitigated.length > 0 || missingRequired.length > 0 || !reviewerApprovalPresent) {
    status = 'failed';
  } else if (highOrMediumUnmitigated.length > 0 || controlValidation.missingControls.length > 0) {
    status = 'warning';
  }

  const gate = {
    id: `gate_${Date.now()}`,
    status,
    reasons,
    remediationSteps,
    reviewerApproval: reviewerApprovalPresent,
    reviewerName: input.reviewerName || null,
    checkedAt: new Date().toISOString()
  };
  model.gateEvaluations.push(gate);
  persistModel(model);
  recordAuditEvent('hardening_gate_checked', actor, { targetId: model.id, status, reasons });
  return gate;
}

module.exports = {
  evaluateGate
};
