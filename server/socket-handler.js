/**
 * Socket Handler - WebSocket event management
 */

function setupSocketHandlers(io, gameManager) {
  io.on('connection', (socket) => {
    console.log(`🔌 New connection: ${socket.id}`);

    // Auto-join game-room for display screens and observers
    socket.join('game-room');

    // Player joins the game
    socket.on('player:join', (data) => {
      try {
        const { groupName } = data;

        if (!groupName || groupName.trim().length < 2) {
          socket.emit('error', {
            message: 'Group name must be at least 2 characters',
            code: 'INVALID_GROUP_NAME'
          });
          return;
        }

        const playerData = gameManager.addPlayer(socket.id, groupName.trim());

        // Join a room for easy broadcasting
        socket.join('game-room');

        // Confirm join to the player
        socket.emit('player:joined', {
          groupName: playerData.groupName,
          status: 'success'
        });

        // Notify admin panel about new player
        io.emit('player:joined', {
          socketId: socket.id,
          groupName: playerData.groupName,
          connectedAt: new Date().toISOString(),
          players: Array.from(gameManager.gameState.players.values())
        });

        // Broadcast updated game state to all players
        io.to('game-room').emit('game:state-update', gameManager.getGameStatus());

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'JOIN_FAILED'
        });
      }
    });

    // Submit answer
    socket.on('answer:submit', (data) => {
      try {
        const { questionId, selectedOption, timeRemaining } = data;

        const answerData = gameManager.submitAnswer(
          socket.id,
          questionId,
          selectedOption,
          timeRemaining
        );

        // Confirm submission to the player
        socket.emit('answer:submitted', {
          questionId,
          selectedOption,
          status: 'success'
        });

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'ANSWER_FAILED'
        });
      }
    });

    // Admin: Start game
    socket.on('game:start', () => {
      try {
        gameManager.startGame();

        // Notify everyone including admin
        io.emit('game:started', {
          status: 'active',
          totalQuestions: gameManager.gameState.questions.length
        });

        io.to('game-room').emit('game:state-update', gameManager.getGameStatus());

        // Automatically show first question
        const firstQuestion = gameManager.nextQuestion();
        if (firstQuestion) {
          io.to('game-room').emit('question:show', firstQuestion);
        }

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'START_FAILED'
        });
      }
    });

    // Admin: Show next question
    socket.on('game:next-question', () => {
      try {
        const questionData = gameManager.nextQuestion();

        if (questionData) {
          // Show question to all players
          io.to('game-room').emit('question:show', questionData);
        } else {
          // Game finished
          const results = gameManager.endGame();
          io.to('game-room').emit('game:finished', results);
        }

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'NEXT_QUESTION_FAILED'
        });
      }
    });

    // Admin: Show question results
    socket.on('question:show-results', () => {
      try {
        console.log('📊 Show results requested');
        const results = gameManager.getQuestionResults();
        const scoreboard = gameManager.getScoreboard();

        console.log('📊 Results:', JSON.stringify(results));
        console.log('📈 Scoreboard:', JSON.stringify(scoreboard));

        io.to('game-room').emit('question:results', results);
        io.to('game-room').emit('scoreboard:update', {
          scores: scoreboard
        });

        console.log('✅ Results broadcasted to game-room');

      } catch (error) {
        console.error('❌ Show results error:', error);
        socket.emit('error', {
          message: error.message,
          code: 'RESULTS_FAILED'
        });
      }
    });

    // Admin: End game
    socket.on('game:end', () => {
      try {
        const results = gameManager.endGame();
        io.to('game-room').emit('game:finished', results);

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'END_FAILED'
        });
      }
    });

    // Admin: Reset game
    socket.on('game:reset', () => {
      try {
        gameManager.resetGame();

        io.to('game-room').emit('game:reset', {
          status: 'waiting'
        });

        // Disconnect all players
        io.to('game-room').disconnectSockets();

      } catch (error) {
        socket.emit('error', {
          message: error.message,
          code: 'RESET_FAILED'
        });
      }
    });

    // Get current scoreboard
    socket.on('scoreboard:get', () => {
      const scoreboard = gameManager.getScoreboard();
      socket.emit('scoreboard:update', {
        scores: scoreboard
      });
    });

    // Get game status
    socket.on('game:get-status', () => {
      socket.emit('game:state-update', gameManager.getGameStatus());
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 Disconnected: ${socket.id}`);

      const player = gameManager.removePlayer(socket.id);

      if (player) {
        // Notify admin panel about player leaving
        io.emit('player:left', {
          socketId: socket.id,
          groupName: player.groupName,
          players: Array.from(gameManager.gameState.players.values())
        });

        // Broadcast updated player list
        io.to('game-room').emit('game:state-update', gameManager.getGameStatus());
      }
    });
  });
}

module.exports = setupSocketHandlers;
