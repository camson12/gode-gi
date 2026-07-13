import { createContext, useContext, useEffect, useState } from 'react';
import { socket, connectSocket, disconnectSocket } from '../services/socketService';

const SocketContext = createContext(null);

export const useSocketContext = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocketContext doit être utilisé dans SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [roomCode, setRoomCode] = useState(null);
  const [players, setPlayers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [diceResult, setDiceResult] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    
    socket.on('playerJoined', ({ players }) => setPlayers(players));
    socket.on('playerLeft', ({ players }) => setPlayers(players));
    
    socket.on('diceResult', ({ playerId, result, playerName }) => {
      setDiceResult({ playerId, result, playerName });
      setIsRolling(false);
    });
    
    socket.on('newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
    });
    
    socket.on('roomError', ({ message }) => setError(message));
    
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('playerJoined');
      socket.off('playerLeft');
      socket.off('diceResult');
      socket.off('newMessage');
      socket.off('roomError');
    };
  }, []);

  const createRoom = (playerName) => {
    connectSocket();
    socket.emit('createRoom', { playerName }, (response) => {
      if (response.success) {
        setRoomCode(response.roomCode);
        setPlayers(response.players);
        setError(null);
      } else {
        setError(response.message);
      }
    });
  };

  const joinRoom = (roomCodeInput, playerName) => {
    connectSocket();
    socket.emit('joinRoom', { roomCode: roomCodeInput, playerName }, (response) => {
      if (response.success) {
        setRoomCode(response.roomCode);
        setPlayers(response.players);
        setError(null);
      } else {
        setError(response.message);
      }
    });
  };

  const rollDice = () => {
    if (roomCode && !isRolling) {
      setIsRolling(true);
      socket.emit('rollDice', { roomCode });
    }
  };

  const sendMessage = (message) => {
    if (roomCode && message.trim()) {
      socket.emit('sendMessage', { roomCode, message });
    }
  };

  const leaveRoom = () => {
    if (roomCode) {
      socket.emit('leaveRoom', { roomCode });
      setRoomCode(null);
      setPlayers([]);
      setMessages([]);
      setDiceResult(null);
      disconnectSocket();
    }
  };

  const value = {
    isConnected,
    roomCode,
    players,
    messages,
    diceResult,
    isRolling,
    error,
    createRoom,
    joinRoom,
    rollDice,
    sendMessage,
    leaveRoom,
    setError,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};