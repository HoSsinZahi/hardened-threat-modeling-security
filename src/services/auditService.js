const { database } = require('../storage/database');
const { createId } = require('../utils/id');

function recordAuditEvent(type, actor, metadata = {}) {
  const event = {
    id: createId('audit'),
    type,
    actorId: actor ? actor.id : null,
    actorRole: actor ? actor.role : null,
    targetId: metadata.targetId || null,
    metadata,
    timestamp: new Date().toISOString()
  };
  database.auditEvents.push(event);
  return event;
}

function listAuditEvents() {
  return database.auditEvents.slice();
}

module.exports = {
  recordAuditEvent,
  listAuditEvents
};
