function sendSuccess(res, data, message = 'OK', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
    message
  });
}

function sendError(res, statusCode, message, error = null) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error,
    message
  });
}

module.exports = {
  sendSuccess,
  sendError
};
