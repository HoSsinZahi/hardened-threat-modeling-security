const database = {
  users: new Map(),
  usersByEmail: new Map(),
  models: new Map(),
  findings: new Map(),
  auditEvents: []
};

function resetDatabase() {
  database.users.clear();
  database.usersByEmail.clear();
  database.models.clear();
  database.findings.clear();
  database.auditEvents.length = 0;
}

module.exports = {
  database,
  resetDatabase
};
