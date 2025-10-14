// Admin Panel - Socket.io Client and Game Control Logic

const socket = io();

// DOM Elements
const elements = {
  // Status
  gameStatus: document.getElementById('gameStatus'),

  // Buttons
  startGameBtn: document.getElementById('startGameBtn'),
  nextQuestionBtn: document.getElementById('nextQuestionBtn'),
  showResultsBtn: document.getElementById('showResultsBtn'),
  endGameBtn: document.getElementById('endGameBtn'),
  resetGameBtn: document.getElementById('resetGameBtn'),
  addQuestionBtn: document.getElementById('addQuestionBtn'),

  // Players
  playerCount: document.getElementById('playerCount'),
  playersContainer: document.getElementById('playersContainer'),

  // Stats
  totalQuestions: document.getElementById('totalQuestions'),
  currentQuestion: document.getElementById('currentQuestion'),
  activePlayers: document.getElementById('activePlayers'),

  // Questions
  questionsList: document.getElementById('questionsList'),

  // Modal
  questionModal: document.getElementById('questionModal'),
  modalTitle: document.getElementById('modalTitle'),
  questionForm: document.getElementById('questionForm'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelBtn: document.getElementById('cancelBtn'),

  // Alert
  alertContainer: document.getElementById('alertContainer')
};

// State
let gameState = {
  status: 'waiting',
  players: [],
  questions: [],
  currentQuestionIndex: -1,
  editingQuestionId: null
};

// ===================================
// INITIALIZATION
// ===================================

async function init() {
  await loadQuestions();
  setupEventListeners();
  updateUI();
}

// ===================================
// QUESTIONS CRUD
// ===================================

async function loadQuestions() {
  try {
    const response = await fetch('/api/questions');
    const data = await response.json();
    gameState.questions = data.questions || [];
    renderQuestions();
    updateStats();
  } catch (error) {
    console.error('Error loading questions:', error);
    showAlert('Failed to load questions', 'error');
  }
}

async function saveQuestion(questionData) {
  try {
    const method = gameState.editingQuestionId ? 'PUT' : 'POST';
    const url = gameState.editingQuestionId
      ? `/api/questions/${gameState.editingQuestionId}`
      : '/api/questions';

    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(questionData)
    });

    if (!response.ok) throw new Error('Failed to save question');

    await loadQuestions();
    closeModal();
    showAlert(
      gameState.editingQuestionId ? 'Question updated!' : 'Question added!',
      'success'
    );
    gameState.editingQuestionId = null;
  } catch (error) {
    console.error('Error saving question:', error);
    showAlert('Failed to save question', 'error');
  }
}

async function deleteQuestion(id) {
  if (!confirm('Are you sure you want to delete this question?')) return;

  try {
    const response = await fetch(`/api/questions/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) throw new Error('Failed to delete question');

    await loadQuestions();
    showAlert('Question deleted', 'success');
  } catch (error) {
    console.error('Error deleting question:', error);
    showAlert('Failed to delete question', 'error');
  }
}

// ===================================
// UI RENDERING
// ===================================

function renderQuestions() {
  if (!gameState.questions || gameState.questions.length === 0) {
    elements.questionsList.innerHTML = `
      <div class="empty-state">No questions yet. Click "Add Question" to create one.</div>
    `;
    return;
  }

  elements.questionsList.innerHTML = gameState.questions.map((q, index) => `
    <div class="question-item" data-id="${q.id}">
      <div class="question-header">
        <div class="question-text">
          <strong>Q${index + 1}:</strong> ${q.question}
        </div>
        <div class="question-actions">
          <button class="btn btn-small btn-secondary" onclick="editQuestion('${q.id}')">
            ✏️ Edit
          </button>
          <button class="btn btn-small btn-danger" onclick="deleteQuestion('${q.id}')">
            🗑️ Delete
          </button>
        </div>
      </div>

      <div class="question-meta">
        <span>⏱️ ${q.timeLimit}s</span>
        <span>⭐ ${q.points} points</span>
      </div>

      <div class="question-options">
        ${q.options.map((opt, i) => `
          <div class="option ${i === q.correctAnswer ? 'correct' : ''}">
            ${String.fromCharCode(65 + i)}. ${opt}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function renderPlayers() {
  const players = gameState.players;

  elements.playerCount.textContent = players.length;
  elements.activePlayers.textContent = players.length;

  if (players.length === 0) {
    elements.playersContainer.innerHTML = `
      <div class="empty-state">No players yet...</div>
    `;
    return;
  }

  elements.playersContainer.innerHTML = players.map(player => `
    <div class="player-card">
      <div class="player-name">${player.groupName || player.name}</div>
      <div class="player-score">Score: ${player.score || 0}</div>
      <div class="player-status">🟢 Connected</div>
    </div>
  `).join('');
}

function updateStats() {
  elements.totalQuestions.textContent = gameState.questions.length;
  elements.currentQuestion.textContent = gameState.currentQuestionIndex + 1;
}

function updateGameStatus(status) {
  gameState.status = status;

  // Update status badge
  elements.gameStatus.className = 'status-badge';

  switch (status) {
    case 'waiting':
      elements.gameStatus.classList.add('waiting');
      elements.gameStatus.textContent = 'Waiting';
      break;
    case 'active':
      elements.gameStatus.classList.add('active');
      elements.gameStatus.textContent = 'Active';
      break;
    case 'finished':
      elements.gameStatus.classList.add('finished');
      elements.gameStatus.textContent = 'Finished';
      break;
  }

  updateButtonStates();
}

function updateButtonStates() {
  const { status, questions, currentQuestionIndex, players } = gameState;

  // Start Game: Only enabled when waiting and has questions and players
  elements.startGameBtn.disabled = !(
    status === 'waiting' &&
    questions.length > 0 &&
    players.length > 0
  );

  // Next Question: Only enabled during active game and has more questions
  elements.nextQuestionBtn.disabled = !(
    status === 'active' &&
    currentQuestionIndex < questions.length - 1
  );

  // Show Results: Only enabled during active game
  elements.showResultsBtn.disabled = status !== 'active';

  // End Game: Only enabled during active game
  elements.endGameBtn.disabled = status !== 'active';
}

function updateUI() {
  renderQuestions();
  renderPlayers();
  updateStats();
  updateButtonStates();
}

// ===================================
// MODAL HANDLING
// ===================================

function openModal(questionId = null) {
  gameState.editingQuestionId = questionId;

  if (questionId) {
    // Edit mode
    const question = gameState.questions.find(q => q.id === questionId);
    if (!question) return;

    elements.modalTitle.textContent = 'Edit Question';
    document.getElementById('questionText').value = question.question;
    document.getElementById('option0').value = question.options[0];
    document.getElementById('option1').value = question.options[1];
    document.getElementById('option2').value = question.options[2];
    document.getElementById('option3').value = question.options[3];
    document.querySelector(`input[name="correctAnswer"][value="${question.correctAnswer}"]`).checked = true;
    document.getElementById('timeLimit').value = question.timeLimit;
    document.getElementById('points').value = question.points;
  } else {
    // Add mode
    elements.modalTitle.textContent = 'Add Question';
    elements.questionForm.reset();
    document.getElementById('timeLimit').value = 15;
    document.getElementById('points').value = 1000;
  }

  elements.questionModal.classList.add('show');
}

function closeModal() {
  elements.questionModal.classList.remove('show');
  elements.questionForm.reset();
  gameState.editingQuestionId = null;
}

// ===================================
// GAME CONTROLS
// ===================================

function startGame() {
  if (gameState.questions.length === 0) {
    showAlert('Add questions before starting the game', 'error');
    return;
  }

  if (gameState.players.length === 0) {
    showAlert('Waiting for players to join', 'error');
    return;
  }

  socket.emit('game:start');
  showAlert('Game started!', 'success');
}

function nextQuestion() {
  socket.emit('game:next-question');
}

function showResults() {
  console.log('📊 Admin: Requesting to show results...');
  socket.emit('question:show-results');
  console.log('✅ Show results event emitted');
}

function endGame() {
  if (!confirm('Are you sure you want to end the game?')) return;
  socket.emit('game:end');
  showAlert('Game ended', 'info');
}

function resetGame() {
  if (!confirm('Reset the game? This will clear all player data and scores.')) return;
  socket.emit('game:reset');
  showAlert('Game reset', 'info');
}

// ===================================
// SOCKET EVENT HANDLERS
// ===================================

socket.on('connect', () => {
  console.log('Connected to server');
  socket.emit('admin:connect');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  showAlert('Connection lost. Reconnecting...', 'error');
});

socket.on('game:state', (state) => {
  console.log('Game state update:', state);
  gameState.status = state.status;
  gameState.players = state.players || [];
  gameState.currentQuestionIndex = state.currentQuestionIndex || -1;

  updateGameStatus(state.status);
  renderPlayers();
  updateStats();
});

socket.on('player:joined', (data) => {
  console.log('Player joined:', data);

  // Update players list
  if (data.players) {
    gameState.players = data.players;
  } else if (data.groupName) {
    // Add single player if full list not provided
    gameState.players.push({
      socketId: data.socketId,
      groupName: data.groupName,
      connectedAt: data.connectedAt
    });
  }

  renderPlayers();
  updateStats();
  updateButtonStates();
  showAlert(`${data.groupName} joined the game`, 'success');
});

socket.on('player:left', (data) => {
  console.log('Player left:', data);

  // Update players list
  if (data.players) {
    gameState.players = data.players;
  } else {
    // Remove player by socketId
    gameState.players = gameState.players.filter(p => p.socketId !== data.socketId);
  }

  renderPlayers();
  updateStats();
  updateButtonStates();
  showAlert(`${data.groupName} left the game`, 'info');
});

socket.on('game:started', () => {
  updateGameStatus('active');
  showAlert('Game is now active!', 'success');
});

socket.on('question:shown', (data) => {
  gameState.currentQuestionIndex = data.questionIndex;
  updateStats();
  showAlert(`Question ${data.questionIndex + 1} displayed`, 'info');
});

socket.on('game:ended', () => {
  updateGameStatus('finished');
  showAlert('Game finished!', 'success');
});

socket.on('error', (error) => {
  console.error('Socket error:', error);
  showAlert(error.message || 'An error occurred', 'error');
});

// ===================================
// EVENT LISTENERS
// ===================================

function setupEventListeners() {
  // Game Controls
  elements.startGameBtn.addEventListener('click', startGame);
  elements.nextQuestionBtn.addEventListener('click', nextQuestion);
  elements.showResultsBtn.addEventListener('click', showResults);
  elements.endGameBtn.addEventListener('click', endGame);
  elements.resetGameBtn.addEventListener('click', resetGame);

  // Question Management
  elements.addQuestionBtn.addEventListener('click', () => openModal());
  elements.closeModalBtn.addEventListener('click', closeModal);
  elements.cancelBtn.addEventListener('click', closeModal);

  // Question Form Submit
  elements.questionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const correctAnswerInput = document.querySelector('input[name="correctAnswer"]:checked');
    if (!correctAnswerInput) {
      showAlert('Please select the correct answer', 'error');
      return;
    }

    const questionData = {
      question: document.getElementById('questionText').value.trim(),
      options: [
        document.getElementById('option0').value.trim(),
        document.getElementById('option1').value.trim(),
        document.getElementById('option2').value.trim(),
        document.getElementById('option3').value.trim()
      ],
      correctAnswer: parseInt(correctAnswerInput.value),
      timeLimit: parseInt(document.getElementById('timeLimit').value),
      points: parseInt(document.getElementById('points').value)
    };

    // Validation
    if (!questionData.question) {
      showAlert('Question text is required', 'error');
      return;
    }

    if (questionData.options.some(opt => !opt)) {
      showAlert('All options are required', 'error');
      return;
    }

    saveQuestion(questionData);
  });

  // Close modal on background click
  elements.questionModal.addEventListener('click', (e) => {
    if (e.target === elements.questionModal) {
      closeModal();
    }
  });
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} show`;
  alert.textContent = message;

  elements.alertContainer.appendChild(alert);

  setTimeout(() => {
    alert.classList.remove('show');
    setTimeout(() => alert.remove(), 300);
  }, 3000);
}

// Make functions globally available for onclick handlers
window.editQuestion = openModal;
window.deleteQuestion = deleteQuestion;

// ===================================
// START APPLICATION
// ===================================

init();
