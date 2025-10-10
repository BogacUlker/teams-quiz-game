# Testing Guide - Teams Quiz Game

Complete end-to-end testing checklist for the quiz game.

## Prerequisites

1. **Dependencies Installed**
   ```bash
   npm install
   ```

2. **Server Running**
   ```bash
   npm start
   ```
   Server should be running on `http://localhost:3000`

3. **Browser Windows**
   - Admin Panel: `http://localhost:3000/admin`
   - Display Screen: `http://localhost:3000/display`
   - Player Devices: `http://localhost:3000/player` (open multiple)

## Test Scenarios

### 1. Admin Panel Testing

**Question Management**
- [ ] Click "Add Question" button
- [ ] Fill in question text, options, correct answer, time limit, points
- [ ] Submit form → Question appears in list
- [ ] Click "Edit" on existing question
- [ ] Modify question details → Save changes
- [ ] Click "Delete" on a question → Confirm deletion
- [ ] Verify question list updates correctly

**Game Status**
- [ ] Status badge shows "Waiting" initially
- [ ] All game control buttons are in correct disabled state
- [ ] Player count shows 0
- [ ] Statistics show correct question count

### 2. Player Join Flow

**Multiple Players**
- [ ] Open 3-4 player windows
- [ ] Enter different group names (2-30 characters)
- [ ] Click "Join Game"
- [ ] Verify players appear in:
  - Admin panel players list
  - Display waiting screen
  - Player waiting screen shows group name

**Validation**
- [ ] Try joining with empty name → Error message
- [ ] Try joining with 1 character → Error message
- [ ] Try joining with 31 characters → Error message
- [ ] Try duplicate names → Should be allowed (groups)

### 3. Game Start Sequence

**Admin Panel**
- [ ] Ensure at least 1 question exists
- [ ] Ensure at least 1 player joined
- [ ] Click "Start Game" button
- [ ] Status badge changes to "Active"
- [ ] "Next Question" button becomes enabled

**Player Screens**
- [ ] Waiting screen disappears
- [ ] Game screen appears
- [ ] Question displays correctly
- [ ] Timer starts countdown
- [ ] All 4 options are visible and clickable

**Display Screen**
- [ ] Waiting screen disappears
- [ ] Question screen appears
- [ ] Question text displays
- [ ] Timer shows and counts down
- [ ] Timer changes color at 10s (warning) and 5s (danger)

### 4. Answering Questions

**Player Interaction**
- [ ] Click an option button
- [ ] Button shows "selected" state
- [ ] Other buttons become disabled
- [ ] Can't change answer after selection
- [ ] Timer continues counting down

**Speed Test**
- [ ] Answer quickly → Should get higher score (base + speed bonus)
- [ ] Answer slowly → Should get lower bonus
- [ ] Wrong answer → Should get 0 points
- [ ] No answer (timeout) → Should get 0 points

**Multiple Players**
- [ ] Each player can select independently
- [ ] Different players select different answers
- [ ] All submissions are tracked

### 5. Show Results

**Admin Panel**
- [ ] Click "Show Results" button
- [ ] Admin can see current standings

**Display Screen**
- [ ] Scoreboard appears
- [ ] Shows all players with scores
- [ ] Sorted by score (highest first)
- [ ] Top 3 have gold/silver/bronze highlighting
- [ ] Scores animate in with stagger effect

**Player Screens**
- [ ] Shows individual result (correct/incorrect)
- [ ] Shows score earned for that question
- [ ] Shows total score

### 6. Next Question Flow

**Admin Panel**
- [ ] Click "Next Question" button
- [ ] Current question number increments
- [ ] Player list shows updated scores

**All Screens**
- [ ] New question appears
- [ ] Timer resets and starts counting
- [ ] Previous answers are cleared
- [ ] Players can answer new question

**Repeat**
- [ ] Go through all questions in sequence
- [ ] Verify scoring accumulates correctly

### 7. Game End and Winner

**Final Question**
- [ ] After last question, "Next Question" disables
- [ ] Admin clicks "Show Results"
- [ ] Admin clicks "End Game"
- [ ] Status changes to "Finished"

**Winner Screen (Display)**
- [ ] Shows winner with trophy 🏆
- [ ] Winner name and score displayed prominently
- [ ] Podium shows top 3:
  - Position 1 (center, tallest)
  - Position 2 (left, medium)
  - Position 3 (right, shortest)
- [ ] **Confetti animation triggers** 🎉
- [ ] Confetti falls for ~5 seconds
- [ ] Colors are vibrant and varied

**Player Results**
- [ ] Each player sees final results screen
- [ ] Shows their rank
- [ ] Shows total score
- [ ] Shows correct answers count

### 8. Game Reset

**Admin Panel**
- [ ] Click "Reset Game" button
- [ ] Confirm reset dialog
- [ ] Status returns to "Waiting"
- [ ] Player list clears
- [ ] Scores reset to 0

**All Screens**
- [ ] Display returns to waiting screen
- [ ] Players return to join screen
- [ ] Ready for new game

### 9. Animation & Polish Testing

**Confetti Effect**
- [ ] Confetti appears on winner screen
- [ ] Particles fall with gravity
- [ ] Multiple colors (gold, red, blue, teal, etc.)
- [ ] Mix of circles and squares
- [ ] Particles rotate as they fall
- [ ] Fade out near bottom
- [ ] Canvas auto-cleans up after completion

**Transitions**
- [ ] Screen transitions are smooth (fade/scale)
- [ ] Buttons have hover effects (lift up)
- [ ] Cards animate in on page load
- [ ] Score items stagger animate in
- [ ] Timer changes color smoothly
- [ ] Modal dialogs scale in elegantly

**Responsive Design**
- [ ] Test on desktop (1920x1080)
- [ ] Test on tablet (768x1024)
- [ ] Test on mobile (375x667)
- [ ] Admin panel switches to single column < 1024px
- [ ] Player options stack on mobile
- [ ] Display text scales appropriately
- [ ] Touch targets are adequate (>44px)

### 10. Error Handling

**Connection Issues**
- [ ] Stop server → Players see disconnect
- [ ] Restart server → Auto-reconnect works
- [ ] Alert notifications appear

**Invalid Actions**
- [ ] Try starting game with no questions → Error
- [ ] Try starting game with no players → Error
- [ ] Try next question when none left → Button disabled

**Browser Compatibility**
- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari
- [ ] Test in Edge
- [ ] Socket.io connections work in all

### 11. Performance Testing

**Load Test**
- [ ] 6 players simultaneously answering
- [ ] No lag in score updates
- [ ] Real-time sync across all screens
- [ ] Timer stays synchronized

**Animation Performance**
- [ ] Confetti runs at 60fps
- [ ] No jank during transitions
- [ ] Smooth on lower-end devices

## Common Issues & Solutions

### Issue: Confetti doesn't appear
**Solution**: Check browser console for errors, verify confetti.js is loaded

### Issue: Scores not updating
**Solution**: Check Socket.io connection, verify server is running

### Issue: Timer out of sync
**Solution**: Refresh all screens, restart game

### Issue: Players can't join
**Solution**: Verify server is running, check firewall settings

### Issue: Animations stuttering
**Solution**: Close other browser tabs, check CPU usage

## Production Readiness Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] Animations smooth
- [ ] Confetti working
- [ ] Responsive on all devices
- [ ] Cross-browser compatible
- [ ] Error handling robust
- [ ] Socket.io stable
- [ ] Questions persist correctly
- [ ] Game state management solid

## Notes

- Test with realistic classroom scenario (4-6 groups)
- Verify experience on projected display (large screen)
- Test with actual mobile devices, not just browser resize
- Pay attention to timing - ensure questions are readable in time limit
- Verify accessibility: keyboard navigation, color contrast, screen readers

---

**Testing Complete**: All scenarios should pass before production deployment.
