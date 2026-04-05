// Standard API error class
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || "ERROR";
    this.isOperational = true;
  }
}

// Consistent success response shape
const sendSuccess = (res, data, statusCode = 200, meta = {}) => {
  res.status(statusCode).json({
    success: true,
    ...meta,
    data,
  });
};

// Consistent error response shape
const sendError = (res, message, statusCode = 400, code = "BAD_REQUEST") => {
  res.status(statusCode).json({
    success: false,
    code,
    message,
  });
};

// Global error handler middleware
const globalErrorHandler = (err, req, res, next) => {
  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendError(res, messages.join(", "), 400, "VALIDATION_ERROR");
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, `${field} already exists`, 409, "DUPLICATE_ERROR");
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return sendError(res, "Invalid token", 401, "INVALID_TOKEN");
  }
  if (err.name === "TokenExpiredError") {
    return sendError(res, "Token expired", 401, "TOKEN_EXPIRED");
  }

  // Operational errors we threw ourselves
  if (err.isOperational) {
    return sendError(res, err.message, err.statusCode, err.code);
  }

  // unknown error happened
  console.error("something went wrong:", err);
  return sendError(res, "Internal server error", 500, "INTERNAL_ERROR");
};

module.exports = { AppError, sendSuccess, sendError, globalErrorHandler };