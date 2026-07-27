import React, { useContext } from 'react';
import Card from './Card';
import { DragContext } from '../context/DragContext';
import { canDropOnTableau } from '../utils/rules';

const FACE_UP_OFFSET = 28;
const FACE_DOWN_OFFSET = 18;
const CARD_H = 126;

const Tableau = ({ tableau, onDrop, onAutoMove }) => {
  const { dragging, endDrag } = useContext(DragContext);

  const handleDragOver = (e, colIdx) => {
    e.preventDefault();
    if (!dragging) return;
    const card = dragging.card;
    if (canDropOnTableau(card, tableau[colIdx])) {
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDrop = (e, colIdx) => {
    e.preventDefault();
    if (!dragging) return;
    onDrop(dragging, colIdx);
    endDrag();
  };

  return (
    <div className="tableau">
      {tableau.map((column, colIdx) => {
        // Calculate total column height
        let totalHeight = CARD_H;
        if (column.length > 1) {
          for (let i = 0; i < column.length - 1; i++) {
            totalHeight += column[i].faceUp ? FACE_UP_OFFSET : FACE_DOWN_OFFSET;
          }
        }

        return (
          <div
            key={colIdx}
            className="tableau-column"
            style={{ minHeight: totalHeight + 8 }}
            onDragOver={(e) => handleDragOver(e, colIdx)}
            onDrop={(e) => handleDrop(e, colIdx)}
          >
            {column.length === 0 ? (
              <div className="pile-empty tableau-empty" />
            ) : (
              column.map((card, cardIdx) => {
                // Calculate top offset for this card
                let topOffset = 0;
                for (let i = 0; i < cardIdx; i++) {
                  topOffset += column[i].faceUp ? FACE_UP_OFFSET : FACE_DOWN_OFFSET;
                }

                return (
                  <Card
                    key={card.id}
                    card={card}
                    index={cardIdx}
                    source="tableau"
                    sourceIndex={colIdx}
                    stackIndex={cardIdx}
                    onDoubleClick={() => onAutoMove('tableau', colIdx)}
                    style={{ top: topOffset, position: 'absolute' }}
                  />
                );
              })
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Tableau;
