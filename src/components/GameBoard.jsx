import React, { useContext } from 'react';
import Stock from './Stock';
import Foundation from './Foundation';
import Tableau from './Tableau';
import HUD from './HUD';
import WinScreen from './WinScreen';
import { useGameState } from '../hooks/useGameState';
import { DragContext } from '../context/DragContext';


const GameBoard = ({ onBackToMenu }) => {
  const {
    gameState,
    score,
    moves,
    time,
    won,
    drawFromStock,
    moveWasteToTableau,
    moveWasteToFoundation,
    moveTableauToFoundation,
    moveTableauToTableau,
    moveFoundationToTableau,
    autoMoveToFoundation,
    undo,
    newGame,
    canUndo,
  } = useGameState();

  const { dragging, endDrag } = useContext(DragContext);

  const { tableau, foundations, stock, waste } = gameState;

  const handleDrop = (dragInfo, target, targetIndex) => {
    if (!dragInfo) return;
    const { source, sourceIndex, stackIndex, card } = dragInfo;

    if (target === 'tableau') {
      if (source === 'waste') {
        moveWasteToTableau(targetIndex);
      } else if (source === 'tableau') {
        if (sourceIndex !== targetIndex) {
          moveTableauToTableau(sourceIndex, stackIndex, targetIndex);
        }
      } else if (source === 'foundation') {
        moveFoundationToTableau(sourceIndex, targetIndex);
      }
    } else if (target === 'foundation') {
      if (source === 'waste') {
        moveWasteToFoundation(targetIndex);
      } else if (source === 'tableau') {
        moveTableauToFoundation(sourceIndex, targetIndex);
      }
    }
  };

  return (
    <div className="game-board">
      <HUD
        score={score}
        moves={moves}
        time={time}
        onNewGame={newGame}
        onUndo={undo}
        canUndo={canUndo}
        onBackToMenu={onBackToMenu}
      />

      <div className="top-row">
        <Stock
          stock={stock}
          waste={waste}
          onDraw={drawFromStock}
          onAutoMove={autoMoveToFoundation}
        />
        <div className="spacer" />
        <Foundation
          foundations={foundations}
          onDrop={(dragInfo, foundIdx) => handleDrop(dragInfo, 'foundation', foundIdx)}
          onAutoMove={autoMoveToFoundation}
        />
      </div>

      <Tableau
        tableau={tableau}
        onDrop={(dragInfo, colIdx) => handleDrop(dragInfo, 'tableau', colIdx)}
        onAutoMove={autoMoveToFoundation}
      />

      {won && (
        <WinScreen
          score={score}
          moves={moves}
          time={time}
          onNewGame={newGame}
        />
      )}
    </div>
  );
};

export default GameBoard;
