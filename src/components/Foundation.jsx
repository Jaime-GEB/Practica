import React, { useContext } from 'react';
import Card from './Card';
import { DragContext } from '../context/DragContext';
import { canDropOnFoundation } from '../utils/rules';

const Foundation = ({ foundations, onDrop, onAutoMove }) => {
  const { dragging, endDrag } = useContext(DragContext);

  const handleDragOver = (e, foundIdx) => {
    e.preventDefault();
    if (!dragging) return;
    const card = dragging.card;
    if (canDropOnFoundation(card, foundations[foundIdx])) {
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDrop = (e, foundIdx) => {
    e.preventDefault();
    if (!dragging) return;
    onDrop(dragging, foundIdx);
    endDrag();
  };

  return (
    <div className="foundations">
      {foundations.map((pile, foundIdx) => (
        <div
          key={foundIdx}
          className="pile foundation-pile"
          onDragOver={(e) => handleDragOver(e, foundIdx)}
          onDrop={(e) => handleDrop(e, foundIdx)}
        >
          {pile.length === 0 ? (
            <div className="pile-empty">
              <span className="pile-suit-hint">{'♠♥♦♣'[foundIdx]}</span>
            </div>
          ) : (
            <Card
              card={pile[pile.length - 1]}
              source="foundation"
              sourceIndex={foundIdx}
              stackIndex={0}
              onDoubleClick={() => {}}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default Foundation;
