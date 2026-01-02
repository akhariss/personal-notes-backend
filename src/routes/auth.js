/**
 * ====================================================
 * AUTHENTICATION ROUTES
 * ====================================================
 * Routes untuk authentication dan user management.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator
} = require('../middleware/validators');

// Public routes
router.post('/register', registerValidator, authController.register);
router.post('/login', loginValidator, authController.login);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, updateProfileValidator, authController.updateProfile);
router.put('/password', authenticate, changePasswordValidator, authController.changePassword);

module.exports = router;
