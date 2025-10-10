/**
 * Teams Quiz Game - Main Server
 * Express + Socket.io server for real-time quiz game
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const GameManager = require('./game-manager');
const setupSocketHandlers = require('./socket-handler');
const FileManager = require('./utils/file-manager');
const { validateQuestion, sanitizeQuestion } = require('./utils/validators');
const logger = require('./utils/logger');

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS?.split(',') || '*';

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketIO(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize Game Manager and File Manager
const gameManager = new GameManager();
const fileManager = new FileManager();

// Load questions from file (async initialization)
(async () => {
  try {
    const questions = await fileManager.loadQuestions();
    gameManager.loadQuestions(questions);
    logger.info(`Loaded ${questions.length} questions`);
  } catch (error) {
    logger.error('Error loading questions:', error.message);
    logger.warn('Starting with empty question set. Add questions via admin panel.');
  }
})();

// Setup Socket.io handlers
setupSocketHandlers(io, gameManager);

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    gameStatus: gameManager.getGameStatus()
  });
});

app.get('/api/questions', (req, res) => {
  res.json({
    questions: gameManager.gameState.questions
  });
});

app.post('/api/questions', async (req, res) => {
  try {
    const newQuestion = req.body;

    // Validate question
    const validation = validateQuestion(newQuestion);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Invalid question format',
        details: validation.errors
      });
    }

    // Sanitize and add question
    const sanitized = sanitizeQuestion(newQuestion);
    const questionId = `q${Date.now()}`; // Use timestamp for unique ID
    const question = {
      id: questionId,
      ...sanitized
    };

    gameManager.gameState.questions.push(question);

    // Save to file (async)
    await fileManager.saveQuestions(gameManager.gameState.questions);

    logger.info(`Question added: ${questionId}`);

    res.json({
      success: true,
      question
    });

  } catch (error) {
    logger.error('Error adding question:', error.message);
    res.status(500).json({
      error: error.message
    });
  }
});

app.put('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedQuestion = req.body;

    const index = gameManager.gameState.questions.findIndex(q => q.id === id);

    if (index === -1) {
      return res.status(404).json({
        error: 'Question not found'
      });
    }

    // Validate question
    const validation = validateQuestion(updatedQuestion);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Invalid question format',
        details: validation.errors
      });
    }

    // Sanitize and update
    const sanitized = sanitizeQuestion(updatedQuestion);
    gameManager.gameState.questions[index] = {
      id,
      ...sanitized
    };

    // Save to file (async)
    await fileManager.saveQuestions(gameManager.gameState.questions);

    logger.info(`Question updated: ${id}`);

    res.json({
      success: true,
      question: gameManager.gameState.questions[index]
    });

  } catch (error) {
    logger.error('Error updating question:', error.message);
    res.status(500).json({
      error: error.message
    });
  }
});

app.delete('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const index = gameManager.gameState.questions.findIndex(q => q.id === id);

    if (index === -1) {
      return res.status(404).json({
        error: 'Question not found'
      });
    }

    gameManager.gameState.questions.splice(index, 1);

    // Save to file (async)
    await fileManager.saveQuestions(gameManager.gameState.questions);

    logger.info(`Question deleted: ${id}`);

    res.json({
      success: true
    });

  } catch (error) {
    logger.error('Error deleting question:', error.message);
    res.status(500).json({
      error: error.message
    });
  }
});

app.get('/api/game/status', (req, res) => {
  res.json(gameManager.getGameStatus());
});

app.get('/api/scoreboard', (req, res) => {
  res.json({
    scores: gameManager.getScoreboard()
  });
});

// Serve frontend pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/player/index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin/index.html'));
});

app.get('/display', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/display/index.html'));
});

app.get('/player', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/player/index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found'
  });
});

// Start server
server.listen(PORT, () => {
  console.log('');
  console.log('🎮 ====================================');
  console.log('🎮   Teams Quiz Game Server');
  console.log('🎮 ====================================');
  console.log('');
  logger.info(`Server running: http://localhost:${PORT}`);
  console.log('');
  logger.info(`Admin Panel: http://localhost:${PORT}/admin`);
  logger.info(`Display (Scoreboard): http://localhost:${PORT}/display`);
  logger.info(`Player: http://localhost:${PORT}/player`);
  console.log('');
  logger.info(`Environment: ${NODE_ENV}`);
  logger.info(`Log Level: ${logger.getLevel()}`);
  logger.info(`CORS Origins: ${ALLOWED_ORIGINS === '*' ? 'All (*)' : ALLOWED_ORIGINS}`);
  logger.info(`Questions: ${gameManager.gameState.questions.length}`);
  console.log('');
  logger.warn('Don\'t forget to open ngrok tunnel for participants!');
  logger.info(`Run: ngrok http ${PORT}`);
  console.log('');
  console.log('🎮 ====================================');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});
