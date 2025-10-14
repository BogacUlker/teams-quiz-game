/**
 * Game Manager - Core game logic and state management
 */

const logger = require('./utils/logger');
const { validateGroupName, sanitizeGroupName } = require('./utils/validators');

// Configuration
const MAX_PLAYERS = parseInt(process.env.MAX_PLAYERS, 10) || 6;

class GameManager {
  constructor() {
    this.gameState = {
      status: 'waiting', // waiting, active, paused, finished
      currentQuestionIndex: -1,
      questions: [],
      players: new Map(), // socketId -> playerData
      scores: new Map(), // groupName -> scoreData
      answers: new Map(), // questionId -> Map(groupName -> answerData)
      startTime: null,
      questionStartTime: null
    };
    this.maxPlayers = MAX_PLAYERS;
  }

  /**
   * Load questions from data
   */
  loadQuestions(questions) {
    this.gameState.questions = questions;
    logger.info(`Loaded ${questions.length} questions`);
  }

  /**
   * Add a player to the game
   */
  addPlayer(socketId, groupName) {
    // Validate group name
    const validation = validateGroupName(groupName);
    if (!validation.valid) {
      throw new Error(validation.errors[0]);
    }

    // Sanitize group name
    const sanitized = sanitizeGroupName(groupName);

    // Check max players limit
    if (this.gameState.players.size >= this.maxPlayers) {
      throw new Error(`Maximum ${this.maxPlayers} groups allowed`);
    }

    // Check if group name already exists
    for (const [id, player] of this.gameState.players.entries()) {
      if (player.groupName === sanitized && id !== socketId) {
        throw new Error('Group name already taken');
      }
    }

    const playerData = {
      socketId,
      groupName: sanitized,
      joinedAt: Date.now(),
      isConnected: true
    };

    this.gameState.players.set(socketId, playerData);

    // Initialize score for this group if not exists
    if (!this.gameState.scores.has(sanitized)) {
      this.gameState.scores.set(sanitized, {
        groupName: sanitized,
        totalScore: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        questionScores: []
      });
    }

    logger.info(`Player joined: ${sanitized} (${socketId})`);
    return playerData;
  }

  /**
   * Remove a player from the game
   */
  removePlayer(socketId) {
    const player = this.gameState.players.get(socketId);
    if (player) {
      this.gameState.players.delete(socketId);
      logger.info(`Player left: ${player.groupName}`);
      return player;
    }
    return null;
  }

  /**
   * Get all active players
   */
  getActivePlayers() {
    return Array.from(this.gameState.players.values())
      .filter(p => p.isConnected)
      .map(p => p.groupName);
  }

  /**
   * Start the game
   */
  startGame() {
    if (this.gameState.questions.length === 0) {
      throw new Error('No questions loaded');
    }

    if (this.gameState.players.size === 0) {
      throw new Error('No players have joined');
    }

    this.gameState.status = 'active';
    this.gameState.startTime = Date.now();
    this.gameState.currentQuestionIndex = -1;

    logger.info('Game started!');
  }

  /**
   * Show next question
   */
  nextQuestion() {
    this.gameState.currentQuestionIndex++;

    if (this.gameState.currentQuestionIndex >= this.gameState.questions.length) {
      this.endGame();
      return null;
    }

    this.gameState.questionStartTime = Date.now();
    const question = this.getCurrentQuestion();

    logger.info(`Question ${this.gameState.currentQuestionIndex + 1}/${this.gameState.questions.length}`);

    return {
      questionId: question.id,
      questionText: question.question || question.text,
      options: question.options,
      timeLimit: question.timeLimit,
      questionNumber: this.gameState.currentQuestionIndex + 1,
      totalQuestions: this.gameState.questions.length
    };
  }

  /**
   * Get current question
   */
  getCurrentQuestion() {
    if (this.gameState.currentQuestionIndex < 0 ||
        this.gameState.currentQuestionIndex >= this.gameState.questions.length) {
      return null;
    }
    return this.gameState.questions[this.gameState.currentQuestionIndex];
  }

  /**
   * Submit an answer
   */
  submitAnswer(socketId, questionId, selectedOption, timeRemaining) {
    const player = this.gameState.players.get(socketId);
    if (!player) {
      throw new Error('Player not found');
    }

    const question = this.getCurrentQuestion();
    if (!question || question.id !== questionId) {
      throw new Error('Invalid question');
    }

    // Check if already answered
    if (!this.gameState.answers.has(questionId)) {
      this.gameState.answers.set(questionId, new Map());
    }

    const questionAnswers = this.gameState.answers.get(questionId);

    const isCorrect = selectedOption === question.correctAnswer;
    const points = this.calculateScore(question, isCorrect, timeRemaining);

    const answerData = {
      groupName: player.groupName,
      selectedOption,
      submittedAt: Date.now(),
      timeRemaining,
      isCorrect,
      pointsEarned: points
    };

    questionAnswers.set(player.groupName, answerData);

    // Update score
    const scoreData = this.gameState.scores.get(player.groupName);
    scoreData.totalScore += points;
    if (isCorrect) {
      scoreData.correctAnswers++;
    } else {
      scoreData.wrongAnswers++;
    }
    scoreData.questionScores.push({
      questionId,
      points,
      isCorrect,
      timeRemaining
    });

    logger.debug(`${player.groupName} answered: ${isCorrect ? 'Correct' : 'Wrong'} (+${points} points)`);

    return answerData;
  }

  /**
   * Calculate score based on correctness and speed
   */
  calculateScore(question, isCorrect, timeRemaining) {
    if (!isCorrect) {
      return 0;
    }

    const basePoints = question.points || 1000;
    const maxBonus = 500;

    // Speed bonus calculation
    const timeRatio = timeRemaining / question.timeLimit;
    const speedBonus = Math.floor(maxBonus * timeRatio);

    return basePoints + speedBonus;
  }

  /**
   * Get results for current question
   */
  getQuestionResults() {
    const question = this.getCurrentQuestion();
    if (!question) {
      return null;
    }

    const questionAnswers = this.gameState.answers.get(question.id) || new Map();
    const groupScores = [];

    for (const [groupName, scoreData] of this.gameState.scores.entries()) {
      const answer = questionAnswers.get(groupName);
      groupScores.push({
        groupName,
        points: answer ? answer.pointsEarned : 0,
        isCorrect: answer ? answer.isCorrect : false,
        totalScore: scoreData.totalScore
      });
    }

    return {
      correctAnswer: question.correctAnswer,
      groupScores
    };
  }

  /**
   * Get current scoreboard
   */
  getScoreboard() {
    const scores = Array.from(this.gameState.scores.values())
      .sort((a, b) => {
        // Sort by total score
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        // If tied, sort by correct answers
        if (b.correctAnswers !== a.correctAnswers) {
          return b.correctAnswers - a.correctAnswers;
        }
        // If still tied, sort by join time (earlier = higher rank)
        const playerA = Array.from(this.gameState.players.values())
          .find(p => p.groupName === a.groupName);
        const playerB = Array.from(this.gameState.players.values())
          .find(p => p.groupName === b.groupName);
        return (playerA?.joinedAt || 0) - (playerB?.joinedAt || 0);
      })
      .map((score, index) => ({
        ...score,
        rank: index + 1
      }));

    return scores;
  }

  /**
   * End the game
   */
  endGame() {
    this.gameState.status = 'finished';
    const scoreboard = this.getScoreboard();
    const winner = scoreboard.length > 0 ? scoreboard[0].groupName : null;

    logger.info('Game finished!');
    if (winner) {
      logger.info(`Winner: ${winner} with ${scoreboard[0].totalScore} points!`);
    }

    return {
      winner,
      finalScores: scoreboard,
      totalQuestions: this.gameState.questions.length
    };
  }

  /**
   * Reset the game
   */
  resetGame() {
    this.gameState = {
      status: 'waiting',
      currentQuestionIndex: -1,
      questions: this.gameState.questions, // Keep questions
      players: new Map(),
      scores: new Map(),
      answers: new Map(),
      startTime: null,
      questionStartTime: null
    };

    logger.info('Game reset');
  }

  /**
   * Get game status
   */
  getGameStatus() {
    return {
      status: this.gameState.status,
      currentQuestion: this.gameState.currentQuestionIndex + 1,
      totalQuestions: this.gameState.questions.length,
      activePlayers: this.getActivePlayers()
    };
  }
}

module.exports = GameManager;
