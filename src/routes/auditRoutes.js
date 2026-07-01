const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sendSuccess } = require('../utils/response');
const { listAuditEvents } = require('../services/auditService');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  authorizeRoles('security_architect', 'security_engineer'),
  asyncHandler(async (req, res) => {
    const events = listAuditEvents();
    sendSuccess(res, { events }, 'Audit trail');
  })
);

module.exports = router;
