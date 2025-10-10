# Deployment Guide - Teams Quiz Game

Complete guide for deploying and using the quiz game in your presentation.

## Local Development Setup

### Prerequisites
- Node.js v16 or higher
- npm (comes with Node.js)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation
```bash
# Clone the repository
git clone https://github.com/BogacUlker/teams-quiz-game.git
cd teams-quiz-game

# Install dependencies
npm install

# Start the server
npm start
```

Server will start at `http://localhost:3000`

## Using with Microsoft Teams Online Presentation

### Option 1: Local Network (Same WiFi)

**Best for**: Students in the same room or on same network

1. **Find Your Local IP Address**

   **Mac/Linux:**
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

   **Windows:**
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., `192.168.1.100`)

2. **Start the Server**
   ```bash
   npm start
   ```

3. **Share the URL with Students**
   - Admin Panel (for you): `http://YOUR_IP:3000/admin`
   - Display (share screen): `http://YOUR_IP:3000/display`
   - Players (students): `http://YOUR_IP:3000/player`

4. **Firewall Configuration**
   - Allow port 3000 through your firewall
   - On Mac: System Preferences → Security & Privacy → Firewall → Firewall Options
   - On Windows: Control Panel → Windows Defender Firewall → Allow an app

**Limitations**: Only works if everyone is on the same network

### Option 2: ngrok Tunnel (Recommended for Teams)

**Best for**: Remote students, Teams online presentations, different networks

1. **Install ngrok**

   **Mac (with Homebrew):**
   ```bash
   brew install ngrok
   ```

   **Windows/Linux:**
   - Download from https://ngrok.com/download
   - Unzip and move to a directory in your PATH

2. **Sign Up for ngrok Account** (Free)
   - Visit https://dashboard.ngrok.com/signup
   - Get your auth token from https://dashboard.ngrok.com/get-started/your-authtoken

3. **Configure ngrok**
   ```bash
   ngrok config add-authtoken YOUR_AUTH_TOKEN
   ```

4. **Start Your Server**
   ```bash
   npm start
   ```

5. **In a New Terminal, Start ngrok**
   ```bash
   ngrok http 3000
   ```

6. **Copy the Forwarding URL**
   ```
   Forwarding  https://abc123.ngrok.io -> http://localhost:3000
   ```

7. **Share URLs with Students**
   - Admin Panel: `https://abc123.ngrok.io/admin`
   - Display: `https://abc123.ngrok.io/display`
   - Players: `https://abc123.ngrok.io/player`

**Advantages**:
- Works from anywhere
- Students can join from home
- HTTPS secure connection
- Works perfectly with Teams

**Limitations**:
- Free tier has session time limits
- URL changes each time (unless paid plan)

## Presentation Setup Workflow

### Before the Presentation

1. **Prepare Questions**
   - Open Admin Panel
   - Add 5-10 questions using the "Add Question" button
   - Set appropriate time limits (15-30 seconds recommended)
   - Set point values (1000 points standard)
   - Test questions for clarity

2. **Test the System**
   - Open one player window
   - Join with a test name
   - Start game from admin panel
   - Go through one question
   - Verify display screen works correctly

3. **Prepare Your Screens**
   - **Screen 1** (share to Teams): Display screen (http://YOUR_URL/display)
   - **Screen 2** (private): Admin panel (http://YOUR_URL/admin)
   - Optional: Keep a player window open for testing

### During the Presentation

1. **Share the Player URL**
   - Post in Teams chat: `http://YOUR_URL/player`
   - Or display QR code (use qr-code generator online)
   - Give students 2-3 minutes to join

2. **Monitor Joined Players**
   - Watch admin panel "Connected Players" section
   - Display screen will also show player list
   - Announce when you see players joining

3. **Start the Game**
   - Click "Start Game" in admin panel
   - Question automatically appears on display
   - Students see question on their devices
   - Timer starts automatically

4. **Question Flow**
   - Students answer on their devices
   - Watch timer countdown on display
   - Wait for timer to reach 0 or most students to answer
   - Click "Show Results" to see scoreboard
   - Click "Next Question" to continue

5. **Repeat for All Questions**
   - Continue through all prepared questions
   - Scoreboard shows running totals
   - Display screen shows current standings

6. **End Game and Show Winner**
   - After final question, click "Show Results"
   - Click "End Game"
   - Winner screen appears with confetti! 🎉
   - Top 3 groups displayed on podium

7. **Optional: Play Again**
   - Click "Reset Game" in admin panel
   - Students will return to join screen
   - Can start a new game with same or different questions

## Interface Guide

### Admin Panel (Teacher Control)

**Game Controls**
- **Start Game**: Begin the quiz (requires questions and players)
- **Next Question**: Move to next question
- **Show Results**: Display scoreboard
- **End Game**: Finish and show winner
- **Reset**: Clear all data and restart

**Connected Players**
- Real-time list of joined groups
- Shows current scores
- Updates automatically

**Game Statistics**
- Total questions count
- Current question number
- Active players count

**Questions Manager**
- View all questions
- Add new questions
- Edit existing questions
- Delete questions
- Question form includes:
  - Question text
  - 4 answer options
  - Correct answer selection
  - Time limit (5-120 seconds)
  - Points value (100-10000)

### Display Screen (Share to Students)

**Waiting Screen**
- Shows joined players
- Displays game status
- Updates in real-time

**Question Screen**
- Large question text
- Countdown timer
- Question number
- Color-coded timer (green → yellow → red)

**Scoreboard**
- All players ranked by score
- Gold/silver/bronze for top 3
- Shows current scores
- Animated entrance

**Winner Screen**
- Trophy and winner name
- Final score
- Podium with top 3
- Confetti celebration! 🎉

### Player Interface (Students)

**Join Screen**
- Group name input (2-30 characters)
- Join game button
- Error messages for validation

**Waiting Screen**
- Shows group name
- "Waiting for game to start" message
- Connection status

**Game Screen**
- Question text
- 4 answer buttons
- Timer countdown
- Can select one answer
- Shows "selected" state
- Disabled after answering

**Results Screen**
- Individual result (correct/incorrect)
- Points earned
- Total score
- Current rank
- Correct answers count

## Tips for Success

### Question Design
- **Keep questions short**: 1-2 sentences maximum
- **Clear options**: Make answers distinct
- **Appropriate difficulty**: Match to student level
- **Time limits**: 15s for easy, 30s for harder questions
- **Point values**: Use 1000 as standard, increase for harder questions

### Presentation Best Practices
- **Test beforehand**: Run through entire flow before class
- **Clear instructions**: Show students how to join
- **Time buffer**: Allow 2-3 minutes for joining
- **Visible display**: Ensure screen share is clear and readable
- **Internet check**: Verify stable connection
- **Backup plan**: Have questions ready on slides just in case

### Engagement Strategies
- **Group competition**: 4-6 groups works best
- **Mix difficulty**: Start easy, increase challenge
- **Speed bonus**: Encourages quick thinking
- **Celebration**: Use confetti for excitement
- **Debrief**: Discuss answers after each question

### Technical Tips
- **Close unnecessary apps**: Free up system resources
- **Stable internet**: Use wired connection if possible
- **Modern browser**: Chrome or Firefox recommended
- **Screen resolution**: Display screen optimized for projection
- **Volume control**: Mute notifications during presentation

## Troubleshooting

### Server Won't Start
```bash
# Check if port 3000 is already in use
lsof -i :3000

# Kill the process if needed
kill -9 <PID>

# Or use a different port
PORT=3001 npm start
```

### Students Can't Connect
- Verify server is running
- Check firewall settings
- Confirm URL is correct (include http:// or https://)
- Test URL yourself in incognito window
- For ngrok: Ensure tunnel is active

### Scores Not Updating
- Check browser console for errors
- Verify Socket.io connection
- Refresh all screens
- Restart game if needed

### Display Not Showing
- Confirm screen sharing is active in Teams
- Check display URL is correct
- Refresh browser window
- Verify display screen is selected (not admin)

### Confetti Not Appearing
- Check browser console for errors
- Verify confetti.js is loaded
- Test in different browser
- May not work in some strict corporate networks

### Performance Issues
- Close unnecessary browser tabs
- Reduce number of concurrent players
- Use simpler animations
- Check internet connection speed

## Advanced Configuration

### Custom Port
```bash
PORT=8080 npm start
```

### Custom Questions
Edit `data/questions.json` directly with JSON editor

### Scoring Algorithm
Base points + speed bonus (up to 500 points)
- Faster answers get higher bonus
- Wrong answers get 0 points
- Timeout gets 0 points

### Session Persistence
Questions are saved to `data/questions.json`
Game state is in-memory (resets on server restart)

## Support and Updates

**GitHub Repository**: https://github.com/BogacUlker/teams-quiz-game

**Issues**: Report bugs or request features through GitHub Issues

**Documentation**:
- [README.md](README.md) - Project overview
- [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) - System design
- [TESTING_GUIDE.md](TESTING_GUIDE.md) - Testing procedures

## Appendix: Quick Reference Commands

```bash
# Start development
npm start

# Use different port
PORT=8080 npm start

# Start ngrok tunnel
ngrok http 3000

# Find local IP (Mac/Linux)
ifconfig | grep "inet "

# Find local IP (Windows)
ipconfig

# Check what's using port 3000
lsof -i :3000
```

---

**Ready to Quiz!** 🎮 Follow this guide and you'll have an engaging, interactive quiz game for your Teams presentation.
