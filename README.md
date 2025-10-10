# 🎮 Teams Quiz Game

Kahoot-like interactive quiz game designed for Microsoft Teams presentations. Boost student engagement with group competition, real-time scoring, and live leaderboard!

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-green)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 🎯 Core Features
- ✅ **Real-time Multiplayer** - Socket.io powered support for up to 6 groups simultaneously
- ✅ **Customizable Questions** - Easy question management with admin panel (add/edit/delete)
- ✅ **Auto-scoring System** - Smart scoring with speed bonus calculations
- ✅ **Live Scoreboard** - Real-time score updates optimized for Teams screen sharing
- ✅ **Timer System** - Customizable time limits for each question
- ✅ **Responsive Design** - Mobile, tablet, and desktop compatible

### 🎨 Design & UX
- 🎪 **Fun yet Minimalist** - Modern, clean, and colorful interface
- 🎆 **Smooth Animations** - Confetti effects, transitions, and micro-interactions
- 🌈 **Accessible** - High contrast, large fonts, keyboard navigation
- 📱 **Teams Compatible** - Optimized for screen sharing + browser participation

---

## 🚀 Quick Start

### Requirements
- **Node.js** v16 or higher ([Download](https://nodejs.org))
- **npm** (comes with Node.js)
- **ngrok** account ([Free Sign Up](https://ngrok.com/signup))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/BogacUlker/teams-quiz-game.git
cd teams-quiz-game

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

**Output:**
```
✅ Server running: http://localhost:3000

📋 Admin Panel: http://localhost:3000/admin
📺 Display (Scoreboard): http://localhost:3000/display
🎮 Player: http://localhost:3000/player

⚠️  Don't forget to open ngrok tunnel for participants!
```

### Ngrok Tunnel (For Participants)

In a separate terminal window:

```bash
ngrok http 3000
```

Copy the `https://abc123.ngrok.io` link and paste it in Teams chat.

---

## 📖 Usage Guide

### 1️⃣ Preparing the Game (Teacher)

1. Open **admin panel**: `http://localhost:3000/admin`
2. Click **Add Question** button
3. Fill in question details:
   - Question text
   - 4 options (A, B, C, D)
   - Correct answer
   - Time limit (10-60 seconds)
4. Click **Save**
5. Add 5-10 questions

### 2️⃣ Starting Game on Teams

1. Start **screen sharing** (in Teams)
2. Open **Display**: `http://localhost:3000/display`
3. Paste **ngrok link** in Teams chat:
   ```
   🎮 Join the game: https://abc123.ngrok.io
   👥 Enter with your group name!
   ```
4. Click **"Start Game"** in admin panel
5. Wait for groups to join
6. Click **"Show First Question"**

### 3️⃣ Joining (Student)

1. Click the **link** in chat
2. Enter **group name** (e.g., "Group A")
3. Click **"Join"**
4. Wait on the waiting screen
5. **Answer questions** when the game starts!

---

## 🎮 Game Flow

```
Setup → Join → Q1 → Answer → Result → ... → QN → Final Scoreboard
  ↓      ↓      ↓       ↓        ↓             ↓         ↓
Admin  Chat  Display  Player   Points      Display   Winner
Panel  Link  Question Buttons  Animation   Scoreboard Celebration
```

---

## 📁 Project Structure

```
teams-quiz-game/
├── server/                 # Backend (Node.js + Express + Socket.io)
│   ├── index.js           # Main server file
│   ├── game-manager.js    # Game logic
│   └── socket-handler.js  # Socket.io events
│
├── public/                 # Frontend (HTML/CSS/JS)
│   ├── admin/             # Admin panel
│   ├── display/           # Scoreboard screen
│   ├── player/            # Player interface
│   └── shared/            # Shared files
│
├── data/                   # Data files
│   └── questions.json     # Question bank
│
├── claudedocs/             # Detailed documentation
│   ├── REQUIREMENTS.md
│   ├── TECHNICAL_ARCHITECTURE.md
│   └── USER_STORIES.md
│
└── README.md              # This file
```

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Backend** | Node.js, Express, Socket.io |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Real-time** | WebSocket (Socket.io) |
| **Tunnel** | ngrok |
| **Data** | JSON file |

---

## 🎨 Design

### Color Palette
```css
--primary: #7C3AED     /* Purple - Primary */
--secondary: #3B82F6   /* Blue - Secondary */
--success: #10B981     /* Green - Correct answers */
--error: #EF4444       /* Red - Wrong answers */
--background: #F9FAFB  /* Light gray - Background */
```

### Animations
- 🎉 **Confetti celebration** - Canvas-based particle system for winner announcement
- 📊 **Smooth transitions** - Scale-in, slide-up, fade effects with stagger delays
- ⏱️ **Pulse timer** - Color-coded countdown (green → yellow → red)
- 🎯 **Interactive buttons** - Lift on hover, bounce on click
- ✨ **Loading states** - Shimmer effects for better UX

---

## 📚 Documentation

### Complete Guides

- 📘 [**Deployment Guide**](./DEPLOYMENT_GUIDE.md) - Complete setup and deployment instructions
- ✅ [**Testing Guide**](./TESTING_GUIDE.md) - Comprehensive testing checklist and scenarios

### Technical Documentation

For detailed technical documentation, check the [`claudedocs/`](./claudedocs/) folder:

- [**Requirements Document**](./claudedocs/REQUIREMENTS.md) - Functional and technical requirements
- [**Technical Architecture**](./claudedocs/TECHNICAL_ARCHITECTURE.md) - System architecture, APIs, data models
- [**User Stories**](./claudedocs/USER_STORIES.md) - User stories, acceptance criteria, test scenarios

---

## 🔧 Development

### Local Development

```bash
# Development mode (auto-reload)
npm run dev

# Production mode
npm start

# Test (coming soon)
npm test
```

### Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
NGROK_AUTH_TOKEN=your_token_here
```

---

## 🐛 Troubleshooting

### Problem: "Cannot find module 'express'"
**Solution:** Run `npm install`

### Problem: Participants can't connect
**Solution:**
1. Make sure ngrok tunnel is open
2. Verify you shared the correct link
3. Check firewall settings

### Problem: Scoreboard not updating
**Solution:**
1. Check browser console for errors
2. Test Socket.io connection
3. Refresh the page

For more issues, visit the [Issues](https://github.com/BogacUlker/teams-quiz-game/issues) page.

---

## 🗺️ Roadmap

### ✅ v1.0 - Complete
- [x] ✅ Step 1: Backend setup (Node.js + Express + Socket.io)
- [x] ✅ Step 2: Player interface with real-time game logic
- [x] ✅ Step 3: Scoreboard display for screen sharing
- [x] ✅ Step 4: Admin panel with question CRUD
- [x] ✅ Step 5: Animations, polish, and production readiness
  - [x] Confetti celebration system
  - [x] Enhanced animations across all interfaces
  - [x] Complete responsive design (mobile/tablet/desktop)
  - [x] Loading states and smooth transitions
  - [x] Comprehensive testing and deployment guides

### v1.1 - Coming Soon
- [ ] CSV export (results)
- [ ] Dark mode toggle
- [ ] Question categories/tags
- [ ] Streak bonus system
- [ ] Sound effects

### v2.0 - Future
- [ ] User accounts and authentication
- [ ] Quiz templates library
- [ ] Detailed analytics dashboard
- [ ] Multi-language support
- [ ] Question import from CSV/JSON

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

For more details, see [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

---

## 👤 Author

**Boğaç Ülker**
- GitHub: [@BogacUlker](https://github.com/BogacUlker)
- Email: A00047387@myTUDublin.ie

---

## 🙏 Acknowledgments

- [Kahoot!](https://kahoot.com) - Inspiration
- [Socket.io](https://socket.io) - Real-time magic
- [ngrok](https://ngrok.com) - Tunnel wizardry
- [Canvas Confetti](https://www.kirilv.com/canvas-confetti/) - Celebration animations

---

## 📸 Screenshots

> Coming soon - Game screenshots will be added

---

<div align="center">

**[⭐ Star this repo](https://github.com/BogacUlker/teams-quiz-game)** • **[🐛 Report Bug](https://github.com/BogacUlker/teams-quiz-game/issues)** • **[💡 Request Feature](https://github.com/BogacUlker/teams-quiz-game/issues)**

Made with ❤️ for educators and students

</div>
