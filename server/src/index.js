const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { handleRoomEvents } = require('./socket/handlers/roomHandler');
const { handleDiceEvents } = require('./socket/handlers/diceHandler');
const { handleChatEvents } = require('./socket/handlers/chatHandler');

const app = express();
const server = http.createServer(app);

// Configuration CORS pour la production
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Servir les fichiers statiques du frontend en production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/build', 'index.html'));
  });
}

// Route health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    app: 'Godé-GI Server', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Stockage en mémoire
const rooms = {};

io.on('connection', (socket) => {
  console.log(`✅ Joueur connecté: ${socket.id}`);

  handleRoomEvents(io, socket, rooms);
  handleDiceEvents(io, socket, rooms);
  handleChatEvents(io, socket, rooms);

  socket.on('disconnect', () => {
    console.log(`❌ Joueur déconnecté: ${socket.id}`);
    
    for (const [roomCode, room] of Object.entries(rooms)) {
      const playerIndex = room.players.findIndex(p => p.id === socket.id);
      if (playerIndex !== -1) {
        room.players[playerIndex].isConnected = false;
        io.to(roomCode).emit('playerLeft', { 
          players: room.players,
          message: `${room.players[playerIndex].name} s'est déconnecté`
        });
        
        if (room.players.every(p => !p.isConnected)) {
          setTimeout(() => {
            if (rooms[roomCode] && rooms[roomCode].players.every(p => !p.isConnected)) {
              delete rooms[roomCode];
              console.log(`🧹 Room ${roomCode} supprimée (inactive)`);
            }
          }, 300000);
        }
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🎲 Serveur Godé-GI démarré sur le port ${PORT}`);
  console.log(`📡 Environnement: ${process.env.NODE_ENV || 'development'}`);
});