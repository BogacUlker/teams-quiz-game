# Technical Architecture Document - Quiz Game

## 🏗️ System Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    TEACHER'S COMPUTER                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Node.js Backend (localhost:3000)          │ │
│  │                                                         │ │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │ │
│  │  │   Express   │  │  Socket.io   │  │     Game     │  │ │
│  │  │   Server    │  │   Real-time  │  │   Manager    │  │ │
│  │  └─────────────┘  └──────────────┘  └──────────────┘  │ │
│  │                                                         │ │
│  │  ┌─────────────────────────────────────────────────┐  │ │
│  │  │           Data Layer (File System)              │  │ │
│  │  │  • questions.json (question bank)               │  │ │
│  │  │  • game-state.json (game state - optional)      │  │ │
│  │  └─────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                Frontend (Browser Tabs)                 │ │
│  │                                                         │ │
│  │  /admin     →  Question management + Game control     │ │
│  │  /display   →  Scoreboard (for screen sharing)        │ │
│  │  /player    →  Testing purposes (local)               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          ↓
                    (ngrok tunnel)
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  INTERNET (Public URL)                       │
│              https://abc123.ngrok.io                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                    PARTICIPANTS (4-6 Groups)                 │
│                                                              │
│  Browser → /player endpoint → Socket.io connection          │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Group A    │  │   Group B    │  │   Group C    │      │
│  │  (Mobile)    │  │  (Laptop)    │  │  (Tablet)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Technology Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | Runtime environment |
| Express | 4.18+ | HTTP server and routing |
| Socket.io | 4.6+ | Real-time websocket communication |
| cors | 2.8+ | Cross-origin resource sharing |
| dotenv | 16.0+ | Environment variable management |

### Frontend
| Technology | Purpose |
|-----------|---------|
| HTML5 | Structural markup |
| CSS3 | Styling and animations |
| Vanilla JavaScript | Interactivity and Socket.io client |
| Socket.io Client | Real-time server communication |

### DevOps & Tools
| Tool | Purpose |
|------|---------|
| ngrok | Exposing local server to internet |
| Git | Version control |
| npm | Package management |

---

## 📂 Project Structure

```
kahoot-game/
│
├── server/                      # Backend code
│   ├── index.js                 # Main server file (Express setup)
│   ├── game-manager.js          # Game logic and state management
│   ├── socket-handler.js        # Socket.io event handlers
│   └── utils/
│       ├── question-loader.js   # Question loading from JSON
│       └── scoring.js           # Scoring algorithms
│
├── public/                      # Static frontend files
│   │
│   ├── admin/                   # Admin panel
│   │   ├── index.html          # Main page
│   │   ├── styles.css          # Admin panel styling
│   │   └── app.js              # Admin logic (question CRUD, game control)
│   │
│   ├── display/                 # Scoreboard screen
│   │   ├── index.html          # Scoreboard markup
│   │   ├── styles.css          # Scoreboard styling + animations
│   │   └── app.js              # Real-time score updates
│   │
│   ├── player/                  # Participant interface
│   │   ├── index.html          # Player markup
│   │   ├── styles.css          # Player styling (responsive)
│   │   └── app.js              # Answer logic
│   │
│   └── shared/                  # Common files
│       ├── socket-client.js    # Socket.io client wrapper
│       ├── animations.js       # Confetti and animation utilities
│       └── common-styles.css   # Common CSS variables
│
├── data/                        # Data files
│   ├── questions.json          # Question bank
│   └── results/                # Game results (optional)
│       └── game-{timestamp}.csv
│
├── claudedocs/                  # Documentation
│   ├── REQUIREMENTS.md
│   ├── TECHNICAL_ARCHITECTURE.md
│   └── USER_STORIES.md
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## 🔌 API and Socket Events

### HTTP Endpoints

#### Admin Panel Endpoints
```javascript
GET  /admin              // Admin panel HTML page
GET  /api/questions      // Get all questions
POST /api/questions      // Add new question
PUT  /api/questions/:id  // Update question
DELETE /api/questions/:id // Delete question
```

#### Player Endpoints
```javascript
GET  /player             // Player interface
GET  /display            // Scoreboard screen
```

#### Game Control Endpoints
```javascript
POST /api/game/start     // Start game
POST /api/game/pause     // Pause game
POST /api/game/next      // Move to next question
POST /api/game/end       // End game
GET  /api/game/status    // Get game status
```

---

### Socket.io Events

#### Client → Server Events

```javascript
// Participant connection
socket.emit('player:join', {
  groupName: string,
  timestamp: number
})

// Submit answer
socket.emit('answer:submit', {
  groupName: string,
  questionId: string,
  selectedOption: number,  // 0-3
  timeRemaining: number,   // Remaining time (for bonus calculation)
  timestamp: number
})

// Admin control
socket.emit('game:start', {})
socket.emit('game:next-question', {})
socket.emit('game:pause', {})
socket.emit('game:end', {})
```

#### Server → Client Events

```javascript
// Game state update
socket.emit('game:state-update', {
  status: 'waiting' | 'active' | 'paused' | 'finished',
  currentQuestion: number,
  totalQuestions: number,
  activePlayers: string[]
})

// Show new question
socket.emit('question:show', {
  questionId: string,
  questionText: string,
  options: string[],
  timeLimit: number,
  questionNumber: number,
  totalQuestions: number
})

// Timer update
socket.emit('timer:update', {
  timeRemaining: number
})

// Lock answers (time expired)
socket.emit('answers:locked', {
  questionId: string
})

// Show results
socket.emit('question:results', {
  correctAnswer: number,
  groupScores: [
    {
      groupName: string,
      points: number,
      isCorrect: boolean,
      totalScore: number
    }
  ]
})

// Scoreboard update
socket.emit('scoreboard:update', {
  scores: [
    {
      groupName: string,
      totalScore: number,
      correctAnswers: number,
      rank: number
    }
  ]
})

// Game finished
socket.emit('game:finished', {
  winner: string,
  finalScores: [...],
  totalQuestions: number
})

// Error messages
socket.emit('error', {
  message: string,
  code: string
})
```

---

## 💾 Data Models

### Question Model (questions.json)
```json
{
  "questions": [
    {
      "id": "q1",
      "text": "Which is used to define variables in JavaScript?",
      "options": [
        "var",
        "let",
        "const",
        "All of them"
      ],
      "correctAnswer": 3,
      "timeLimit": 15,
      "points": 1000,
      "category": "JavaScript",
      "difficulty": "easy"
    }
  ]
}
```

### Game State (In-Memory)
```javascript
{
  status: 'waiting' | 'active' | 'paused' | 'finished',
  currentQuestionIndex: number,
  questions: Question[],
  players: Map<socketId, PlayerData>,
  scores: Map<groupName, ScoreData>,
  answers: Map<questionId, Map<groupName, AnswerData>>,
  startTime: timestamp,
  questionStartTime: timestamp
}
```

### Player Data
```javascript
{
  socketId: string,
  groupName: string,
  joinedAt: timestamp,
  isConnected: boolean,
  deviceInfo: {
    userAgent: string,
    isMobile: boolean
  }
}
```

### Score Data
```javascript
{
  groupName: string,
  totalScore: number,
  correctAnswers: number,
  wrongAnswers: number,
  averageResponseTime: number,
  questionScores: [
    {
      questionId: string,
      points: number,
      isCorrect: boolean,
      responseTime: number
    }
  ]
}
```

### Answer Data
```javascript
{
  groupName: string,
  selectedOption: number,
  submittedAt: timestamp,
  responseTime: number,  // milliseconds
  isCorrect: boolean,
  pointsEarned: number
}
```

---

## ⚙️ Core Algorithms

### Scoring Algorithm
```javascript
function calculateScore(question, answer, timeRemaining) {
  const basePoints = question.points || 1000;
  const maxBonus = 500;

  if (!answer.isCorrect) {
    return 0;
  }

  // Speed bonus calculation
  const timeRatio = timeRemaining / question.timeLimit;
  const speedBonus = Math.floor(maxBonus * timeRatio);

  return basePoints + speedBonus;
}
```

### Ranking Algorithm
```javascript
function rankPlayers(scores) {
  return Array.from(scores.values())
    .sort((a, b) => {
      // First by total score
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      // If equal, by correct count
      if (b.correctAnswers !== a.correctAnswers) {
        return b.correctAnswers - a.correctAnswers;
      }
      // Still equal, by average response time
      return a.averageResponseTime - b.averageResponseTime;
    })
    .map((score, index) => ({
      ...score,
      rank: index + 1
    }));
}
```

---

## 🔐 Security Measures

### Input Validation
```javascript
// Group name validation
function validateGroupName(name) {
  if (!name || typeof name !== 'string') {
    throw new Error('Invalid group name');
  }

  if (name.length < 2 || name.length > 30) {
    throw new Error('Group name must be 2-30 characters');
  }

  // XSS protection
  const sanitized = name.replace(/[<>]/g, '');
  return sanitized;
}

// Answer validation
function validateAnswer(answer, question) {
  if (typeof answer !== 'number') {
    throw new Error('Invalid answer type');
  }

  if (answer < 0 || answer >= question.options.length) {
    throw new Error('Answer out of range');
  }

  return answer;
}
```

### Rate Limiting
```javascript
// Spam protection: Max 5 requests per second per group
const rateLimiter = new Map(); // groupName → request timestamps

function checkRateLimit(groupName) {
  const now = Date.now();
  const requests = rateLimiter.get(groupName) || [];

  // Filter requests from last 1 second
  const recentRequests = requests.filter(t => now - t < 1000);

  if (recentRequests.length >= 5) {
    throw new Error('Rate limit exceeded');
  }

  recentRequests.push(now);
  rateLimiter.set(groupName, recentRequests);
}
```

---

## 🚀 Deployment Strategy

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start server
npm start

# 3. Open ngrok tunnel (separate terminal)
ngrok http 3000

# Output:
# Server: http://localhost:3000
# Ngrok: https://abc123.ngrok.io
```

### Production Checklist
- [ ] Environment variables (.env file)
- [ ] CORS settings (add ngrok domain to whitelist)
- [ ] Error logging (console.error → file logging)
- [ ] Socket.io reconnection strategy
- [ ] Graceful shutdown handling
- [ ] Data backup strategy

### System Requirements
```yaml
Minimum:
  - Node.js: v16+
  - RAM: 512MB
  - Disk: 100MB
  - Network: 1 Mbps upload

Recommended:
  - Node.js: v18+
  - RAM: 1GB
  - Disk: 500MB
  - Network: 5 Mbps upload
```

---

## 🧪 Test Strategy

### Unit Tests
```javascript
// game-manager.test.js
describe('GameManager', () => {
  test('calculateScore: correct answer + speed bonus', () => {
    const score = calculateScore(
      { points: 1000, timeLimit: 20 },
      { isCorrect: true },
      15  // 15 seconds remaining
    );
    // Expected: 1000 + (15/20 * 500) = 1375
    expect(score).toBe(1375);
  });

  test('calculateScore: wrong answer = 0 points', () => {
    const score = calculateScore(
      { points: 1000, timeLimit: 20 },
      { isCorrect: false },
      15
    );
    expect(score).toBe(0);
  });
});
```

### Integration Tests
```javascript
// socket-handler.test.js
describe('Socket Events', () => {
  test('player:join → game:state-update should be emitted', (done) => {
    const socket = io('http://localhost:3000');

    socket.emit('player:join', { groupName: 'Test Group' });

    socket.on('game:state-update', (data) => {
      expect(data.activePlayers).toContain('Test Group');
      done();
    });
  });
});
```

### Manual Testing Checklist
- [ ] Admin panel: CRUD operations working?
- [ ] Player: Login → answer → result flow smooth?
- [ ] Display: Scoreboard updating in real-time?
- [ ] Reconnection: Disconnect/reconnect working?
- [ ] Multi-device: Test with 6 different devices simultaneously
- [ ] Teams compatibility: Screen sharing + browser join OK?

---

## 📈 Performance Optimizations

### Frontend
```javascript
// Debouncing: Prevent unnecessary re-renders
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Debounce scoreboard updates
const updateScoreboard = debounce((scores) => {
  renderScoreboard(scores);
}, 200);
```

### Backend
```javascript
// Socket.io broadcast optimization
// Send to entire room (rather than to each client individually)
io.to('game-room').emit('scoreboard:update', data);

// Memory leak prevention: Clean up disconnected sockets
socket.on('disconnect', () => {
  players.delete(socket.id);
  checkAndCleanupEmptyRooms();
});
```

---

## 🔧 Troubleshooting

### Common Issues

#### Problem: Ngrok connection slow
**Solution:**
- Ngrok free tier limits (bandwidth)
- Alternative: localtunnel, serveo.net
- Long-term: Cloudflare Tunnel (free)

#### Problem: Socket.io reconnection errors
**Solution:**
```javascript
// Client-side reconnection config
const socket = io({
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});
```

#### Problem: Timer synchronization loss
**Solution:**
- Use server-side timer
- Broadcast only remaining time to clients
- Client-side countdown for display only

---

## 📚 References

### Technology Documentation
- [Express.js Docs](https://expressjs.com/)
- [Socket.io Docs](https://socket.io/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Ngrok Documentation](https://ngrok.com/docs)

### Design Inspiration
- [Kahoot! Design System](https://kahoot.com/)
- [Material Design Guidelines](https://material.io/design)
- [CSS Animations](https://animista.net/)

---

## 📝 Version History

| Version | Date | Change | Author |
|---------|------|--------|--------|
| 1.0 | 2025-10-10 | Initial version - complete architecture | Claude & Bogaç |
