const request = require('supertest');
const createApp = require('../src/app');
const { registerUser, loginUser } = require('../src/services/authService');

function makeApp() {
  return createApp();
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

function seedUsers() {
  const admin = registerUser({ email: 'admin@example.com', password: 'AdminStrong!123', role: 'admin' });
  const architect = registerUser({ email: 'architect@example.com', password: 'ArchitectStrong!123', role: 'security_architect' });
  const engineer = registerUser({ email: 'engineer@example.com', password: 'EngineerStrong!123', role: 'security_engineer' });
  const developer = registerUser({ email: 'developer@example.com', password: 'DeveloperStrong!123', role: 'developer' });
  const viewer = registerUser({ email: 'viewer@example.com', password: 'ViewerStrong!123', role: 'viewer' });
  return { admin, architect, engineer, developer, viewer };
}

function login(roleEmail, password) {
  return loginUser({ email: roleEmail, password });
}

function sampleModel(overrides = {}) {
  return {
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
    deploymentAssumptions: ['TLS is enforced', 'Secrets are managed', 'Logs are retained'],
    ...overrides
  };
}

module.exports = {
  request,
  makeApp,
  authHeader,
  seedUsers,
  login,
  sampleModel
};
