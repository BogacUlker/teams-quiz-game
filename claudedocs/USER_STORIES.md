# User Stories - Quiz Game

## 👤 User Personas

### Persona 1: Sarah Teacher
**Demographics:**
- Age: 35
- Profession: University lecturer
- Technical Level: Intermediate (Can use terminal, familiar with Node.js)
- Usage Purpose: To increase student participation at the end of online classes

**Goals:**
- Quickly prepare quizzes
- Start the game without dealing with technical issues
- View student participation in real-time
- Save results

**Frustrations:**
- Complex setup processes
- Connection problems
- Students unable to join the game

---

### Persona 2: Michael (Group A Leader)
**Demographics:**
- Age: 22
- Profession: University student
- Device: Laptop (Chrome browser)
- Technical Level: Good (Daily internet user)

**Goals:**
- Join the game quickly
- Communicate effectively with group
- See questions clearly
- Track scores

**Frustrations:**
- Slow loading pages
- Small, unclickable buttons
- Unable to return if connection drops

---

## 📖 User Stories (Epic → Feature → Task)

### Epic 1: Game Preparation and Management

#### US-1.1: Adding Questions
**AS** Sarah Teacher
**I WANT** to easily add questions from the admin panel
**SO THAT** I can quickly prepare the quiz

**Acceptance Criteria:**
- [ ] "Add New Question" button visible
- [ ] Form fields: Question text, 4 options, correct answer, time
- [ ] Validation: Cannot save without filling all fields
- [ ] Success feedback after save (green banner)
- [ ] New question appears in question list

**Tasks:**
```
□ Create admin panel HTML/CSS
□ Design question addition form
□ Write POST /api/questions endpoint
□ Add client-side validation
□ Show success/error feedback
```

---

#### US-1.2: Editing/Deleting Questions
**AS** Sarah Teacher
**I WANT** to edit or delete existing questions
**SO THAT** I can correct mistakes or remove old questions

**Acceptance Criteria:**
- [ ] "Edit" and "Delete" buttons on each question card
- [ ] Edit: Pre-filled form, save changes
- [ ] Delete: Show confirmation modal ("Are you sure?")
- [ ] Question list updates after deletion

**Tasks:**
```
□ Design question list UI (card layout)
□ Add Edit/Delete buttons
□ PUT /api/questions/:id endpoint
□ DELETE /api/questions/:id endpoint
□ Confirmation modal component
```

---

#### US-1.3: Starting Game
**AS** Sarah Teacher
**I WANT** to start the game with a single button
**SO THAT** I can quickly transition during Teams meeting

**Acceptance Criteria:**
- [ ] "Start Game" button visible in admin panel
- [ ] Button disabled: If no questions or game already started
- [ ] Status "Waiting" after starting
- [ ] Participant link automatically displayed (with copy button)

**Tasks:**
```
□ "Start Game" button UI
□ POST /api/game/start endpoint
□ Socket.io 'game:state-update' broadcast
□ Ngrok link display (copy-to-clipboard)
```

---

### Epic 2: Participant Experience

#### US-2.1: Joining Game
**AS** Michael
**I WANT** to easily join the game with my group name
**SO THAT** I can quickly get into the quiz

**Acceptance Criteria:**
- [ ] /player page opens when link is clicked
- [ ] "Your Group Name" input field and "Join" button present
- [ ] Group name must be 2-30 characters
- [ ] Duplicate group name should give error
- [ ] "Waiting..." message and loading animation after joining

**Tasks:**
```
□ Player landing page HTML/CSS
□ Group name input + validation
□ Send Socket.io 'player:join' event
□ Waiting screen design
□ Error handling (duplicate name)
```

---

#### US-2.2: Answering Questions
**AS** Michael
**I WANT** to clearly see questions and easily answer
**SO THAT** I can discuss with my group, decide quickly, and not miss points

**Acceptance Criteria:**
- [ ] Question text large and readable (responsive)
- [ ] 4 option buttons (A/B/C/D) large and clickable
- [ ] Timer visible and counting down
- [ ] Selected button highlights (visual feedback)
- [ ] Buttons disabled when time expires
- [ ] Correct answer green, wrong selection red highlight

**Tasks:**
```
□ Player question screen UI (responsive)
□ 4 option button design
□ Timer component (countdown)
□ Answer submit logic (Socket.io)
□ Correct/incorrect feedback animation
```

---

#### US-2.3: Score and Ranking Display
**AS** Michael
**I WANT** to see my earned points and ranking
**SO THAT** I can track my group's performance and stay motivated

**Acceptance Criteria:**
- [ ] Earned points shown with animation after each question
- [ ] Current total score visible
- [ ] Mini scoreboard: Show if we're in top 3
- [ ] Confetti animation (if correct answer)

**Tasks:**
```
□ Score gain animation (counter up)
□ Mini scoreboard component
□ Confetti.js integration
□ Socket.io 'scoreboard:update' listener
```

---

### Epic 3: Scoreboard and Visualization

#### US-3.1: Real-time Scoreboard
**AS** Sarah Teacher
**I WANT** to see all groups' scores live
**SO THAT** I can show students via Teams screen sharing and increase competition

**Acceptance Criteria:**
- [ ] /display page in leaderboard format
- [ ] Groups sorted by score (1st, 2nd, 3rd, ...)
- [ ] Smooth animation with each score update
- [ ] Color-coded ranking (1st gold, 2nd silver, 3rd bronze)
- [ ] Large fonts (readable on projector)

**Tasks:**
```
□ Display page HTML/CSS (full-screen layout)
□ Scoreboard component (sorted list)
□ Smooth transition animations
□ Rank icons (medal emojis)
□ Socket.io 'scoreboard:update' listener
```

---

#### US-3.2: Final Screen and Winner Celebration
**AS** Sarah Teacher
**I WANT** to celebrate the winning group specially at game end
**SO THAT** students can celebrate their success and the game can end on a fun note

**Acceptance Criteria:**
- [ ] Automatic final screen shown at game end
- [ ] Winning group displayed with large font and highlight
- [ ] Confetti animation across entire screen
- [ ] Final rankings of all groups visible
- [ ] "New Game" button (in admin panel)

**Tasks:**
```
□ Final screen UI design
□ Winning group highlight component
□ Full-screen confetti animation
□ Final ranking table
□ Socket.io 'game:finished' event
```

---

### Epic 4: System Reliability

#### US-4.1: Connection Loss Management
**AS** Michael
**I WANT** to be able to return to the game even if my internet connection drops
**SO THAT** I don't lose my points and don't get disconnected from the game

**Acceptance Criteria:**
- [ ] "Connection lost, reconnecting..." message when connection drops
- [ ] Automatic reconnect (5 attempts)
- [ ] Successful reconnect: Game continues from where it left off
- [ ] Reconnect failed: "Connection could not be established" error

**Tasks:**
```
□ Socket.io reconnection config
□ Connection status indicator UI
□ Reconnect logic (player state restore)
□ Error handling (max retries exceeded)
```

---

#### US-4.2: Input Validation and Error Handling
**AS** System
**I WANT** to block invalid inputs
**SO THAT** the system can continue working without errors

**Acceptance Criteria:**
- [ ] Group name: 2-30 characters, special characters cleaned
- [ ] Question addition: All fields required, time between 10-60 seconds
- [ ] Answer: Number between 0-3, duplicate submit blocked
- [ ] User-friendly error messages

**Tasks:**
```
□ Client-side validation (forms)
□ Server-side validation (all endpoints)
□ Error messages i18n (English)
□ Rate limiting (spam protection)
```

---

## 🎯 Priority Matrix

### Must Have (MVP)
| ID | User Story | Effort | Business Value |
|----|------------|--------|----------------|
| US-1.1 | Adding Questions | M | High |
| US-1.3 | Starting Game | S | High |
| US-2.1 | Joining Game | M | High |
| US-2.2 | Answering Questions | L | High |
| US-3.1 | Real-time Scoreboard | M | High |

### Should Have (v1.0)
| ID | User Story | Effort | Business Value |
|----|------------|--------|----------------|
| US-1.2 | Editing/Deleting Questions | M | Medium |
| US-2.3 | Score Display | S | Medium |
| US-3.2 | Final Screen | M | Medium |
| US-4.1 | Connection Management | M | High |

### Could Have (v2.0)
| ID | User Story | Effort | Business Value |
|----|------------|--------|----------------|
| US-4.2 | Advanced Validation | S | Low |
| - | CSV Export | S | Low |
| - | Dark Mode | S | Low |
| - | Question Categories | M | Medium |

---

## 📊 Estimation

**Effort Scale:**
- **XS:** 1-2 hours
- **S:** 2-4 hours
- **M:** 4-8 hours
- **L:** 8-16 hours
- **XL:** 16+ hours

**MVP Total Time:** ~40 hours (5 working days)
**v1.0 Total Time:** ~60 hours (7-8 working days)

---

## ✅ Acceptance Test Scenarios

### Scenario 1: End-to-End Happy Path
```gherkin
Given Sarah teacher has added 5 questions in admin panel
And Started the game and shared ngrok link
When 4 groups (A, B, C, D) join the game
And All questions are answered
Then The final screen celebrates the winning group with confetti
And All groups' scores are correctly sorted
```

### Scenario 2: Duplicate Group Name
```gherkin
Given A group has joined with name "Group A"
When Someone else tries to join with name "Group A"
Then Error message "This group name is in use" is displayed
And Join is rejected
```

### Scenario 3: Timer Expired
```gherkin
Given A question is displayed (20 seconds time)
And Michael has not answered yet
When Timer reaches 0
Then Answer buttons become disabled
And "Time's up" message is displayed
And 0 points recorded for Michael
```

---

## 🗺️ User Journey Map

### Sarah Teacher's Journey

```
🏠 Preparation (1 day before)
├─ Prepare questions (in Word/Excel)
├─ npm install (first time)
└─ Test game (solo test)

📅 Presentation Day (-10 minutes)
├─ npm start
├─ Open admin panel
├─ Add questions (5 questions, ~5 minutes)
└─ Start game

🎬 During Presentation
├─ Teams screen sharing (/display)
├─ Share link in chat
├─ Wait for groups to join
└─ Show first question

🎮 During Game
├─ Follow questions
├─ Watch scoreboard
├─ (Optional) Pause/Resume
└─ Celebrate final screen

📊 After Presentation
├─ Export results (CSV)
├─ Stop server (Ctrl+C)
└─ Collect feedback
```

### Michael's Journey

```
📨 Receiving Link
├─ Sees link in Teams chat
└─ Clicks link

🚪 Joining
├─ Enters group name ("Group A")
├─ Clicks "Join" button
└─ Waiting screen

🎮 Game
├─ Sees first question
├─ Discusses with group (Teams audio)
├─ Gives answer (option A)
├─ Correct/incorrect feedback
├─ Earns points (animation)
└─ Next question...

🏆 Final
├─ Winner announced
├─ (If we won) Celebration!
└─ Sees final scores
```

---

## 📝 Notes

### Accessibility Considerations
- **Large buttons:** Minimum 44x44px (touch target)
- **High contrast:** WCAG AA standard
- **Keyboard navigation:** Tab/Enter for form filling
- **Screen reader:** Semantic HTML usage

### Edge Cases
- What if only one group joins? → Game continues, winner is clear
- What if no one answers? → 0 points, next question
- What if server restarts? → Game state lost (in-memory)
- What if ngrok tunnel closes? → New link needed

---

## 📚 References
- [User Story Best Practices](https://www.mountaingoatsoftware.com/agile/user-stories)
- [Acceptance Criteria](https://www.altexsoft.com/blog/business/acceptance-criteria-purposes-formats-and-best-practices/)
- [User Journey Mapping](https://www.nngroup.com/articles/journey-mapping-101/)
