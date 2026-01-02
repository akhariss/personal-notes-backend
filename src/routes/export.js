/**
 * ====================================================
 * EXPORT ROUTES
 * ====================================================
 * Routes untuk export data (CSV, JSON).
 */

const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');
const { authenticate } = require('../middleware/auth');

// All export routes require authentication
router.use(authenticate);

// Export routes
router.get('/notes/csv', exportController.exportNotesToCSV);
router.get('/tags/csv', exportController.exportTagsToCSV);
router.get('/backup/json', exportController.exportToJSON);

module.exports = router;
