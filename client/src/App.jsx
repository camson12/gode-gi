import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Home from './pages/Home/Home';
import GameRoom from './pages/GameRoom/GameRoom';
import './App.css';

function App() {
  return (
    <SocketProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game" element={<GameRoom />} />
        </Routes>
      </Router>
    </SocketProvider>
  );
}

export default App;