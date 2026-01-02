/**
 * ====================================================
 * PERSONAL NOTES BACKEND - EXPRESS APPLICATION
 * ====================================================
 * File ini mengkonfigurasi Express application.
 * Semua middleware dan routes didefinisikan di sini.
 * 
 * Struktur:
 * 1. Import dependencies
 * 2. Create Express app
 * 3. Apply middleware
 * 4. Mount routes
 * 5. Error handling
 * 6. Export app
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Import routes
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/note');
const tagRoutes = require('./routes/tag');
const exportRoutes = require('./routes/export');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');

// Create Express application
const app = express();

// ====================================================
// SECURITY MIDDLEWARE
// ====================================================

// Helmet - sets various HTTP headers for security
app.use(helmet());

// CORS - Cross-Origin Resource Sharing
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
app.use(cors(corsOptions));

// ====================================================
// PARSING MIDDLEWARE
// ====================================================

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ====================================================
// LOGGING MIDDLEWARE
// ====================================================

// Morgan - HTTP request logger (development mode)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Custom logger middleware
app.use(logger);

// ====================================================
// API ROUTES
// ====================================================

// Base API path
const API_PREFIX = '/api';

// Health check route
app.use(`${API_PREFIX}/health`, healthRoutes);

// Authentication routes
app.use(`${API_PREFIX}/auth`, authRoutes);

// Note routes
app.use(`${API_PREFIX}/notes`, noteRoutes);

// Tag routes
app.use(`${API_PREFIX}/tags`, tagRoutes);

// Export routes
app.use(`${API_PREFIX}/export`, exportRoutes);

// ====================================================
// 404 HANDLER
// ====================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// ====================================================
// ERROR HANDLING MIDDLEWARE
// ====================================================

app.use(errorHandler);

// Export the app
module.exports = app;
