import React from 'react';

const GameSelector = ({ onSelectGame }) => {
  return (
    <div className="selector-page">
      <div className="selector-container">
        <header className="selector-header">
          <span className="arcade-badge">GAME HUB</span>
          <h1 className="selector-title">Selecciona tu Juego</h1>
          <p className="selector-subtitle">
            Elige a qué quieres jugar hoy en la sala arcade
          </p>
        </header>

        <div className="game-cards-grid">
          {/* Card Solitario */}
          <div
            className="game-card solitaire-card"
            onClick={() => onSelectGame('solitaire')}
          >
            <div className="card-banner solitaire-banner">
              <span className="card-icon">♠♥♦♣</span>
            </div>
            <div className="card-body">
              <div className="card-header">
                <h3>Solitario Klondike</h3>
                <span className="tag-badge card-tag">Cartas</span>
              </div>
              <p className="card-desc">
                El clásico juego de cartas. Ordena el mazo por palos de la A a la K usando estrategia y paciencia.
              </p>
              <div className="card-features">
                <span>✓ Drag & Drop</span>
                <span>✓ Auto-mover</span>
                <span>✓ Deshacer</span>
              </div>
              <button className="play-btn solitaire-play">
                ▶ Jugar Solitario
              </button>
            </div>
          </div>

          {/* Card Tetris */}
          <div
            className="game-card tetris-card"
            onClick={() => onSelectGame('tetris')}
          >
            <div className="card-banner tetris-banner">
              <span className="card-icon">🧩</span>
            </div>
            <div className="card-body">
              <div className="card-header">
                <h3>Tetris Clásico</h3>
                <span className="tag-badge tetris-tag">Arcade</span>
              </div>
              <p className="card-desc">
                Encaja las tetrominos cayendo para completar líneas. Sube de nivel a medida que aumenta la velocidad.
              </p>
              <div className="card-features">
                <span>✓ Teclas Flecha & WASD</span>
                <span>✓ Caída instantánea</span>
                <span>✓ Récord</span>
              </div>
              <button className="play-btn tetris-play">
                ▶ Jugar Tetris
              </button>
            </div>
          </div>

          {/* Card Suika Game */}
          <div
            className="game-card suika-card"
            onClick={() => onSelectGame('suika')}
          >
            <div className="card-banner suika-banner">
              <span className="card-icon">🍉</span>
            </div>
            <div className="card-body">
              <div className="card-header">
                <h3>Suika Game</h3>
                <span className="tag-badge suika-tag">Físicas</span>
              </div>
              <p className="card-desc">
                Suelta frutas en el recipiente. Fusiona 2 frutas iguales para hacerlas evolucionar hasta crear la gran Sandía.
              </p>
              <div className="card-features">
                <span>✓ Físicas en tiempo real</span>
                <span>✓ 11 tipos de frutas</span>
                <span>✓ Récord</span>
              </div>
              <button className="play-btn suika-play">
                ▶ Jugar Suika Game
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameSelector;
