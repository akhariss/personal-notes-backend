/**
 * ====================================================
 * TEST SETUP & UTILITIES
 * ====================================================
 * Helper functions dan setup untuk testing.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../src/config/db');

/**
 * Generate JWT token untuk testing
 */
const generateTestToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

/**
 * Create test user
 */
const createTestUser = async (email = 'test@example.com', password = 'test123', name = 'Test User') => {
  const passwordHash = await bcrypt.hash(password, 10);
  
  const result = await query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
     RETURNING id, email, name, created_at`,
    [email, passwordHash, name]
  );

  const user = result.rows[0];
  const token = generateTestToken(user.id);

  return { user, token, password };
};

/**
 * Clean up test data
 */
const cleanupTestData = async () => {
  // Delete in correct order (respecting foreign keys)
  await query('DELETE FROM note_tags');
  await query('DELETE FROM notes');
  await query('DELETE FROM tags');
  await query('DELETE FROM users');
};

/**
 * Create test note
 */
const createTestNote = async (userId, title = 'Test Note', content = 'Test content') => {
  const result = await query(
    `INSERT INTO notes (user_id, title, content)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, title, content, is_pinned, is_archived, created_at, updated_at`,
    [userId, title, content]
  );

  return result.rows[0];
};

/**
 * Create test tag
 */
const createTestTag = async (userId, name = 'Test Tag') => {
  const result = await query(
    `INSERT INTO tags (user_id, name)
     VALUES ($1, $2)
     ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id, user_id, name, created_at`,
    [userId, name]
  );

  return result.rows[0];
};

module.exports = {
  generateTestToken,
  createTestUser,
  cleanupTestData,
  createTestNote,
  createTestTag
};
