const generateRoomCode = () => {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
};

const handleRoomEvents = (io, socket, rooms) => {
  // Créer une room
  socket.on('createRoom', ({ playerName }, callback) => {
    try {
      const roomCode = generateRoomCode();
      
      // Vérifier que le code n'existe pas déjà
      if (rooms[roomCode]) {
        callback({ success: false, message: 'Erreur lors de la création, réessaie' });
        return;
      }

      rooms[roomCode] = {
        code: roomCode,
        players: [{
          id: socket.id,
          name: playerName,
          isConnected: true,
          joinedAt: new Date(),
        }],
        history: [],
        createdAt: new Date(),
      };

      socket.join(roomCode);
      
      console.log(`🏠 Room créée: ${roomCode} par ${playerName}`);
      
      callback({
        success: true,
        roomCode,
        players: rooms[roomCode].players,
      });
    } catch (error) {
      callback({ success: false, message: 'Erreur serveur' });
    }
  });

  // Rejoindre une room
  socket.on('joinRoom', ({ roomCode, playerName }, callback) => {
    try {
      const cleanCode = roomCode.toUpperCase().trim();
      const room = rooms[cleanCode];

      if (!room) {
        callback({ success: false, message: 'Room introuvable' });
        return;
      }

      if (room.players.length >= 6) {
        callback({ success: false, message: 'Room pleine (max 6 joueurs)' });
        return;
      }

      // Vérifier si le joueur n'est pas déjà dans la room
      const existingPlayer = room.players.find(p => p.name === playerName);
      if (existingPlayer) {
        callback({ success: false, message: 'Ce pseudo est déjà utilisé dans cette room' });
        return;
      }

      const newPlayer = {
        id: socket.id,
        name: playerName,
        isConnected: true,
        joinedAt: new Date(),
      };

      room.players.push(newPlayer);
      socket.join(cleanCode);

      console.log(`🚪 ${playerName} a rejoint la room ${cleanCode}`);

      // Informer les autres joueurs
      socket.to(cleanCode).emit('playerJoined', {
        players: room.players,
        message: `${playerName} a rejoint la partie !`,
      });

      callback({
        success: true,
        roomCode: cleanCode,
        players: room.players,
      });
    } catch (error) {
      callback({ success: false, message: 'Erreur serveur' });
    }
  });

  // Quitter une room
  socket.on('leaveRoom', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (room) {
      room.players = room.players.filter(p => p.id !== socket.id);
      socket.leave(roomCode);

      if (room.players.length > 0) {
        io.to(roomCode).emit('playerLeft', {
          players: room.players,
        });
      } else {
        delete rooms[roomCode];
        console.log(`🧹 Room ${roomCode} supprimée (vide)`);
      }
    }
  });
};

module.exports = { handleRoomEvents };