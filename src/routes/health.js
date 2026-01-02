/**
 * ====================================================
 * HEALTH CHECK ROUTE
 * ====================================================
 * Endpoint untuk mengecek status server dan database.
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/db');

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    // Test database connection
    await query('SELECT 1');

    const uptime = process.uptime();

    res.json({
      success: true,
      data: {
        status: 'healthy',
        database: 'connected',
        uptime: parseFloat(uptime.toFixed(2)),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      data: {
        status: 'unhealthy',
        database: 'disconnected',
        timestamp: new Date().toISOString()
      }
    });
  }
});

module.exports = router;
