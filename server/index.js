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

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketIO(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize Game Manager
const gameManager = new GameManager();

// Load questions from file
try {
  const questionsPath = path.join(__dirname, '../data/questions.json');
  const questionsData = fs.readFileSync(questionsPath, 'utf8');
  const { questions } = JSON.parse(questionsData);
  gameManager.loadQuestions(questions);
} catch (error) {
  console.error('❌ Error loading questions:', error.message);
  process.exit(1);
}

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

app.post('/api/questions', (req, res) => {
  try {
    const newQuestion = req.body;

    // Basic validation
    if (!newQuestion.text || !newQuestion.options || newQuestion.options.length !== 4) {
      return res.status(400).json({
        error: 'Invalid question format'
      });
    }

    // Add question
    const questionId = `q${gameManager.gameState.questions.length + 1}`;
    const question = {
      id: questionId,
      ...newQuestion
    };

    gameManager.gameState.questions.push(question);

    // Save to file
    const questionsPath = path.join(__dirname, '../data/questions.json');
    fs.writeFileSync(
      questionsPath,
      JSON.stringify({ questions: gameManager.gameState.questions }, null, 2)
    );

    res.json({
      success: true,
      question
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.put('/api/questions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updatedQuestion = req.body;

    const index = gameManager.gameState.questions.findIndex(q => q.id === id);

    if (index === -1) {
      return res.status(404).json({
        error: 'Question not found'
      });
    }

    gameManager.gameState.questions[index] = {
      id,
      ...updatedQuestion
    };

    // Save to file
    const questionsPath = path.join(__dirname, '../data/questions.json');
    fs.writeFileSync(
      questionsPath,
      JSON.stringify({ questions: gameManager.gameState.questions }, null, 2)
    );

    res.json({
      success: true,
      question: gameManager.gameState.questions[index]
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.delete('/api/questions/:id', (req, res) => {
  try {
    const { id } = req.params;

    const index = gameManager.gameState.questions.findIndex(q => q.id === id);

    if (index === -1) {
      return res.status(404).json({
        error: 'Question not found'
      });
    }

    gameManager.gameState.questions.splice(index, 1);

    // Save to file
    const questionsPath = path.join(__dirname, '../data/questions.json');
    fs.writeFileSync(
      questionsPath,
      JSON.stringify({ questions: gameManager.gameState.questions }, null, 2)
    );

    res.json({
      success: true
    });

  } catch (error) {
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
  console.log(`✅ Server running: http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Admin Panel: http://localhost:' + PORT + '/admin');
  console.log('📺 Display (Scoreboard): http://localhost:' + PORT + '/display');
  console.log('🎮 Player: http://localhost:' + PORT + '/player');
  console.log('');
  console.log(`📦 Environment: ${NODE_ENV}`);
  console.log(`📊 Questions loaded: ${gameManager.gameState.questions.length}`);
  console.log('');
  console.log('⚠️  Don\'t forget to open ngrok tunnel for participants!');
  console.log('💡 Run: ngrok http ' + PORT);
  console.log('');
  console.log('🎮 ====================================');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
