/**
 * ====================================================
 * AUTHENTICATION SERVICE
 * ====================================================
 * Business logic untuk authentication dan user management.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Register new user
 */
const register = async (email, password, name) => {
  // Check if user already exists
  const existingUser = await query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError('Email already registered', 400);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create user
  const result = await query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, created_at`,
    [email, passwordHash, name]
  );

  const user = result.rows[0];

  // Generate token
  const token = generateToken(user.id);

  return { user, token };
};

/**
 * Login user
 */
const login = async (email, password) => {
  // Find user
  const result = await query(
    'SELECT id, email, password_hash, name, created_at FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = result.rows[0];

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Remove password_hash from response
  delete user.password_hash;

  // Generate token
  const token = generateToken(user.id);

  return { user, token };
};

/**
 * Get user profile
 */
const getProfile = async (userId) => {
  const result = await query(
    'SELECT id, email, name, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  return result.rows[0];
};

/**
 * Update user profile
 */
const updateProfile = async (userId, updates) => {
  const { name, email } = updates;
  const updateFields = [];
  const values = [];
  let paramCount = 1;

  if (name) {
    updateFields.push(`name = $${paramCount++}`);
    values.push(name);
  }

  if (email) {
    // Check if email already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [email, userId]
    );

    if (existingUser.rows.length > 0) {
      throw new AppError('Email already in use', 400);
    }

    updateFields.push(`email = $${paramCount++}`);
    values.push(email);
  }

  if (updateFields.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  values.push(userId);

  const result = await query(
    `UPDATE users 
     SET ${updateFields.join(', ')}
     WHERE id = $${paramCount}
     RETURNING id, email, name, created_at`,
    values
  );

  return result.rows[0];
};

/**
 * Change password
 */
const changePassword = async (userId, currentPassword, newPassword) => {
  // Get current password hash
  const result = await query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  // Update password
  await query(
    'UPDATE users SET password_hash = $1 WHERE id = $2',
    [newPasswordHash, userId]
  );

  return { message: 'Password changed successfully' };
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};
