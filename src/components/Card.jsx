import React, { useContext } from 'react';
import { DragContext } from '../context/DragContext';

const SUIT_SYMBOLS = { '♠': '♠', '♥': '♥', '♦': '♦', '♣': '♣' };

const Card = ({
  card,
  index = 0,
  source,
  sourceIndex,
  stackIndex,
  onDoubleClick,
  style = {},
}) => {
  const { startDrag, dragging } = useContext(DragContext);

  if (!card) return null;

  const isDragging =
    dragging &&
    dragging.source === source &&
    dragging.sourceIndex === sourceIndex &&
    dragging.stackIndex !== undefined &&
    stackIndex !== undefined &&
    stackIndex >= dragging.stackIndex;

  const handleDragStart = (e) => {
    if (!card.faceUp) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    startDrag({ card, source, sourceIndex, stackIndex: stackIndex ?? index });
    e.dataTransfer.effectAllowed = 'move';
  };

  const colorClass = card.isRed ? 'card-red' : 'card-black';

  return (
    <div
      className={`card ${card.faceUp ? `card-face-up ${colorClass}` : 'card-face-down'} ${isDragging ? 'card-dragging' : ''}`}
      draggable={card.faceUp}
      onDragStart={handleDragStart}
      onDoubleClick={card.faceUp ? onDoubleClick : undefined}
      style={style}
    >
      {card.faceUp ? (
        <>
          <div className="card-corner card-top-left">
            <span className="card-value">{card.value}</span>
            <span className="card-suit">{card.suit}</span>
          </div>
          <div className="card-center-suit">{card.suit}</div>
          <div className="card-corner card-bottom-right">
            <span className="card-value">{card.value}</span>
            <span className="card-suit">{card.suit}</span>
          </div>
        </>
      ) : (
        <div className="card-back-pattern" />
      )}
    </div>
  );
};

export default Card;
