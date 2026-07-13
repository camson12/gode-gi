import './PlayerList.css';

const PlayerList = ({ players, currentPlayerId }) => {
  const playerColors = ['#6c5ce7', '#00b894', '#e17055', '#fdcb6e', '#74b9ff', '#a29bfe'];
  
  return (
    <div className="player-list">
      <div className="player-list-header">
        <span>👥 Joueurs ({players.length})</span>
      </div>
      <div className="player-list-content">
        {players.map((player, index) => (
          <div 
            key={player.id} 
            className={`player-item ${player.id === currentPlayerId ? 'current-player' : ''}`}
          >
            <div 
              className="player-avatar" 
              style={{ backgroundColor: playerColors[index % playerColors.length] }}
            >
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div className="player-info">
              <span className="player-name">
                {player.name}
                {player.id === currentPlayerId && ' (Toi)'}
              </span>
              <span className="player-status">
                {player.isConnected ? '🟢 En ligne' : '🔴 Déconnecté'}
              </span>
            </div>
          </div>
        ))}
        {players.length === 0 && (
          <p className="no-players">En attente de joueurs...</p>
        )}
      </div>
    </div>
  );
};

export default PlayerList;