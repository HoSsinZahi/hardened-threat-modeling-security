const { database } = require('../storage/database');
const { ForbiddenError, NotFoundError, ValidationError } = require('../utils/errors');
const { recordAuditEvent } = require('./auditService');

const allowedTransitions = {
  planned: ['in_progress'],
  in_progress: ['implemented'],
  implemented: ['verified'],
  verified: []
};

function updateMitigation(findingId, actor, input = {}) {
  const finding = database.findings.get(findingId);
  if (!finding) {
    throw new NotFoundError('Finding not found');
  }
  const nextStatus = String(input.status || '').trim();
  const note = String(input.notes || '').trim();
  if (!allowedTransitions[finding.mitigation.status].includes(nextStatus)) {
    throw new ValidationError('Invalid mitigation transition', {
      currentStatus: finding.mitigation.status,
      nextStatus
    });
  }
  if (nextStatus === 'verified' && actor.role !== 'security_architect' && actor.role !== 'admin') {
    throw new ForbiddenError('Only security architects can verify mitigations');
  }
  if (nextStatus !== 'verified' && actor.role === 'viewer') {
    throw new ForbiddenError('Forbidden');
  }
  finding.mitigation.status = nextStatus;
  finding.mitigation.notes = note || finding.mitigation.notes;
  finding.mitigation.verifiedBy = nextStatus === 'verified' ? actor.id : finding.mitigation.verifiedBy;
  finding.mitigation.history.push({
    status: nextStatus,
    notes: note,
    updatedBy: actor.id,
    timestamp: new Date().toISOString()
  });
  recordAuditEvent(nextStatus === 'verified' ? 'mitigation_verified' : 'mitigation_updated', actor, {
    targetId: finding.id,
    status: nextStatus
  });
  return finding;
}

function getMitigationSummary(modelId) {
  const findings = Array.from(database.findings.values()).filter((finding) => finding.modelId === modelId);
  const counts = {
    planned: 0,
    in_progress: 0,
    implemented: 0,
    verified: 0
  };
  findings.forEach((finding) => {
    counts[finding.mitigation.status] += 1;
  });
  return counts;
}

module.exports = {
  updateMitigation,
  getMitigationSummary
};
