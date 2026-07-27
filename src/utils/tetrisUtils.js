// Tetromino definitions and color mappings
export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const TETROMINOES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#00f0f0', // Cyan
    glow: 'rgba(0, 240, 240, 0.6)',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#0000f0', // Blue
    glow: 'rgba(0, 0, 240, 0.6)',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#f0a000', // Orange
    glow: 'rgba(240, 160, 0, 0.6)',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#f0f000', // Yellow
    glow: 'rgba(240, 240, 0, 0.6)',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#00f000', // Green
    glow: 'rgba(0, 240, 0, 0.6)',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#a000f0', // Purple
    glow: 'rgba(160, 0, 240, 0.6)',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#f00000', // Red
    glow: 'rgba(240, 0, 0, 0.6)',
  },
};

export const createEmptyBoard = () =>
  Array.from({ length: BOARD_HEIGHT }, () =>
    Array(BOARD_WIDTH).fill({ filled: false, color: null, glow: null })
  );

export const getRandomTetromino = () => {
  const keys = Object.keys(TETROMINOES);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  return {
    type: randomKey,
    shape: TETROMINOES[randomKey].shape,
    color: TETROMINOES[randomKey].color,
    glow: TETROMINOES[randomKey].glow,
  };
};

export const rotateMatrix = (matrix) => {
  const N = matrix.length;
  const result = matrix.map((row, i) =>
    row.map((val, j) => matrix[N - 1 - j][i])
  );
  return result;
};

export const checkCollision = (piece, position, board) => {
  const { shape } = piece;
  const { x: px, y: py } = position;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] !== 0) {
        const boardX = px + c;
        const boardY = py + r;

        // Check boundaries
        if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
          return true;
        }

        // Check collision with fixed blocks (only if within vertical board space)
        if (boardY >= 0 && board[boardY][boardX]?.filled) {
          return true;
        }
      }
    }
  }
  return false;
};
