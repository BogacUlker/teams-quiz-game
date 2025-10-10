/**
 * Logger - Simple environment-based logging utility
 * Provides structured logging with log levels
 */

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

// Get current log level from environment (default: info)
const currentLevelName = process.env.LOG_LEVEL || 'info';
const currentLevel = LOG_LEVELS[currentLevelName] !== undefined
  ? LOG_LEVELS[currentLevelName]
  : LOG_LEVELS.info;

/**
 * Format timestamp for logs
 * @returns {string} Formatted timestamp
 */
function timestamp() {
  return new Date().toISOString();
}

/**
 * Logger object with level-based methods
 */
const logger = {
  /**
   * Log error message
   * @param {string} message - Error message
   * @param {...any} args - Additional arguments
   */
  error(message, ...args) {
    if (currentLevel >= LOG_LEVELS.error) {
      console.error(`[${timestamp()}] ❌ ERROR:`, message, ...args);
    }
  },

  /**
   * Log warning message
   * @param {string} message - Warning message
   * @param {...any} args - Additional arguments
   */
  warn(message, ...args) {
    if (currentLevel >= LOG_LEVELS.warn) {
      console.warn(`[${timestamp()}] ⚠️  WARN:`, message, ...args);
    }
  },

  /**
   * Log info message
   * @param {string} message - Info message
   * @param {...any} args - Additional arguments
   */
  info(message, ...args) {
    if (currentLevel >= LOG_LEVELS.info) {
      console.log(`[${timestamp()}] ℹ️  INFO:`, message, ...args);
    }
  },

  /**
   * Log debug message
   * @param {string} message - Debug message
   * @param {...any} args - Additional arguments
   */
  debug(message, ...args) {
    if (currentLevel >= LOG_LEVELS.debug) {
      console.log(`[${timestamp()}] 🐛 DEBUG:`, message, ...args);
    }
  },

  /**
   * Get current log level
   * @returns {string} Current log level name
   */
  getLevel() {
    return currentLevelName;
  }
};

module.exports = logger;
