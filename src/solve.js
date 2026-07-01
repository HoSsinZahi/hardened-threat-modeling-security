const { resetDatabase, database } = require('./storage/database');
const { registerUser, loginUser, verifyJwt } = require('./services/authService');
const { createModel } = require('./services/modelService');
const { generateFindings } = require('./services/analysisService');
const { updateMitigation } = require('./services/mitigationService');
const { evaluateGate } = require('./services/gateService');
const { generateReport } = require('./services/reportService');
const { listAuditEvents } = require('./services/auditService');

function solve() {
  resetDatabase();

  const admin = registerUser({ email: 'admin@example.com', password: 'AdminStrong!123', role: 'admin' });
  const architect = registerUser({ email: 'architect@example.com', password: 'ArchitectStrong!123', role: 'security_architect' });
  registerUser({ email: 'developer@example.com', password: 'DeveloperStrong!123', role: 'developer' });
  registerUser({ email: 'viewer@example.com', password: 'ViewerStrong!123', role: 'viewer' });
  const engineer = registerUser({ email: 'engineer@example.com', password: 'EngineerStrong!123', role: 'security_engineer' });

  const session = loginUser({ email: 'engineer@example.com', password: 'EngineerStrong!123' });
  const verified = verifyJwt(session.token);

  const model = createModel(
    {
      modelName: 'Payments Threat Model',
      applicationName: 'Threat Model Platform',
      environment: 'production',
      assets: ['JWTs', 'Audit logs', 'Customer records'],
      actors: ['engineer', 'developer', 'architect'],
      dataFlows: ['Login flow', 'Model creation flow', 'Mitigation update flow'],
      trustBoundaries: ['Internet', 'API boundary', 'Admin boundary'],
      technologies: ['Node.js', 'Express', 'JWT', 'bcryptjs'],
      securityControls: [
        'strong_authentication',
        'rbac',
        'input_validation',
        'output_encoding',
        'secure_headers',
        'rate_limiting',
        'encryption_at_rest',
        'encryption_in_transit',
        'audit_logging',
        'secrets_management',
        'dependency_scanning',
        'least_privilege',
        'monitoring_and_alerting'
      ],
      deploymentAssumptions: ['TLS is enforced', 'Secrets are managed', 'Logs are retained']
    },
    verified
  );

  const analysis = generateFindings(model.id, verified);
  analysis.findings.forEach((finding) => {
    updateMitigation(finding.id, { id: engineer.id, role: 'developer' }, { status: 'in_progress', notes: 'Triage started' });
    updateMitigation(finding.id, { id: engineer.id, role: 'security_engineer' }, { status: 'implemented', notes: 'Controls added' });
    updateMitigation(finding.id, { id: architect.id, role: 'security_architect' }, { status: 'verified', notes: 'Verified' });
  });
  const gate = evaluateGate(model.id, { id: architect.id, role: 'security_architect' }, {
    reviewerApproval: true,
    reviewerName: 'security_architect'
  });
  const report = generateReport(model.id);
  const result = {
    success: true,
    gateStatus: gate.status,
    findingsCount: analysis.findings.length,
    missingControls: analysis.controlValidation.missingControls,
    reportSummary: {
      modelName: report.modelName,
      applicationName: report.applicationName,
      environment: report.environment,
      totalFindings: report.totalFindings,
      gateStatus: report.gateStatus
    },
    auditEventsCount: listAuditEvents().length,
    usersCreated: [admin, architect, engineer]
  };

  return result;
}

if (require.main === module) {
  const output = solve();
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
}

module.exports = { solve };
