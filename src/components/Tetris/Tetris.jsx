import React from 'react';
import TetrisBoard from './TetrisBoard';
import NextPiece from './NextPiece';
import { useTetris } from '../../hooks/useTetris';

const Tetris = ({ onBackToMenu }) => {
  const {
    board,
    nextPiece,
    score,
    highScore,
    lines,
    level,
    gameOver,
    paused,
    resetGame,
    togglePause,
    moveHorizontal,
    moveDown,
    rotate,
    hardDrop,
  } = useTetris();

  return (
    <div className="tetris-page">
      {/* Top Header / HUD Bar */}
      <header className="arcade-header">
        <button className="back-menu-btn" onClick={onBackToMenu}>
          ← Menú Principal
        </button>
        <h1 className="tetris-logo">TETRIS</h1>
        <div className="header-actions">
          <button className="arcade-btn" onClick={togglePause}>
            {paused ? '▶ Reanudar' : '⏸ Pausa'}
          </button>
          <button className="arcade-btn danger" onClick={resetGame}>
            ↺ Reiniciar
          </button>
        </div>
      </header>

      <div className="tetris-container">
        {/* Left Side: Side Panel (Stats) */}
        <aside className="tetris-side-panel left">
          <div className="stat-card">
            <span className="stat-label">Puntos</span>
            <span className="stat-value gold">{score}</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Récord</span>
            <span className="stat-value">{highScore}</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Nivel</span>
            <span className="stat-value cyan">{level}</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Líneas</span>
            <span className="stat-value">{lines}</span>
          </div>
        </aside>

        {/* Center: Main Game Grid */}
        <main className="tetris-main-board">
          <TetrisBoard board={board} />

          {/* Pause Modal Overlay */}
          {paused && !gameOver && (
            <div className="tetris-overlay">
              <div className="overlay-content">
                <h2>PAUSA</h2>
                <p>Presiona <strong>P</strong>, <strong>ESC</strong> o el botón para continuar</p>
                <button className="arcade-btn primary-btn" onClick={togglePause}>
                  Reanudar Juego
                </button>
              </div>
            </div>
          )}

          {/* Game Over Modal Overlay */}
          {gameOver && (
            <div className="tetris-overlay game-over">
              <div className="overlay-content">
                <h2 className="game-over-title">GAME OVER</h2>
                <p className="final-score-text">Puntuación Final</p>
                <span className="final-score-value">{score}</span>

                <div className="overlay-actions">
                  <button className="arcade-btn primary-btn" onClick={resetGame}>
                    Jugar de Nuevo
                  </button>
                  <button className="arcade-btn secondary-btn" onClick={onBackToMenu}>
                    Menú Principal
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Side: Next Piece & Controls Helper */}
        <aside className="tetris-side-panel right">
          <NextPiece piece={nextPiece} />

          <div className="controls-guide">
            <h4>Controles</h4>
            <div className="control-row">
              <span className="key-badge">W</span> <span className="key-badge">↑</span>
              <span className="control-desc">Rotar</span>
            </div>
            <div className="control-row">
              <span className="key-badge">A</span> <span className="key-badge">D</span> / <span className="key-badge">←</span> <span className="key-badge">→</span>
              <span className="control-desc">Mover</span>
            </div>
            <div className="control-row">
              <span className="key-badge">S</span> <span className="key-badge">↓</span>
              <span className="control-desc">Bajar rápido</span>
            </div>
            <div className="control-row">
              <span className="key-badge space">ESPACIO</span>
              <span className="control-desc">Caída instantánea</span>
            </div>
          </div>

          {/* Touch / On-screen controls for convenience */}
          <div className="mobile-touch-controls">
            <div className="touch-row">
              <button className="touch-btn" onClick={rotate}>↻</button>
            </div>
            <div className="touch-row">
              <button className="touch-btn" onClick={() => moveHorizontal(-1)}>←</button>
              <button className="touch-btn" onClick={moveDown}>↓</button>
              <button className="touch-btn" onClick={() => moveHorizontal(1)}>→</button>
            </div>
            <div className="touch-row">
              <button className="touch-btn drop-btn" onClick={hardDrop}>⤓ CAÍDA RÁPIDA</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Tetris;
