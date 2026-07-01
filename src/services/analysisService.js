const { createId } = require('../utils/id');
const { getModel, persistModel } = require('./modelService');
const { validateControls } = require('./controlService');
const { recordAuditEvent } = require('./auditService');
const { database } = require('../storage/database');

const strideMap = [
  {
    type: 'STRIDE',
    category: 'Spoofing',
    title: 'Credential replay may impersonate a trusted actor',
    affectedAsset: 'authentication boundary',
    attackScenario: 'An attacker reuses captured credentials or session material to access protected actions.',
    likelihood: 4,
    impact: 4,
    recommendedControls: ['strong_authentication', 'audit_logging', 'rbac']
  },
  {
    type: 'STRIDE',
    category: 'Tampering',
    title: 'Unauthorized request tampering can alter model data',
    affectedAsset: 'threat model records',
    attackScenario: 'A malicious user modifies request payloads to corrupt model content or findings.',
    likelihood: 3,
    impact: 4,
    recommendedControls: ['input_validation', 'output_encoding', 'least_privilege']
  },
  {
    type: 'STRIDE',
    category: 'Repudiation',
    title: 'Insufficient logging can prevent action attribution',
    affectedAsset: 'audit trail',
    attackScenario: 'An attacker performs actions and denies involvement when logs are incomplete.',
    likelihood: 3,
    impact: 3,
    recommendedControls: ['audit_logging', 'monitoring_and_alerting']
  },
  {
    type: 'STRIDE',
    category: 'Information Disclosure',
    title: 'Sensitive configuration can leak through weak controls',
    affectedAsset: 'deployment assumptions',
    attackScenario: 'Exposed configuration or secrets reveal internal topology and trust boundaries.',
    likelihood: 4,
    impact: 3,
    recommendedControls: ['secrets_management', 'encryption_at_rest', 'secure_headers']
  },
  {
    type: 'STRIDE',
    category: 'Denial of Service',
    title: 'Rate limits may be bypassed under burst traffic',
    affectedAsset: 'API availability',
    attackScenario: 'Automated requests overwhelm the service and impact security review operations.',
    likelihood: 3,
    impact: 4,
    recommendedControls: ['rate_limiting', 'monitoring_and_alerting']
  },
  {
    type: 'STRIDE',
    category: 'Elevation of Privilege',
    title: 'Privilege escalation may expose approval workflows',
    affectedAsset: 'authorization boundary',
    attackScenario: 'An attacker attempts to use low-privilege access to gain approval or verification powers.',
    likelihood: 3,
    impact: 5,
    recommendedControls: ['rbac', 'least_privilege', 'strong_authentication']
  }
];

const abuseCases = [
  {
    type: 'ABUSE_CASE',
    category: 'credential stuffing',
    title: 'Credential stuffing against login endpoints',
    affectedAsset: 'authentication boundary',
    attackScenario: 'Automated password reuse attacks target the login flow.',
    likelihood: 4,
    impact: 4,
    recommendedControls: ['strong_authentication', 'rate_limiting', 'monitoring_and_alerting']
  },
  {
    type: 'ABUSE_CASE',
    category: 'privilege escalation',
    title: 'Role escalation through weak authorization checks',
    affectedAsset: 'authorization boundary',
    attackScenario: 'A user tampers with requests to gain elevated permissions.',
    likelihood: 3,
    impact: 5,
    recommendedControls: ['rbac', 'least_privilege', 'audit_logging']
  },
  {
    type: 'ABUSE_CASE',
    category: 'token theft',
    title: 'Session or JWT theft from exposed clients',
    affectedAsset: 'token store',
    attackScenario: 'A stolen token is replayed to access privileged operations.',
    likelihood: 4,
    impact: 4,
    recommendedControls: ['encryption_in_transit', 'secure_headers', 'audit_logging']
  },
  {
    type: 'ABUSE_CASE',
    category: 'insecure direct object reference',
    title: 'Object reference abuse across model records',
    affectedAsset: 'model records',
    attackScenario: "An attacker enumerates identifiers to access other users' records.",
    likelihood: 4,
    impact: 4,
    recommendedControls: ['rbac', 'input_validation', 'least_privilege']
  },
  {
    type: 'ABUSE_CASE',
    category: 'data exfiltration',
    title: 'Bulk export of sensitive analysis data',
    affectedAsset: 'report data',
    attackScenario: 'A user downloads or scrapes too much sensitive information from summaries.',
    likelihood: 3,
    impact: 4,
    recommendedControls: ['output_encoding', 'monitoring_and_alerting', 'encryption_at_rest']
  },
  {
    type: 'ABUSE_CASE',
    category: 'log tampering',
    title: 'Audit log manipulation to hide malicious activity',
    affectedAsset: 'audit trail',
    attackScenario: 'An attacker attempts to alter or suppress security events.',
    likelihood: 3,
    impact: 4,
    recommendedControls: ['audit_logging', 'monitoring_and_alerting', 'least_privilege']
  }
];

function computeSeverity(score) {
  if (score <= 3) {
    return 'low';
  }
  if (score <= 8) {
    return 'medium';
  }
  if (score <= 15) {
    return 'high';
  }
  return 'critical';
}

function buildFinding(template, model, index) {
  const score = template.likelihood * template.impact;
  const finding = {
    id: createId('finding'),
    modelId: model.id,
    type: template.type,
    category: template.category,
    title: template.title,
    affectedAsset: template.affectedAsset,
    attackScenario: template.attackScenario,
    likelihood: template.likelihood,
    impact: template.impact,
    score,
    severity: computeSeverity(score),
    recommendedControls: template.recommendedControls.slice(),
    mitigation: {
      status: 'planned',
      notes: '',
      verifiedBy: null,
      history: [
        {
          status: 'planned',
          notes: '',
          updatedBy: model.createdBy,
          timestamp: new Date().toISOString()
        }
      ]
    },
    order: index
  };
  database.findings.set(finding.id, finding);
  return finding;
}

function generateFindings(modelId, actor) {
  const model = getModel(modelId);
  const combined = [...strideMap, ...abuseCases];
  const findings = combined.map((template, index) => buildFinding(template, model, index + 1));
  model.findings = findings.map((finding) => finding.id);
  persistModel(model);
  const controlValidation = validateControls(model);
  model.controlValidation = controlValidation;
  persistModel(model);
  recordAuditEvent('threats_generated', actor, { targetId: model.id, findingsCount: findings.length });
  recordAuditEvent('controls_validated', actor, { targetId: model.id, missingControls: controlValidation.missingControls });
  return {
    model,
    findings,
    controlValidation
  };
}

function summarizeFindings(modelId) {
  const model = getModel(modelId);
  return model.findings.map((findingId) => database.findings.get(findingId)).filter(Boolean);
}

module.exports = {
  generateFindings,
  summarizeFindings,
  computeSeverity
};
