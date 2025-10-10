# Requirements Document - Quiz Game

## 📋 Project Overview

**Project Name:** Teams Quiz Game (Kahoot-like)
**Version:** 1.0
**Date:** October 10, 2025
**Status:** Planning Phase

### Purpose
To develop a customizable quiz game to be used at the end of presentations conducted via Microsoft Teams, enabling competition between classroom groups.

### Target Users
- **Primary:** Teachers / Instructors (Admin)
- **Secondary:** Students / Participants (4-6 groups)

---

## 🎯 Functional Requirements

### FR-1: Game Management

#### FR-1.1: Game Launch
- **Requirement:** Teacher should be able to start the game on their local computer
- **Success Criteria:** All services should start with a single command (npm start)
- **Output:** Admin panel, Display screen, and Player access link

#### FR-1.2: Game Control
- **Requirement:** Teacher should be able to start, pause, and end the game
- **Success Criteria:** Single-button control from admin panel
- **States:**
  - Waiting (Waiting for players)
  - Active (Game in progress)
  - Paused (Paused)
  - Finished (Finished)

#### FR-1.3: Participant Management
- **Requirement:** Participants should be able to join the game with group names
- **Success Criteria:**
  - Maximum 4-6 groups
  - Each group enters with unique name
  - Duplicate group names must be blocked
  - Active groups should be visible in admin panel

---

### FR-2: Question Management

#### FR-2.1: Adding Questions
- **Requirement:** Teacher should be able to add questions before the game
- **Question Format:**
  ```json
  {
    "id": "unique-id",
    "question": "Question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0-3,
    "timeLimit": 10-60 seconds,
    "points": 100-1000
  }
  ```
- **Success Criteria:**
  - GUI-based addition from admin panel
  - Between 5-10 questions
  - Separate time setting for each question

#### FR-2.2: Editing/Deleting Questions
- **Requirement:** Added questions should be editable or deletable
- **Success Criteria:** List view in admin panel with edit/delete buttons

#### FR-2.3: Question Display
- **Requirement:** Questions should appear on all screens in sequence
- **Screens:**
  - **Player:** Question + 4 option buttons + timer
  - **Display:** Question text + question number + timer
- **Success Criteria:** Real-time synchronization (Socket.io)

---

### FR-3: Answer Mechanism

#### FR-3.1: Submitting Answers
- **Requirement:** Participants should be able to select one of A/B/C/D options from their screens
- **Constraints:**
  - Answering should close when time expires
  - Each group can answer once
  - Answer change: Can be done before time expires
- **Success Criteria:** Button click + visual feedback (selected state)

#### FR-3.2: Answer Evaluation
- **Requirement:** System should automatically evaluate correct/incorrect answers
- **Scoring Algorithm:**
  ```
  correct_answer = base_points (e.g., 1000)
  speed_bonus = (remaining_time / total_time) * bonus_points (e.g., 500)
  total = correct_answer ? (base_points + speed_bonus) : 0
  ```
- **Success Criteria:** Instant score calculation and scoreboard update

#### FR-3.3: Result Display
- **Requirement:** Correct answer should be displayed after each question
- **Displays:**
  - Correct answer green highlight
  - Wrong selection red highlight
  - Score gain animation
- **Success Criteria:** 3-second result screen → next question

---

### FR-4: Scoreboard & Leaderboard

#### FR-4.1: Real-time Score
- **Requirement:** Updated score table should be displayed after each question
- **Display Screen:**
  ```
  🏆 LEADERBOARD
  🥇 Group A    →  2450 points
  🥈 Group B    →  2180 points
  🥉 Group C    →  1820 points
  4️⃣  Group D    →  1500 points
  ```
- **Success Criteria:** Ranking change with smooth animation

#### FR-4.2: Final Scores
- **Requirement:** Winning group should be celebrated at game end
- **Display:**
  - Confetti animation
  - Highlighted winning group
  - Final scores of all groups
- **Success Criteria:** Visually appealing final screen

---

### FR-5: Data Management

#### FR-5.1: Data Storage
- **Requirement:** Questions should be stored in JSON file
- **File Structure:**
  ```
  data/
    └── questions.json
  ```
- **Success Criteria:** Manual editing possible, loaded on application restart

#### FR-5.2: Result Saving (Optional)
- **Requirement:** Game results should be exportable as CSV
- **Format:**
  ```csv
  Group Name, Total Score, Correct Count, Wrong Count
  Group A, 2450, 8, 2
  ```
- **Success Criteria:** "Export Results" button in admin panel

---

## 🎨 Non-Functional Requirements

### NFR-1: Performance
- **NFR-1.1:** Question transition should occur with maximum 200ms delay
- **NFR-1.2:** Should support 6 simultaneous group connections
- **NFR-1.3:** Timer should work with maximum 100ms deviation

### NFR-2: Usability
- **NFR-2.1:** Admin panel: Questions should be addable in 5 minutes
- **NFR-2.2:** Participant screen: Participation should be completed in 10 seconds
- **NFR-2.3:** Large, clickable buttons (minimum 60px height)

### NFR-3: Design
- **NFR-3.1:** Fun but minimalist design principle
- **NFR-3.2:** Color palette:
  - Primary: Purple (#7C3AED)
  - Secondary: Blue (#3B82F6)
  - Success: Green (#10B981)
  - Error: Red (#EF4444)
- **NFR-3.3:** Smooth animations (max 300ms transition)
- **NFR-3.4:** Responsive design (mobile + desktop)

### NFR-4: Accessibility
- **NFR-4.1:** Large fonts (for Teams screen sharing)
- **NFR-4.2:** High contrast (WCAG AA standard)
- **NFR-4.3:** Keyboard navigation support

### NFR-5: Reliability
- **NFR-5.1:** Automatic reconnect in case of connection loss
- **NFR-5.2:** Validation against invalid input
- **NFR-5.3:** Graceful error handling in case of crash

### NFR-6: Portability
- **NFR-6.1:** macOS, Windows, Linux support
- **NFR-6.2:** Modern browser support (Chrome, Firefox, Safari, Edge)
- **NFR-6.3:** Minimum system requirement: Node.js v16+

---

## 🚀 Use Case Scenarios

### UC-1: Game Preparation
**Actor:** Teacher
**Precondition:** Node.js installed, project downloaded
**Flow:**
1. Runs `npm install` in terminal (first time)
2. Starts server with `npm start` command
3. Opens `http://localhost:3000/admin` address
4. Clicks "Add New Question" button
5. Fills in question information (text, options, correct answer, time)
6. Presses "Save" button
7. Adds 5-10 questions
8. Sees "Questions Ready" status

**Success Result:** Ready to start game

---

### UC-2: Starting Game in Teams
**Actor:** Teacher
**Precondition:** Questions added, Teams meeting active
**Flow:**
1. Starts screen sharing in Teams
2. Shares `http://localhost:3000/display` address (Scoreboard)
3. Copies ngrok link shown in terminal
4. Pastes in Teams chat: "Join with your group name: https://abc123.ngrok.io"
5. Presses "Start Game" button from admin panel
6. Waits for participants to join
7. Presses "Show First Question" button when all groups have joined

**Success Result:** Game starts, first question is displayed

---

### UC-3: Participant Joining Game
**Actor:** Student (Group representative)
**Precondition:** In Teams meeting, link shared
**Flow:**
1. Clicks link in chat
2. Game page opens in browser
3. Sees "Your Group Name" input field
4. Enters group name (e.g., "Group A")
5. Presses "Join" button
6. Sees "Waiting..." message
7. Sees first question when game starts

**Success Result:** Group successfully joins game

---

### UC-4: Answering Questions
**Actor:** Student
**Precondition:** Game started, question on screen
**Flow:**
1. Sees question and 4 options on screen
2. Discusses with group while timer counts
3. Clicks button of decided option
4. Button highlights (selected indicator)
5. Can click another button if changes mind before time expires
6. Answers lock when time expires
7. Correct answer highlights green, wrong selection highlights red
8. Earned points shown with animation
9. Sees scoreboard update

**Success Result:** Answer recorded, points added

---

### UC-5: Ending Game
**Actor:** Teacher
**Precondition:** All questions answered
**Flow:**
1. Final scoreboard automatically displayed after last question
2. Winning group celebrated with confetti
3. Presses "Export Results" button in admin panel
4. CSV file downloads
5. Presses "End Game" button
6. All connections close

**Success Result:** Game ends, results saved

---

## 📊 Technical Constraints

### TK-1: Platform Constraints
- **TK-1.1:** Must run on local computer (no cloud hosting)
- **TK-1.2:** Must be compatible with Microsoft Teams
- **TK-1.3:** Must use Ngrok or similar tunnel service

### TK-2: Technology Constraints
- **TK-2.1:** Node.js backend (Express + Socket.io)
- **TK-2.2:** Vanilla JavaScript frontend (framework optional)
- **TK-2.3:** JSON file-based data storage

### TK-3: Resource Constraints
- **TK-3.1:** Maximum 6 simultaneous group connections
- **TK-3.2:** Maximum 10 questions/game
- **TK-3.3:** Minimal dependencies (lightweight)

---

## ✅ Acceptance Criteria

### AC-1: Game Flow
- [ ] Teacher can start game via terminal
- [ ] Participants can join via browser
- [ ] Questions are displayed in sequence
- [ ] Timer works correctly
- [ ] Scoring is done automatically
- [ ] Scoreboard updates in real-time

### AC-2: Admin Panel
- [ ] Questions can be added, edited, deleted
- [ ] Game can be started, paused, ended
- [ ] Active groups can be viewed
- [ ] Results can be exported

### AC-3: Participant Experience
- [ ] Can log in with group name
- [ ] Questions appear clearly (mobile + desktop)
- [ ] Buttons are easily clickable
- [ ] Correct/incorrect feedback given instantly
- [ ] Scoreboard constantly updated

### AC-4: Design
- [ ] Fun but minimalist appearance
- [ ] Smooth animations
- [ ] Responsive design
- [ ] Accessible (large font, high contrast)

### AC-5: Teams Compatibility
- [ ] Scoreboard can be displayed via screen sharing
- [ ] Participants can join game while Teams is open
- [ ] Connection problems at minimum level

---

## 📝 Version History

| Version | Date | Change | Author |
|---------|------|--------|--------|
| 1.0 | 2025-10-10 | Initial version - all requirements | Claude & Bogaç |

---

## 🔗 Related Documents
- [Technical Architecture](./TECHNICAL_ARCHITECTURE.md)
- [User Stories](./USER_STORIES.md)
- [README](../README.md)
