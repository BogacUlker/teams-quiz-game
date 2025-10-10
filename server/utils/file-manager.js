/**
 * File Manager - Async file operations utility
 * Handles reading and writing questions to JSON file
 */

const fs = require('fs').promises;
const path = require('path');

class FileManager {
  constructor() {
    this.questionsPath = path.join(__dirname, '../../data/questions.json');
  }

  /**
   * Save questions to file (async)
   * @param {Array} questions - Array of question objects
   * @returns {Promise<void>}
   */
  async saveQuestions(questions) {
    try {
      const data = JSON.stringify({ questions }, null, 2);
      await fs.writeFile(this.questionsPath, data, 'utf8');
    } catch (error) {
      throw new Error(`Failed to save questions: ${error.message}`);
    }
  }

  /**
   * Load questions from file (async)
   * @returns {Promise<Array>} Array of question objects
   */
  async loadQuestions() {
    try {
      const data = await fs.readFile(this.questionsPath, 'utf8');
      const parsed = JSON.parse(data);
      return parsed.questions || [];
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist, return empty array
        return [];
      }
      throw new Error(`Failed to load questions: ${error.message}`);
    }
  }

  /**
   * Ensure data directory exists
   * @returns {Promise<void>}
   */
  async ensureDataDirectory() {
    const dataDir = path.dirname(this.questionsPath);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
  }
}

module.exports = FileManager;
