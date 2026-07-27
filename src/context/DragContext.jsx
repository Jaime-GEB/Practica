import React, { createContext, useState } from 'react';

export const DragContext = createContext(null);

export const DragProvider = ({ children }) => {
  const [dragging, setDragging] = useState(null);

  const startDrag = (info) => setDragging(info);
  const endDrag = () => setDragging(null);

  return (
    <DragContext.Provider value={{ dragging, startDrag, endDrag }}>
      {children}
    </DragContext.Provider>
  );
};
