import { SUITS, VALUES } from './deck';

export const canDropOnTableau = (card, targetPile) => {
  if (targetPile.length === 0) {
    return card.value === 'K';
  }
  const topCard = targetPile[targetPile.length - 1];
  if (!topCard.faceUp) return false;
  return topCard.rank === card.rank + 1 && topCard.isRed !== card.isRed;
};

export const canDropOnFoundation = (card, foundation) => {
  if (foundation.length === 0) {
    return card.value === 'A';
  }
  const topCard = foundation[foundation.length - 1];
  return topCard.suit === card.suit && topCard.rank === card.rank - 1;
};

export const findFoundationIndex = (card, foundations) => {
  for (let i = 0; i < foundations.length; i++) {
    if (canDropOnFoundation(card, foundations[i])) return i;
  }
  return -1;
};

export const isGameWon = (foundations) => {
  return foundations.every(f => f.length === 13);
};

export const getScore = (action) => {
  const scores = {
    wasteToTableau: 5,
    wasteToFoundation: 10,
    tableauToFoundation: 10,
    foundationToTableau: -15,
    turnStock: 0,
    flipCard: 5,
  };
  return scores[action] || 0;
};
