import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocketContext } from '../../context/SocketContext';
import './Home.css';

const Home = () => {
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [mode, setMode] = useState(null); // 'create' ou 'join'
  const { createRoom, joinRoom, error, setError } = useSocketContext();
  const navigate = useNavigate();

  const handleCreate = (e) => {
    e.preventDefault();
    if (playerName.trim().length < 2) {
      setError('Le pseudo doit faire au moins 2 caractères');
      return;
    }
    createRoom(playerName);
    navigate('/game');
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (playerName.trim().length < 2) {
      setError('Le pseudo doit faire au moins 2 caractères');
      return;
    }
    if (roomCodeInput.trim().length !== 4) {
      setError('Le code de la room doit faire 4 caractères');
      return;
    }
    joinRoom(roomCodeInput.toUpperCase(), playerName);
    navigate('/game');
  };

  return (
    <div className="home-container">
      <div className="home-card">
        <div className="home-logo">
          <span className="logo-dice">🎲</span>
          <h1 className="logo-title">Godé-GI</h1>
          <p className="logo-subtitle">Lance les dés avec tes amis en ligne</p>
        </div>

        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {!mode ? (
          <div className="mode-selector">
            <button 
              className="mode-btn create-btn"
              onClick={() => setMode('create')}
            >
              <span className="mode-icon">🎯</span>
              <span className="mode-text">Créer une partie</span>
              <span className="mode-desc">Obtiens un code à partager</span>
            </button>
            <button 
              className="mode-btn join-btn"
              onClick={() => setMode('join')}
            >
              <span className="mode-icon">🔗</span>
              <span className="mode-text">Rejoindre une partie</span>
              <span className="mode-desc">Entre le code de la room</span>
            </button>
          </div>
        ) : (
          <form onSubmit={mode === 'create' ? handleCreate : handleJoin} className="setup-form">
            <div className="form-group">
              <label htmlFor="playerName">Ton pseudo</label>
              <input
                id="playerName"
                type="text"
                placeholder="Ex: Koffi"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
                autoFocus
                required
              />
            </div>

            {mode === 'join' && (
              <div className="form-group">
                <label htmlFor="roomCode">Code de la room</label>
                <input
                  id="roomCode"
                  type="text"
                  placeholder="Ex: ABCD"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  maxLength={4}
                  required
                />
              </div>
            )}

            <button type="submit" className="submit-btn">
              {mode === 'create' ? '🎯 Créer la partie' : '🔗 Rejoindre'}
            </button>

            <button 
              type="button" 
              className="back-btn"
              onClick={() => { setMode(null); setError(null); }}
            >
              ← Retour
            </button>
          </form>
        )}
      </div>

      <footer className="home-footer">
        <p>Godé-GI © 2024 - Projet étudiant</p>
      </footer>
    </div>
  );
};

export default Home;