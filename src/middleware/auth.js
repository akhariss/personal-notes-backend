/**
 * ====================================================
 * JWT AUTHENTICATION MIDDLEWARE
 * ====================================================
 * Middleware untuk memverifikasi JWT token dan melindungi routes.
 * Menambahkan user data ke req.user jika token valid.
 */

const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');
const { query } = require('../config/db');

/**
 * Middleware untuk autentikasi user
 * Mengecek JWT token dari header Authorization
 */
const authenticate = async (req, res, next) => {
  try {
    // 1. Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('You are not logged in. Please login to access this resource', 401));
    }

    // 2. Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return next(new AppError('Your token has expired. Please login again', 401));
      }
      return next(new AppError('Invalid token. Please login again', 401));
    }

    // 3. Check if user still exists
    const result = await query(
      'SELECT id, email, name, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User no longer exists', 401));
    }

    // 4. Grant access - attach user to request
    req.user = result.rows[0];
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication - tidak throw error jika tidak ada token
 * Berguna untuk endpoints yang bisa diakses public tapi ada fitur tambahan untuk logged in user
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      'SELECT id, email, name, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length > 0) {
      req.user = result.rows[0];
    }

    next();
  } catch (error) {
    // Ignore errors for optional auth
    next();
  }
};

module.exports = { authenticate, optionalAuth };
