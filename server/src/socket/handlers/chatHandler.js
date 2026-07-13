const handleChatEvents = (io, socket, rooms) => {
  socket.on('sendMessage', ({ roomCode, message }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    // Nettoyer le message
    const cleanMessage = message.trim().substring(0, 200);

    if (cleanMessage.length === 0) return;

    const chatData = {
      playerId: socket.id,
      playerName: player.name,
      message: cleanMessage,
      timestamp: new Date(),
    };

    console.log(`💬 ${player.name}: ${cleanMessage} (${roomCode})`);

    // Diffuser le message à tous les joueurs de la room
    io.to(roomCode).emit('newMessage', chatData);
  });
};

module.exports = { handleChatEvents };