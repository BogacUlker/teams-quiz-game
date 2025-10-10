/**
 * Input Validators - Validation and sanitization utilities
 * Provides comprehensive input validation for questions and player data
 */

/**
 * Sanitize string input (prevent XSS)
 * @param {string} str - Input string
 * @returns {string} Sanitized string
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return '';

  return str
    .trim()
    .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
    .substring(0, 1000); // Max length safety
}

/**
 * Validate question object
 * @param {Object} question - Question object to validate
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
function validateQuestion(question) {
  const errors = [];

  // Validate question text
  if (!question.question || typeof question.question !== 'string') {
    errors.push('Question text is required and must be a string');
  } else {
    const text = question.question.trim();
    if (text.length < 1 || text.length > 500) {
      errors.push('Question text must be 1-500 characters');
    }
  }

  // Validate options
  if (!Array.isArray(question.options)) {
    errors.push('Options must be an array');
  } else if (question.options.length !== 4) {
    errors.push('Must provide exactly 4 options');
  } else {
    for (let i = 0; i < question.options.length; i++) {
      if (typeof question.options[i] !== 'string' || question.options[i].trim().length === 0) {
        errors.push(`Option ${i + 1} must be a non-empty string`);
      }
      if (question.options[i].length > 200) {
        errors.push(`Option ${i + 1} must be less than 200 characters`);
      }
    }
  }

  // Validate correct answer
  if (typeof question.correctAnswer !== 'number') {
    errors.push('correctAnswer must be a number');
  } else if (question.correctAnswer < 0 || question.correctAnswer > 3) {
    errors.push('correctAnswer must be between 0 and 3');
  } else if (!Number.isInteger(question.correctAnswer)) {
    errors.push('correctAnswer must be an integer');
  }

  // Validate time limit
  if (typeof question.timeLimit !== 'number') {
    errors.push('timeLimit must be a number');
  } else if (question.timeLimit < 5 || question.timeLimit > 120) {
    errors.push('timeLimit must be between 5 and 120 seconds');
  } else if (!Number.isInteger(question.timeLimit)) {
    errors.push('timeLimit must be an integer');
  }

  // Validate points
  if (typeof question.points !== 'number') {
    errors.push('points must be a number');
  } else if (question.points < 100 || question.points > 10000) {
    errors.push('points must be between 100 and 10000');
  } else if (!Number.isInteger(question.points)) {
    errors.push('points must be an integer');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize question object
 * @param {Object} question - Question object to sanitize
 * @returns {Object} Sanitized question object
 */
function sanitizeQuestion(question) {
  return {
    question: sanitizeString(question.question),
    options: question.options.map(opt => sanitizeString(opt)),
    correctAnswer: parseInt(question.correctAnswer, 10),
    timeLimit: parseInt(question.timeLimit, 10),
    points: parseInt(question.points, 10)
  };
}

/**
 * Validate group name
 * @param {string} groupName - Group name to validate
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
function validateGroupName(groupName) {
  const errors = [];

  if (!groupName || typeof groupName !== 'string') {
    errors.push('Group name is required and must be a string');
  } else {
    const name = groupName.trim();
    if (name.length < 2 || name.length > 30) {
      errors.push('Group name must be 2-30 characters');
    }
    if (!/^[a-zA-Z0-9\s\-_]+$/.test(name)) {
      errors.push('Group name can only contain letters, numbers, spaces, hyphens, and underscores');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize group name
 * @param {string} groupName - Group name to sanitize
 * @returns {string} Sanitized group name
 */
function sanitizeGroupName(groupName) {
  if (typeof groupName !== 'string') return '';

  return groupName
    .trim()
    .replace(/[^a-zA-Z0-9\s\-_]/g, '') // Allow only safe characters
    .substring(0, 30); // Max length
}

module.exports = {
  sanitizeString,
  validateQuestion,
  sanitizeQuestion,
  validateGroupName,
  sanitizeGroupName
};
