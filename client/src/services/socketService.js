import { io } from 'socket.io-client';

// URL du serveur en production (sera mise à jour après déploiement Railway)
const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:3001';

console.log('🔌 Connexion au serveur:', SERVER_URL);

export const socket = io(SERVER_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};