module.exports = {
  roles: ['admin', 'security_architect', 'security_engineer', 'developer', 'viewer'],
  requiredControls: [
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
  gateRequiredControls: [
    'strong_authentication',
    'rbac',
    'audit_logging',
    'encryption_in_transit'
  ]
};
