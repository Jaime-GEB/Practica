import React from 'react';

const NextPiece = ({ piece }) => {
  if (!piece) return null;
  const { shape, color, glow } = piece;

  return (
    <div className="next-piece-container">
      <h4 className="panel-title">Siguiente</h4>
      <div className="next-piece-grid">
        {shape.map((row, rIdx) => (
          <div key={rIdx} className="next-piece-row">
            {row.map((cell, cIdx) => (
              <div
                key={cIdx}
                className={`next-piece-cell ${cell ? 'filled' : ''}`}
                style={
                  cell
                    ? {
                        backgroundColor: color,
                        boxShadow: `0 0 8px ${glow || color}`,
                        borderColor: 'rgba(255,255,255,0.4)',
                      }
                    : {}
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NextPiece;
