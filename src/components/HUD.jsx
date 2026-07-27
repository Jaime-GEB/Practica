import React from 'react';

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const HUD = ({ score, moves, time, onNewGame, onUndo, canUndo, onBackToMenu }) => {
  return (
    <div className="hud">
      <div className="hud-actions-left">
        <button className="hud-btn hud-btn-back" onClick={onBackToMenu}>
          ← Menú
        </button>
      </div>
      <div className="hud-stats">
        <div className="hud-stat">
          <span className="hud-stat-label">Puntos</span>
          <span className="hud-stat-value">{score}</span>
        </div>
        <div className="hud-stat">
          <span className="hud-stat-label">Movimientos</span>
          <span className="hud-stat-value">{moves}</span>
        </div>
        <div className="hud-stat">
          <span className="hud-stat-label">Tiempo</span>
          <span className="hud-stat-value">{formatTime(time)}</span>
        </div>
      </div>
      <div className="hud-title">
        <span className="hud-logo">♠ Solitario ♥</span>
      </div>
      <div className="hud-actions">
        <button
          className="hud-btn hud-btn-secondary"
          onClick={onUndo}
          disabled={!canUndo}
          title="Deshacer"
        >
          ↩ Deshacer
        </button>
        <button
          className="hud-btn hud-btn-primary"
          onClick={onNewGame}
          title="Nueva Partida"
        >
          ✦ Nueva Partida
        </button>
      </div>
    </div>
  );
};

export default HUD;
