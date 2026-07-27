import React from 'react';

const TetrisBoard = ({ board }) => {
  return (
    <div className="tetris-board">
      {board.map((row, rIdx) => (
        <div key={rIdx} className="tetris-row">
          {row.map((cell, cIdx) => (
            <div
              key={cIdx}
              className={`tetris-cell ${cell.filled ? 'filled' : ''} ${cell.active ? 'active' : ''}`}
              style={
                cell.filled
                  ? {
                      backgroundColor: cell.color,
                      boxShadow: `0 0 10px ${cell.glow || cell.color}, inset 0 0 6px rgba(255,255,255,0.4)`,
                      borderColor: 'rgba(255,255,255,0.4)',
                    }
                  : {}
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default TetrisBoard;
