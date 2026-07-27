export const SUITS = ['♠', '♥', '♦', '♣'];
export const SUIT_NAMES = { '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' };
export const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const RED_SUITS = ['♥', '♦'];

export const createDeck = () => {
  const deck = [];
  let id = 0;
  for (const suit of SUITS) {
    for (const value of VALUES) {
      deck.push({
        id: id++,
        suit,
        value,
        rank: VALUES.indexOf(value), // 0=Ace, 12=King
        isRed: RED_SUITS.includes(suit),
        faceUp: false,
      });
    }
  }
  return deck;
};

export const shuffle = (deck) => {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const dealGame = () => {
  const deck = shuffle(createDeck());

  // Deal 7 tableau columns
  const tableau = [];
  let idx = 0;
  for (let col = 0; col < 7; col++) {
    const column = [];
    for (let row = 0; row <= col; row++) {
      const card = { ...deck[idx++], faceUp: row === col };
      column.push(card);
    }
    tableau.push(column);
  }

  // Remaining cards go to stock (face down)
  const stock = deck.slice(idx).map(c => ({ ...c, faceUp: false }));

  return {
    tableau,
    foundations: [[], [], [], []],
    stock,
    waste: [],
  };
};
