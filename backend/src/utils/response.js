function sendSuccess(res, { statusCode = 200, message = "OK", data = null } = {}) {
  const payload = {
    success: true,
    message,
  };

  if (data !== null) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
};
