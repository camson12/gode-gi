const handleDiceEvents = (io, socket, rooms) => {
  socket.on('rollDice', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    // Générer le résultat du dé (1-6)
    const result = Math.floor(Math.random() * 6) + 1;

    const diceData = {
      playerId: socket.id,
      playerName: player.name,
      result,
      timestamp: new Date(),
    };

    // Ajouter à l'historique
    room.history.push(diceData);

    // Garder seulement les 50 derniers lancers
    if (room.history.length > 50) {
      room.history = room.history.slice(-50);
    }

    console.log(`🎲 ${player.name} a fait ${result} dans la room ${roomCode}`);

    // Diffuser le résultat à tous les joueurs de la room
    io.to(roomCode).emit('diceResult', diceData);
  });
};

module.exports = { handleDiceEvents };