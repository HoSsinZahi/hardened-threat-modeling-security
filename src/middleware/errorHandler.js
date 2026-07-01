const { AppError } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.expose === false ? 'Internal Server Error' : err.message || 'Internal Server Error';
  const payload = {
    code: err.code || 'INTERNAL_SERVER_ERROR'
  };
  if (err.details !== undefined) {
    payload.details = err.details;
  }
  if (!(err instanceof AppError) && statusCode === 500) {
    payload.details = undefined;
  }
  res.status(statusCode).json({
    success: false,
    data: null,
    error: payload,
    message
  });
}

module.exports = { errorHandler };
