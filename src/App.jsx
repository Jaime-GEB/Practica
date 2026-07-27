import React, { useState } from 'react';
import GameSelector from './components/GameSelector';
import GameBoard from './components/GameBoard';
import Tetris from './components/Tetris/Tetris';
import SuikaGame from './components/Suika/SuikaGame';
import { DragProvider } from './context/DragContext';
import './App.css';

function App() {
  const [currentGame, setCurrentGame] = useState('menu'); // 'menu' | 'solitaire' | 'tetris' | 'suika'

  return (
    <div className="app-container">
      {currentGame === 'menu' && (
        <GameSelector onSelectGame={(game) => setCurrentGame(game)} />
      )}

      {currentGame === 'solitaire' && (
        <DragProvider>
          <GameBoard onBackToMenu={() => setCurrentGame('menu')} />
        </DragProvider>
      )}

      {currentGame === 'tetris' && (
        <Tetris onBackToMenu={() => setCurrentGame('menu')} />
      )}

      {currentGame === 'suika' && (
        <SuikaGame onBackToMenu={() => setCurrentGame('menu')} />
      )}
    </div>
  );
}

export default App;
