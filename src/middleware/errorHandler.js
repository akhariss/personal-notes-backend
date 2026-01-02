/**
 * ====================================================
 * CENTRALIZED ERROR HANDLER MIDDLEWARE
 * ====================================================
 * Menangani semua error yang terjadi di aplikasi.
 * Memberikan response yang konsisten untuk semua error.
 */

// Custom AppError class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log error di development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  // PostgreSQL Errors
  if (err.code === '23505') {
    // Unique constraint violation
    const field = err.detail?.match(/Key \((.*?)\)/)?.[1] || 'field';
    error = new AppError(`${field} already exists`, 400);
  }

  if (err.code === '23503') {
    // Foreign key violation
    error = new AppError('Referenced resource not found', 404);
  }

  if (err.code === '22P02') {
    // Invalid UUID
    error = new AppError('Invalid ID format', 400);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token. Please login again', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired. Please login again', 401);
  }

  // Validation Errors (express-validator)
  if (err.array && typeof err.array === 'function') {
    const errors = err.array();
    const message = errors.map(e => e.msg).join(', ');
    error = new AppError(message, 400);
  }

  // Send error response
  res.status(error.statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = { AppError, errorHandler };
