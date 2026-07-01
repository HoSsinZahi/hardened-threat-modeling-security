const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./middleware/errorHandler');
const { sendSuccess } = require('./utils/response');
const authRoutes = require('./routes/authRoutes');
const modelRoutes = require('./routes/modelRoutes');
const findingRoutes = require('./routes/findingRoutes');
const auditRoutes = require('./routes/auditRoutes');

function createApp() {
  const app = express();
  app.use(helmet());
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250 }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/health', (req, res) => {
    sendSuccess(res, { status: 'ok' }, 'Healthy');
  });

  app.use('/auth', authRoutes);
  app.use('/models', modelRoutes);
  app.use('/findings', findingRoutes);
  app.use('/audit', auditRoutes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      data: null,
      error: { code: 'NOT_FOUND' },
      message: 'Not found'
    });
  });

  app.use(errorHandler);
  return app;
}

module.exports = createApp;
