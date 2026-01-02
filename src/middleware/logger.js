/**
 * ====================================================
 * REQUEST LOGGER MIDDLEWARE
 * ====================================================
 * Logging setiap HTTP request dengan informasi penting.
 * Menggunakan color coding untuk readability.
 */

// Color codes untuk terminal
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Get color berdasarkan status code
const getStatusColor = (status) => {
  if (status >= 500) return colors.red;
  if (status >= 400) return colors.yellow;
  if (status >= 300) return colors.cyan;
  if (status >= 200) return colors.green;
  return colors.reset;
};

// Get color berdasarkan method
const getMethodColor = (method) => {
  const methodColors = {
    GET: colors.green,
    POST: colors.blue,
    PUT: colors.yellow,
    DELETE: colors.red,
    PATCH: colors.magenta
  };
  return methodColors[method] || colors.reset;
};

// Logger middleware
const logger = (req, res, next) => {
  // Skip logging untuk test environment
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const startTime = Date.now();

  // Capture original res.json
  const originalJson = res.json;

  res.json = function (data) {
    const duration = Date.now() - startTime;
    const statusColor = getStatusColor(res.statusCode);
    const methodColor = getMethodColor(req.method);

    // Format log message
    const log = [
      `${methodColor}${req.method}${colors.reset}`,
      `${statusColor}${res.statusCode}${colors.reset}`,
      `${req.originalUrl}`,
      `${duration}ms`,
      req.user ? `[User: ${req.user.id.substring(0, 8)}...]` : '[Public]'
    ].join(' ');

    console.log(log);

    // Call original json method
    return originalJson.call(this, data);
  };

  next();
};

module.exports = logger;
