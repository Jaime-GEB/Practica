import React, { useContext } from 'react';
import Card from './Card';
import { DragContext } from '../context/DragContext';

const Stock = ({ stock, waste, onDraw, onAutoMove, onDropToWaste }) => {
  const { dragging, endDrag } = useContext(DragContext);

  return (
    <div className="stock-area">
      {/* Stock pile */}
      <div
        className={`pile stock-pile ${stock.length === 0 ? 'pile-empty pile-recycle' : ''}`}
        onClick={onDraw}
      >
        {stock.length > 0 ? (
          <div className="card card-face-down">
            <div className="card-back-pattern" />
            {stock.length > 1 && <div className="card-stack-shadow shadow-1" />}
            {stock.length > 2 && <div className="card-stack-shadow shadow-2" />}
          </div>
        ) : (
          <div className="pile-empty">
            <span className="recycle-icon">↺</span>
          </div>
        )}
      </div>

      {/* Waste pile */}
      <div className="pile waste-pile">
        {waste.length > 0 ? (
          <Card
            card={waste[waste.length - 1]}
            source="waste"
            sourceIndex={0}
            stackIndex={0}
            onDoubleClick={() => onAutoMove('waste', 0)}
          />
        ) : (
          <div className="pile-empty" />
        )}
      </div>
    </div>
  );
};

export default Stock;
