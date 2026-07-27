import { useState, useCallback, useRef, useEffect } from 'react';
import { dealGame } from '../utils/deck';
import {
  canDropOnTableau,
  canDropOnFoundation,
  findFoundationIndex,
  isGameWon,
  getScore,
} from '../utils/rules';

const cloneState = (state) => ({
  tableau: state.tableau.map(col => col.map(c => ({ ...c }))),
  foundations: state.foundations.map(f => f.map(c => ({ ...c }))),
  stock: state.stock.map(c => ({ ...c })),
  waste: state.waste.map(c => ({ ...c })),
});

export const useGameState = () => {
  const [gameState, setGameState] = useState(() => dealGame());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [won, setWon] = useState(false);
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (!won) setTime(t => t + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [won]);

  const saveHistory = useCallback((state) => {
    setHistory(h => [...h.slice(-20), cloneState(state)]);
  }, []);

  const addScore = useCallback((action) => {
    setScore(s => Math.max(0, s + getScore(action)));
  }, []);

  const checkWin = useCallback((foundations) => {
    if (isGameWon(foundations)) {
      setWon(true);
      clearInterval(timerRef.current);
    }
  }, []);

  // Draw from stock
  const drawFromStock = useCallback(() => {
    setGameState(prev => {
      const next = cloneState(prev);
      if (next.stock.length === 0) {
        // Recycle waste
        next.stock = next.waste.reverse().map(c => ({ ...c, faceUp: false }));
        next.waste = [];
        return next;
      }
      const card = { ...next.stock.pop(), faceUp: true };
      next.waste.push(card);
      saveHistory(prev);
      return next;
    });
    setMoves(m => m + 1);
  }, [saveHistory]);

  // Move from waste to tableau
  const moveWasteToTableau = useCallback((colIdx) => {
    setGameState(prev => {
      if (prev.waste.length === 0) return prev;
      const topWaste = prev.waste[prev.waste.length - 1];
      if (!canDropOnTableau(topWaste, prev.tableau[colIdx])) return prev;

      const next = cloneState(prev);
      const card = next.waste.pop();
      next.tableau[colIdx].push({ ...card, faceUp: true });
      saveHistory(prev);
      addScore('wasteToTableau');
      setMoves(m => m + 1);
      return next;
    });
  }, [saveHistory, addScore]);

  // Move from waste to foundation
  const moveWasteToFoundation = useCallback((foundIdx) => {
    setGameState(prev => {
      if (prev.waste.length === 0) return prev;
      const topWaste = prev.waste[prev.waste.length - 1];
      if (!canDropOnFoundation(topWaste, prev.foundations[foundIdx])) return prev;

      const next = cloneState(prev);
      const card = next.waste.pop();
      next.foundations[foundIdx].push({ ...card, faceUp: true });
      saveHistory(prev);
      addScore('wasteToFoundation');
      setMoves(m => m + 1);
      checkWin(next.foundations);
      return next;
    });
  }, [saveHistory, addScore, checkWin]);

  // Move from tableau to foundation
  const moveTableauToFoundation = useCallback((fromCol, foundIdx) => {
    setGameState(prev => {
      const col = prev.tableau[fromCol];
      if (col.length === 0) return prev;
      const topCard = col[col.length - 1];
      if (!canDropOnFoundation(topCard, prev.foundations[foundIdx])) return prev;

      const next = cloneState(prev);
      const card = next.tableau[fromCol].pop();
      next.foundations[foundIdx].push({ ...card, faceUp: true });
      // Flip top card of source column
      if (next.tableau[fromCol].length > 0) {
        const lastCard = next.tableau[fromCol][next.tableau[fromCol].length - 1];
        if (!lastCard.faceUp) {
          lastCard.faceUp = true;
          addScore('flipCard');
        }
      }
      saveHistory(prev);
      addScore('tableauToFoundation');
      setMoves(m => m + 1);
      checkWin(next.foundations);
      return next;
    });
  }, [saveHistory, addScore, checkWin]);

  // Move from tableau to tableau (stack of cards)
  const moveTableauToTableau = useCallback((fromCol, fromIdx, toCol) => {
    setGameState(prev => {
      const sourcePile = prev.tableau[fromCol];
      const card = sourcePile[fromIdx];
      if (!card || !card.faceUp) return prev;
      if (!canDropOnTableau(card, prev.tableau[toCol])) return prev;

      const next = cloneState(prev);
      const movingCards = next.tableau[fromCol].splice(fromIdx);
      next.tableau[toCol].push(...movingCards);

      // Flip newly exposed top card
      if (next.tableau[fromCol].length > 0) {
        const lastCard = next.tableau[fromCol][next.tableau[fromCol].length - 1];
        if (!lastCard.faceUp) {
          lastCard.faceUp = true;
          addScore('flipCard');
        }
      }
      saveHistory(prev);
      setMoves(m => m + 1);
      return next;
    });
  }, [saveHistory, addScore]);

  // Move foundation card back to tableau
  const moveFoundationToTableau = useCallback((foundIdx, toCol) => {
    setGameState(prev => {
      const found = prev.foundations[foundIdx];
      if (found.length === 0) return prev;
      const topCard = found[found.length - 1];
      if (!canDropOnTableau(topCard, prev.tableau[toCol])) return prev;

      const next = cloneState(prev);
      const card = next.foundations[foundIdx].pop();
      next.tableau[toCol].push({ ...card, faceUp: true });
      saveHistory(prev);
      addScore('foundationToTableau');
      setMoves(m => m + 1);
      return next;
    });
  }, [saveHistory, addScore]);

  // Auto-move top card to foundation
  const autoMoveToFoundation = useCallback((source, sourceIdx) => {
    setGameState(prev => {
      let card = null;
      const next = cloneState(prev);

      if (source === 'waste') {
        if (next.waste.length === 0) return prev;
        card = next.waste[next.waste.length - 1];
      } else if (source === 'tableau') {
        const col = next.tableau[sourceIdx];
        if (col.length === 0) return prev;
        card = col[col.length - 1];
        if (!card.faceUp) return prev;
      } else if (source === 'foundation') {
        return prev;
      }

      const fi = findFoundationIndex(card, next.foundations);
      if (fi === -1) return prev;

      if (source === 'waste') {
        next.waste.pop();
        addScore('wasteToFoundation');
      } else {
        next.tableau[sourceIdx].pop();
        // Flip newly exposed top card
        if (next.tableau[sourceIdx].length > 0) {
          const lastCard = next.tableau[sourceIdx][next.tableau[sourceIdx].length - 1];
          if (!lastCard.faceUp) {
            lastCard.faceUp = true;
            addScore('flipCard');
          }
        }
        addScore('tableauToFoundation');
      }

      next.foundations[fi].push({ ...card, faceUp: true });
      saveHistory(prev);
      setMoves(m => m + 1);
      checkWin(next.foundations);
      return next;
    });
  }, [saveHistory, addScore, checkWin]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setGameState(cloneState(prev));
    setScore(s => Math.max(0, s - 5));
  }, [history]);

  const newGame = useCallback(() => {
    setGameState(dealGame());
    setScore(0);
    setMoves(0);
    setTime(0);
    setWon(false);
    setHistory([]);
  }, []);

  return {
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
    canUndo: history.length > 0,
    canDropOnTableau,
    canDropOnFoundation,
  };
};
