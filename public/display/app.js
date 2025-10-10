/**
 * Display App - Scoreboard and game display logic
 */

// Socket connection
const socket = io();

// State
let displayState = {
  currentScreen: 'waiting',
  currentQuestion: null,
  timeRemaining: 0,
  timerInterval: null,
  scores: []
};

// DOM Elements
const statusText = document.getElementById('statusText');
const waitingScreen = document.getElementById('waitingScreen');
const questionScreen = document.getElementById('questionScreen');
const scoreboardScreen = document.getElementById('scoreboardScreen');
const winnerScreen = document.getElementById('winnerScreen');

const playersList = document.getElementById('playersList');
const questionNumber = document.getElementById('questionNumber');
const questionText = document.getElementById('questionText');
const timerDisplay = document.getElementById('timerDisplay');
const scoreboardList = document.getElementById('scoreboardList');
const winnerName = document.getElementById('winnerName');
const winnerScoreDisplay = document.getElementById('winnerScoreDisplay');
const podium = document.getElementById('podium');

// Utility Functions
function showScreen(screen) {
  [waitingScreen, questionScreen, scoreboardScreen, winnerScreen].forEach(s => {
    s.classList.remove('show');
    s.style.display = 'none';
  });

  screen.style.display = 'flex';
  screen.classList.add('show');
}

function updatePlayersList(players) {
  playersList.innerHTML = '';

  if (players.length === 0) {
    playersList.innerHTML = '<p style="color: var(--text-secondary); font-size: 18px;">No players yet...</p>';
    return;
  }

  players.forEach((player, index) => {
    const badge = document.createElement('div');
    badge.className = 'player-badge';
    badge.style.animationDelay = `${index * 0.1}s`;
    badge.textContent = player;
    playersList.appendChild(badge);
  });

  statusText.textContent = `${players.length} player${players.length !== 1 ? 's' : ''} connected`;
}

function updateScoreboard(scores) {
  displayState.scores = scores;
  scoreboardList.innerHTML = '';

  if (scores.length === 0) {
    scoreboardList.innerHTML = '<p style="color: var(--text-secondary); font-size: 24px; text-align: center;">No scores yet...</p>';
    return;
  }

  scores.forEach((score, index) => {
    const item = document.createElement('div');
    item.className = 'score-item';
    item.style.animationDelay = `${index * 0.1}s`;

    // Medal for top 3
    let medal = '';
    if (index === 0) medal = '🥇';
    else if (index === 1) medal = '🥈';
    else if (index === 2) medal = '🥉';

    // Rank ordinal suffix
    const getRankSuffix = (rank) => {
      const suffixes = ['th', 'st', 'nd', 'rd'];
      const v = rank % 100;
      return rank + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
    };

    item.innerHTML = `
      ${medal ? `<div class="medal">${medal}</div>` : `<div class="rank">${getRankSuffix(score.rank)}</div>`}
      <div class="group-info">
        <div class="group-name">${score.groupName}</div>
        <div class="group-stats">${score.correctAnswers} correct • ${score.wrongAnswers} wrong</div>
      </div>
      <div class="score">${score.totalScore}</div>
    `;

    scoreboardList.appendChild(item);
  });
}

function showWinnerScreen(data) {
  if (data.finalScores.length === 0) {
    return;
  }

  const winner = data.finalScores[0];
  winnerName.textContent = winner.groupName;
  winnerScoreDisplay.textContent = `${winner.totalScore} points`;

  // Podium (top 3)
  podium.innerHTML = '';
  const topThree = data.finalScores.slice(0, 3);

  // Reorder for podium display (2nd, 1st, 3rd)
  const podiumOrder = topThree.length === 3
    ? [topThree[1], topThree[0], topThree[2]]
    : topThree.length === 2
    ? [topThree[1], topThree[0]]
    : [topThree[0]];

  podiumOrder.forEach((score, index) => {
    if (!score) return;

    const place = document.createElement('div');
    place.className = 'podium-place';

    const medals = ['🥇', '🥈', '🥉'];
    const actualRank = score.rank - 1;

    place.innerHTML = `
      <div class="podium-bar">
        <div class="podium-rank">${medals[actualRank] || score.rank}</div>
        <div class="podium-name">${score.groupName}</div>
        <div class="podium-score">${score.totalScore}</div>
      </div>
    `;

    podium.appendChild(place);
  });

  showScreen(winnerScreen);

  // 🎉 Trigger confetti celebration
  if (window.confetti) {
    setTimeout(() => window.confetti.start(5000), 500);
  }
}

function startTimer(duration) {
  displayState.timeRemaining = duration;
  timerDisplay.textContent = duration;
  timerDisplay.classList.remove('warning', 'danger');

  // Clear any existing timer
  if (displayState.timerInterval) {
    clearInterval(displayState.timerInterval);
  }

  displayState.timerInterval = setInterval(() => {
    displayState.timeRemaining--;
    timerDisplay.textContent = displayState.timeRemaining;

    // Update timer color
    if (displayState.timeRemaining <= 5) {
      timerDisplay.classList.add('danger');
      timerDisplay.classList.remove('warning');
    } else if (displayState.timeRemaining <= 10) {
      timerDisplay.classList.add('warning');
      timerDisplay.classList.remove('danger');
    }

    // Time's up
    if (displayState.timeRemaining <= 0) {
      clearInterval(displayState.timerInterval);
      displayState.timerInterval = null;
      timerDisplay.textContent = "Time's up!";
    }
  }, 1000);
}

function stopTimer() {
  if (displayState.timerInterval) {
    clearInterval(displayState.timerInterval);
    displayState.timerInterval = null;
  }
}

// Socket Event Handlers
socket.on('connect', () => {
  console.log('✅ Display connected to server');
  statusText.textContent = 'Connected - Waiting for players...';

  // Request current game status
  socket.emit('game:get-status');
});

socket.on('disconnect', () => {
  console.log('❌ Display disconnected');
  statusText.textContent = 'Disconnected - Please refresh';
});

socket.on('game:state-update', (data) => {
  console.log('📊 Game state update:', data);

  updatePlayersList(data.activePlayers);

  if (data.status === 'waiting') {
    statusText.textContent = 'Waiting for game to start...';
    showScreen(waitingScreen);
  }
});

socket.on('game:started', (data) => {
  console.log('🎮 Game started');
  statusText.textContent = 'Game in progress';
});

socket.on('question:show', (data) => {
  console.log('📝 Showing question:', data);

  displayState.currentQuestion = data;

  questionNumber.textContent = `Question ${data.questionNumber} of ${data.totalQuestions}`;
  questionText.textContent = data.questionText;

  showScreen(questionScreen);
  startTimer(data.timeLimit);
});

socket.on('question:results', (data) => {
  console.log('📊 Question results:', data);

  stopTimer();

  // Show results briefly, then scoreboard
  setTimeout(() => {
    socket.emit('scoreboard:get');
  }, 2000);
});

socket.on('scoreboard:update', (data) => {
  console.log('📈 Scoreboard update:', data);

  updateScoreboard(data.scores);
  showScreen(scoreboardScreen);
  statusText.textContent = 'Current Standings';
});

socket.on('game:finished', (data) => {
  console.log('🏁 Game finished:', data);

  stopTimer();
  statusText.textContent = 'Game Finished!';

  // Show final scoreboard first
  updateScoreboard(data.finalScores);
  showScreen(scoreboardScreen);

  // Then show winner after 3 seconds
  setTimeout(() => {
    showWinnerScreen(data);
  }, 3000);
});

socket.on('game:reset', () => {
  console.log('🔄 Game reset');
  location.reload();
});

socket.on('error', (data) => {
  console.error('❌ Error:', data);
});

// Manual scoreboard refresh (for debugging)
window.refreshScoreboard = function() {
  socket.emit('scoreboard:get');
};

// Initial state
showScreen(waitingScreen);
console.log('🎮 Display ready');
