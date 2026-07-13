import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocketContext } from '../../context/SocketContext';
import Dice from '../../components/Dice/Dice';
import ChatBox from '../../components/Chat/ChatBox';
import PlayerList from '../../components/PlayerList/PlayerList';
import './GameRoom.css';

const GameRoom = () => {
  const {
    roomCode,
    players,
    messages,
    diceResult,
    isRolling,
    rollDice,
    sendMessage,
    leaveRoom,
    socket,
  } = useSocketContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (!roomCode) {
      navigate('/');
    }
  }, [roomCode, navigate]);

  const handleLeave = () => {
    leaveRoom();
    navigate('/');
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
  };

  if (!roomCode) return null;

  return (
    <div className="game-room">
      <header className="game-header">
        <div className="header-left">
          <h1 className="game-title">🎲 Godé-GI</h1>
          <div className="room-code-box">
            <span className="room-label">Room :</span>
            <span className="room-code">{roomCode}</span>
            <button onClick={copyRoomCode} className="copy-btn" title="Copier le code">
              📋
            </button>
          </div>
        </div>
        <button onClick={handleLeave} className="leave-btn">
          🚪 Quitter
        </button>
      </header>

      <div className="game-content">
        <div className="game-main">
          <div className="dice-section">
            <Dice isRolling={isRolling} result={diceResult?.result} />
            {diceResult && !isRolling && (
              <div className="last-roller">
                Lancé par <strong>{diceResult.playerName}</strong>
              </div>
            )}
            <button
              onClick={rollDice}
              disabled={isRolling}
              className="roll-btn"
            >
              {isRolling ? '🎲 Lancement...' : '🎲 Lancer le dé !'}
            </button>
          </div>
          <ChatBox messages={messages} onSendMessage={sendMessage} />
        </div>
        <div className="game-sidebar">
          <PlayerList players={players} currentPlayerId={socket?.id} />
        </div>
      </div>
    </div>
  );
};

export default GameRoom;