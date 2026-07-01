const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { registerUser, loginUser } = require('../services/authService');

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const user = registerUser(req.body);
    sendSuccess(res, { user }, 'Registered', 201);
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const session = loginUser(req.body);
    sendSuccess(res, session, 'Logged in');
  })
);

module.exports = router;
