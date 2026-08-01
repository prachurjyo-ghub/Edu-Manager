const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    errors: err.errors || null,
  });

  if (statusCode >= 500) {
    console.error(err);
  }
};

module.exports = {
  errorHandler,
};
