import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FRUITS, getRandomSpawnFruit } from '../../utils/suikaUtils';

const CONTAINER_WIDTH = 420;
const CONTAINER_HEIGHT = 600;
const DANGER_LINE_Y = 100;
const GRAVITY = 0.4;
const RESTITUTION = 0.2; // Bounce damping
const FRICTION = 0.98;   // Horizontal friction

const SuikaGame = ({ onBackToMenu }) => {
  const canvasRef = useRef(null);
  const fruitsRef = useRef([]);
  const dropXRef = useRef(CONTAINER_WIDTH / 2);
  const currentFruitRef = useRef(getRandomSpawnFruit());
  const nextFruitRef = useRef(getRandomSpawnFruit());
  const canDropRef = useRef(true);
  const dangerTimerRef = useRef(0);
  const animFrameRef = useRef(null);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('suika_high_score') || '0', 10);
  });
  const [gameOver, setGameOver] = useState(false);
  const [currentFruitUI, setCurrentFruitUI] = useState(currentFruitRef.current);
  const [nextFruitUI, setNextFruitUI] = useState(nextFruitRef.current);

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('suika_high_score', score.toString());
    }
  }, [score, highScore]);

  // Drop fruit action
  const dropFruit = useCallback(() => {
    if (!canDropRef.current || gameOver) return;

    const fruitDef = currentFruitRef.current;
    const newFruit = {
      id: Math.random().toString(36).substring(2, 9),
      level: fruitDef.level,
      radius: fruitDef.radius,
      emoji: fruitDef.emoji,
      color: fruitDef.color,
      x: Math.max(fruitDef.radius, Math.min(CONTAINER_WIDTH - fruitDef.radius, dropXRef.current)),
      y: 50,
      vx: 0,
      vy: 0,
      settled: false,
    };

    fruitsRef.current.push(newFruit);

    // Cooldown before next drop
    canDropRef.current = false;
    currentFruitRef.current = nextFruitRef.current;
    nextFruitRef.current = getRandomSpawnFruit();
    setCurrentFruitUI(currentFruitRef.current);
    setNextFruitUI(nextFruitRef.current);

    setTimeout(() => {
      canDropRef.current = true;
    }, 600);
  }, [gameOver]);

  // Restart game
  const resetGame = useCallback(() => {
    fruitsRef.current = [];
    currentFruitRef.current = getRandomSpawnFruit();
    nextFruitRef.current = getRandomSpawnFruit();
    setCurrentFruitUI(currentFruitRef.current);
    setNextFruitUI(nextFruitRef.current);
    canDropRef.current = true;
    dangerTimerRef.current = 0;
    setScore(0);
    setGameOver(false);
  }, []);

  // Keyboard navigation & controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        dropXRef.current = Math.max(currentFruitRef.current.radius, dropXRef.current - 20);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        dropXRef.current = Math.min(CONTAINER_WIDTH - currentFruitRef.current.radius, dropXRef.current + 20);
      } else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        dropFruit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dropFruit]);

  // Main Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const updatePhysics = () => {
      const fruits = fruitsRef.current;

      // 1. Move fruits & apply gravity
      for (let i = 0; i < fruits.length; i++) {
        const f = fruits[i];
        f.vy += GRAVITY;
        f.vx *= FRICTION;
        f.x += f.vx;
        f.y += f.vy;

        // Container boundary collisions
        // Bottom wall
        if (f.y + f.radius > CONTAINER_HEIGHT) {
          f.y = CONTAINER_HEIGHT - f.radius;
          f.vy = -f.vy * RESTITUTION;
          if (Math.abs(f.vy) < 0.2) f.vy = 0;
        }
        // Left wall
        if (f.x - f.radius < 0) {
          f.x = f.radius;
          f.vx = -f.vx * RESTITUTION;
        }
        // Right wall
        if (f.x + f.radius > CONTAINER_WIDTH) {
          f.x = CONTAINER_WIDTH - f.radius;
          f.vx = -f.vx * RESTITUTION;
        }
      }

      // 2. Resolve pairwise fruit collisions & merging
      const toRemove = new Set();
      const toAdd = [];

      for (let i = 0; i < fruits.length; i++) {
        for (let j = i + 1; j < fruits.length; j++) {
          const f1 = fruits[i];
          const f2 = fruits[j];

          if (toRemove.has(f1.id) || toRemove.has(f2.id)) continue;

          const dx = f2.x - f1.x;
          const dy = f2.y - f1.y;
          const dist = Math.hypot(dx, dy);
          const minDist = f1.radius + f2.radius;

          if (dist < minDist) {
            // Check if same type -> MERGE!
            if (f1.level === f2.level && f1.level < FRUITS.length - 1) {
              toRemove.add(f1.id);
              toRemove.add(f2.id);

              const nextLevel = f1.level + 1;
              const nextDef = FRUITS[nextLevel];

              const mergedFruit = {
                id: Math.random().toString(36).substring(2, 9),
                level: nextLevel,
                radius: nextDef.radius,
                emoji: nextDef.emoji,
                color: nextDef.color,
                x: (f1.x + f2.x) / 2,
                y: (f1.y + f2.y) / 2,
                vx: (f1.vx + f2.vx) * 0.5,
                vy: (f1.vy + f2.vy) * 0.5,
                settled: false,
              };

              toAdd.push(mergedFruit);
              setScore(s => s + nextDef.score);
            } else {
              // Standard circle elastic collision response
              const overlap = minDist - dist;
              const nx = dist === 0 ? 1 : dx / dist;
              const ny = dist === 0 ? 0 : dy / dist;

              // Positional correction
              f1.x -= nx * overlap * 0.5;
              f1.y -= ny * overlap * 0.5;
              f2.x += nx * overlap * 0.5;
              f2.y += ny * overlap * 0.5;

              // Velocity exchange
              const kx = f1.vx - f2.vx;
              const ky = f1.vy - f2.vy;
              const p = 2 * (nx * kx + ny * ky) / 2;

              f1.vx -= p * nx * 0.8;
              f1.vy -= p * ny * 0.8;
              f2.vx += p * nx * 0.8;
              f2.vy += p * ny * 0.8;
            }
          }
        }
      }

      // Filter merged fruits
      if (toRemove.size > 0) {
        fruitsRef.current = fruits.filter(f => !toRemove.has(f.id)).concat(toAdd);
      }

      // 3. Danger Line Check (Game Over condition)
      let dangerous = false;
      for (const f of fruitsRef.current) {
        if (f.y - f.radius < DANGER_LINE_Y && Math.abs(f.vy) < 0.5 && f.y > 60) {
          dangerous = true;
          break;
        }
      }

      if (dangerous) {
        dangerTimerRef.current += 1;
        if (dangerTimerRef.current > 120) { // ~2 seconds above line
          setGameOver(true);
        }
      } else {
        dangerTimerRef.current = Math.max(0, dangerTimerRef.current - 1);
      }
    };

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, CONTAINER_WIDTH, CONTAINER_HEIGHT);

      // Background container styling
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, CONTAINER_WIDTH, CONTAINER_HEIGHT);

      // Draw Danger Line
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = dangerTimerRef.current > 0 ? '#ef4444' : 'rgba(239, 68, 68, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, DANGER_LINE_Y);
      ctx.lineTo(CONTAINER_WIDTH, DANGER_LINE_Y);
      ctx.stroke();
      ctx.restore();

      // Draw Dropper Preview Line & Current Spawn Fruit
      if (canDropRef.current && !gameOver) {
        const curFruit = currentFruitRef.current;
        const curX = Math.max(curFruit.radius, Math.min(CONTAINER_WIDTH - curFruit.radius, dropXRef.current));

        // Dashed drop line
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(curX, 50);
        ctx.lineTo(curX, CONTAINER_HEIGHT);
        ctx.stroke();
        ctx.restore();

        // Spawn Fruit Circle & Emoji
        ctx.save();
        ctx.beginPath();
        ctx.arc(curX, 50, curFruit.radius, 0, Math.PI * 2);
        ctx.fillStyle = curFruit.color;
        ctx.shadowColor = curFruit.color;
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.font = `${curFruit.radius * 1.2}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(curFruit.emoji, curX, 50);
        ctx.restore();
      }

      // Draw Fruits in container
      for (const f of fruitsRef.current) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.stroke();

        // Draw Fruit Emoji inside
        ctx.font = `${f.radius * 1.1}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(f.emoji, f.x, f.y + 1);
        ctx.restore();
      }
    };

    const loop = () => {
      if (!gameOver) {
        updatePhysics();
      }
      render();
      animFrameRef.current = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [gameOver]);

  // Mouse move handler over container
  const handleMouseMove = (e) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    dropXRef.current = mouseX;
  };

  return (
    <div className="suika-page">
      {/* Top Arcade Header */}
      <header className="arcade-header">
        <button className="back-menu-btn" onClick={onBackToMenu}>
          ← Menú Principal
        </button>
        <h1 className="suika-logo">🍉 SUIKA GAME</h1>
        <div className="header-actions">
          <button className="arcade-btn danger" onClick={resetGame}>
            ↺ Reiniciar
          </button>
        </div>
      </header>

      <div className="suika-container">
        {/* Left Side Stats & Next Fruit */}
        <aside className="suika-side-panel left">
          <div className="stat-card">
            <span className="stat-label">Puntos</span>
            <span className="stat-value gold">{score}</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Récord</span>
            <span className="stat-value">{highScore}</span>
          </div>

          {/* Next Fruit Preview */}
          <div className="next-fruit-card">
            <span className="stat-label">Siguiente</span>
            <div
              className="next-fruit-bubble"
              style={{ backgroundColor: nextFruitUI?.color }}
            >
              <span>{nextFruitUI?.emoji}</span>
            </div>
            <span className="next-fruit-name">{nextFruitUI?.name}</span>
          </div>
        </aside>

        {/* Center: Main Game Container Canvas */}
        <main className="suika-canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={CONTAINER_WIDTH}
            height={CONTAINER_HEIGHT}
            className="suika-canvas"
            onMouseMove={handleMouseMove}
            onClick={dropFruit}
          />

          {/* Game Over Modal */}
          {gameOver && (
            <div className="tetris-overlay game-over">
              <div className="overlay-content">
                <h2 className="game-over-title">¡JUEGO TERMINADO!</h2>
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

        {/* Right Side: Evolution Guide */}
        <aside className="suika-side-panel right">
          <div className="evolution-card">
            <h4>Cadena de Evolución</h4>
            <div className="evolution-list">
              {FRUITS.map((f) => (
                <div key={f.level} className="evolution-item">
                  <span className="evolution-emoji">{f.emoji}</span>
                  <span className="evolution-name">{f.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SuikaGame;
