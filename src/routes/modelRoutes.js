const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sendSuccess } = require('../utils/response');
const { createModel, listModels, getModel } = require('../services/modelService');
const { generateFindings } = require('../services/analysisService');
const { evaluateGate } = require('../services/gateService');
const { generateReport } = require('../services/reportService');
const { recordAuditEvent, listAuditEvents } = require('../services/auditService');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const models = listModels();
    sendSuccess(res, { models }, 'Models');
  })
);

router.post(
  '/',
  authorizeRoles('security_engineer'),
  asyncHandler(async (req, res) => {
    const model = createModel(req.body, req.user);
    sendSuccess(res, { model }, 'Model created', 201);
  })
);

router.post(
  '/:id/analyze',
  authorizeRoles('security_engineer'),
  asyncHandler(async (req, res) => {
    const result = generateFindings(req.params.id, req.user);
    recordAuditEvent('report_generated', req.user, { targetId: result.model.id, kind: 'analysis' });
    sendSuccess(res, result, 'Analysis complete');
  })
);

router.post(
  '/:id/gates',
  authorizeRoles('security_architect'),
  asyncHandler(async (req, res) => {
    const gate = evaluateGate(req.params.id, req.user, req.body);
    sendSuccess(res, { gate }, 'Gate evaluated');
  })
);

router.get(
  '/:id/report',
  asyncHandler(async (req, res) => {
    const report = generateReport(req.params.id);
    recordAuditEvent('report_generated', req.user, { targetId: req.params.id, kind: 'final' });
    sendSuccess(res, { report }, 'Report generated');
  })
);

module.exports = router;
