const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sendSuccess } = require('../utils/response');
const { updateMitigation } = require('../services/mitigationService');

const router = express.Router();

router.use(authenticate);

router.post(
  '/:id/mitigations',
  authorizeRoles('developer', 'security_engineer', 'security_architect'),
  asyncHandler(async (req, res) => {
    const finding = updateMitigation(req.params.id, req.user, req.body);
    sendSuccess(res, { finding }, 'Mitigation updated');
  })
);

module.exports = router;
