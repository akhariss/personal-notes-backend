/**
 * ====================================================
 * PERSONAL NOTES BACKEND - SERVER ENTRY POINT
 * ====================================================
 * File ini adalah entry point utama aplikasi.
 * Fungsinya: memulai server HTTP dan mendengarkan koneksi.
 * 
 * Pemisahan server.js dan app.js penting untuk:
 * 1. Testing - app.js bisa di-import tanpa memulai server
 * 2. Scalability - memudahkan konfigurasi cluster/load balancing
 * 3. Clean code - separation of concerns
 */

require('dotenv').config();
const app = require('./src/app');
const { pool } = require('./src/config/db');

// Port dari environment variable atau default 3000
const PORT = process.env.PORT || 3000;

// Fungsi untuk test koneksi database
const testDatabaseConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Fungsi untuk memulai server
const startServer = async () => {
  // Test koneksi database dulu
  const dbConnected = await testDatabaseConnection();
  
  if (!dbConnected) {
    console.log('⚠️ Server starting without database connection...');
    console.log('📝 Make sure to configure your .env file with correct database credentials');
  }

  // Start server
  const server = app.listen(PORT, () => {
    console.log('');
    console.log('====================================================');
    console.log('🚀 Personal Notes Backend Server');
    console.log('====================================================');
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Server running on: http://localhost:${PORT}`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
    console.log('====================================================');
    console.log('');
  });

  // Graceful shutdown handlers
  const gracefulShutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    
    server.close(() => {
      console.log('✅ HTTP server closed');
    });

    try {
      await pool.end();
      console.log('✅ Database pool closed');
    } catch (error) {
      console.error('Error closing database pool:', error);
    }

    process.exit(0);
  };

  // Handle shutdown signals
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });
};

// Jalankan server
startServer();
