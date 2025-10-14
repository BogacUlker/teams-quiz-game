/**
 * Player App - Client-side game logic
 */

// Socket connection
const socket = io();

// State
let gameState = {
  groupName: '',
  currentQuestion: null,
  selectedOption: null,
  timeRemaining: 0,
  timerInterval: null,
  isAnswered: false
};

// DOM Elements
const joinScreen = document.getElementById('joinScreen');
const waitingScreen = document.getElementById('waitingScreen');
const gameScreen = document.getElementById('gameScreen');
const resultsScreen = document.getElementById('resultsScreen');

const joinForm = document.getElementById('joinForm');
const groupNameInput = document.getElementById('groupName');
const errorMessage = document.getElementById('errorMessage');

const playerName = document.getElementById('playerName');
const questionNumber = document.getElementById('questionNumber');
const timer = document.getElementById('timer');
const questionText = document.getElementById('questionText');
const optionsGrid = document.getElementById('optionsGrid');
const gameErrorMessage = document.getElementById('gameErrorMessage');

const resultIcon = document.getElementById('resultIcon');
const resultTitle = document.getElementById('resultTitle');
const finalScore = document.getElementById('finalScore');
const resultMessage = document.getElementById('resultMessage');
const finalRank = document.getElementById('finalRank');
const correctAnswers = document.getElementById('correctAnswers');
const totalScore = document.getElementById('totalScore');

// Utility Functions
function showScreen(screen) {
  [joinScreen, waitingScreen, gameScreen, resultsScreen].forEach(s => {
    s.classList.add('hidden');
    s.style.display = 'none';
  });
  screen.classList.remove('hidden');
  screen.style.display = 'block';
}

function showLoading(element, show = true) {
  if (show) {
    element.classList.add('loading');
  } else {
    element.classList.remove('loading');
  }
}

function showError(message, element = errorMessage) {
  element.textContent = message;
  element.classList.add('show');
  setTimeout(() => {
    element.classList.remove('show');
  }, 5000);
}

function clearError(element = errorMessage) {
  element.classList.remove('show');
}

// Join Game
joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError();

  const name = groupNameInput.value.trim();

  if (name.length < 2) {
    showError('Group name must be at least 2 characters');
    return;
  }

  gameState.groupName = name;

  // Emit join event
  socket.emit('player:join', {
    groupName: name,
    timestamp: Date.now()
  });
});

// Socket Event Handlers
socket.on('connect', () => {
  console.log('✅ Connected to server');
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
  showError('Connection lost. Please refresh the page.', gameErrorMessage);
});

socket.on('player:joined', (data) => {
  console.log('✅ Joined game:', data.groupName);
  playerName.textContent = `Welcome, ${data.groupName}! 👋`;
  showScreen(waitingScreen);
});

socket.on('game:started', (data) => {
  console.log('🎮 Game started');
  // Wait for first question
});

socket.on('question:show', (data) => {
  console.log('📝 New question:', data);

  gameState.currentQuestion = data;
  gameState.selectedOption = null;
  gameState.isAnswered = false;
  gameState.timeRemaining = data.timeLimit;

  // Update UI
  questionNumber.textContent = `Question ${data.questionNumber} of ${data.totalQuestions}`;
  questionText.textContent = data.questionText;
  timer.textContent = data.timeLimit;
  timer.classList.remove('warning', 'danger');

  // Clear and populate options
  optionsGrid.innerHTML = '';
  data.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'option-btn';
    button.innerHTML = `
      <span class="option-label">${String.fromCharCode(65 + index)}</span>
      <span class="option-text">${option}</span>
    `;
    button.addEventListener('click', () => selectOption(index, button));
    optionsGrid.appendChild(button);
  });

  // Show game screen
  showScreen(gameScreen);

  // Start timer
  startTimer();
});

function selectOption(index, button) {
  if (gameState.isAnswered) {
    return;
  }

  // Remove selection from all buttons
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  // Mark as selected
  button.classList.add('selected');
  gameState.selectedOption = index;

  // Submit answer
  submitAnswer();
}

function submitAnswer() {
  if (gameState.isAnswered || gameState.selectedOption === null) {
    return;
  }

  gameState.isAnswered = true;

  socket.emit('answer:submit', {
    questionId: gameState.currentQuestion.questionId,
    selectedOption: gameState.selectedOption,
    timeRemaining: gameState.timeRemaining,
    timestamp: Date.now()
  });

  console.log('💡 Answer submitted:', gameState.selectedOption);

  // Disable all buttons
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.disabled = true;
  });

  // Stop timer
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
}

function startTimer() {
  // Clear any existing timer
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
  }

  gameState.timerInterval = setInterval(() => {
    gameState.timeRemaining--;
    timer.textContent = gameState.timeRemaining;

    // Update timer color
    if (gameState.timeRemaining <= 5) {
      timer.classList.add('danger');
      timer.classList.remove('warning');
    } else if (gameState.timeRemaining <= 10) {
      timer.classList.add('warning');
      timer.classList.remove('danger');
    }

    // Time's up
    if (gameState.timeRemaining <= 0) {
      clearInterval(gameState.timerInterval);
      gameState.timerInterval = null;

      if (!gameState.isAnswered) {
        // Auto-submit with no answer
        gameState.isAnswered = true;
        document.querySelectorAll('.option-btn').forEach(btn => {
          btn.disabled = true;
        });
      }
    }
  }, 1000);
}

socket.on('answer:submitted', (data) => {
  console.log('✅ Answer confirmed');
});

socket.on('question:results', (data) => {
  console.log('📊 Question results received:', data);
  console.log('🎯 Correct answer index:', data.correctAnswer);
  console.log('🙋 My selected answer:', gameState.selectedOption);

  // Show correct/wrong answers
  const buttons = document.querySelectorAll('.option-btn');
  console.log('🔘 Found buttons:', buttons.length);

  buttons.forEach((btn, index) => {
    console.log(`Button ${index}: correct=${index === data.correctAnswer}, wrong=${index === gameState.selectedOption && index !== data.correctAnswer}`);

    if (index === data.correctAnswer) {
      btn.classList.add('correct');
      console.log(`✅ Button ${index} marked as CORRECT`);
    } else if (index === gameState.selectedOption && index !== data.correctAnswer) {
      btn.classList.add('wrong');
      console.log(`❌ Button ${index} marked as WRONG`);
    }
  });

  // Find my score
  const myScore = data.groupScores.find(s => s.groupName === gameState.groupName);
  if (myScore) {
    console.log(`💰 Points earned: +${myScore.points} (Total: ${myScore.totalScore})`);
  }
});

socket.on('scoreboard:update', (data) => {
  console.log('📈 Scoreboard updated:', data.scores);
  // Scoreboard will be shown on display screen
});

socket.on('game:finished', (data) => {
  console.log('🏁 Game finished:', data);

  // Stop timer
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }

  // Find my final position
  const myResult = data.finalScores.find(s => s.groupName === gameState.groupName);

  if (myResult) {
    // Update results screen
    finalScore.textContent = `${myResult.totalScore} points`;
    correctAnswers.textContent = myResult.correctAnswers;
    totalScore.textContent = myResult.totalScore;

    // Rank suffix
    const rankSuffix = ['st', 'nd', 'rd'];
    const suffix = myResult.rank <= 3 ? rankSuffix[myResult.rank - 1] : 'th';
    finalRank.textContent = `${myResult.rank}${suffix}`;

    // Winner or not
    if (myResult.rank === 1) {
      resultIcon.textContent = '🏆';
      resultTitle.textContent = 'You Won!';
      resultMessage.textContent = 'Congratulations! You are the champion! 🎉';
    } else if (myResult.rank === 2) {
      resultIcon.textContent = '🥈';
      resultTitle.textContent = '2nd Place!';
      resultMessage.textContent = 'Great job! Almost there!';
    } else if (myResult.rank === 3) {
      resultIcon.textContent = '🥉';
      resultTitle.textContent = '3rd Place!';
      resultMessage.textContent = 'Good effort! Keep it up!';
    } else {
      resultIcon.textContent = '🎮';
      resultTitle.textContent = 'Game Finished!';
      resultMessage.textContent = 'Thanks for playing!';
    }
  }

  // Show results screen
  showScreen(resultsScreen);
});

socket.on('game:reset', () => {
  console.log('🔄 Game reset');
  location.reload();
});

socket.on('error', (data) => {
  console.error('❌ Error:', data.message);
  showError(data.message);
});

// Initial state
showScreen(joinScreen);
