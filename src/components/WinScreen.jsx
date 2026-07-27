import React, { useEffect, useRef } from 'react';

const random = (min, max) => Math.random() * (max - min) + min;

const COLORS = ['#d4af37', '#fff', '#4ade80', '#f87171', '#60a5fa', '#c084fc', '#fb923c'];

const WinScreen = ({ score, moves, time, onNewGame }) => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 200 }, () => ({
      x: random(0, canvas.width),
      y: random(-canvas.height, 0),
      size: random(6, 14),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: random(-2, 2),
      vy: random(2, 6),
      rotation: random(0, 360),
      rotationSpeed: random(-5, 5),
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.9;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        if (p.y > canvas.height) {
          p.y = random(-100, 0);
          p.x = random(0, canvas.width);
        }
      });
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className="win-overlay">
      <canvas ref={canvasRef} className="win-canvas" />
      <div className="win-card">
        <div className="win-suits">♠ ♥ ♦ ♣</div>
        <h1 className="win-title">¡Felicidades!</h1>
        <p className="win-subtitle">¡Has ganado el Solitario!</p>
        <div className="win-stats">
          <div className="win-stat">
            <span className="win-stat-label">Puntuación</span>
            <span className="win-stat-value gold">{score}</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-label">Movimientos</span>
            <span className="win-stat-value">{moves}</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-label">Tiempo</span>
            <span className="win-stat-value">{formatTime(time)}</span>
          </div>
        </div>
        <button className="win-btn" onClick={onNewGame}>
          ✦ Jugar de Nuevo
        </button>
      </div>
    </div>
  );
};

export default WinScreen;
