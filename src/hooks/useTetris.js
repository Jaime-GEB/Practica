import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  createEmptyBoard,
  getRandomTetromino,
  rotateMatrix,
  checkCollision,
} from '../utils/tetrisUtils';

const BASE_SPEED = 800; // ms per drop at level 1

export const useTetris = () => {
  const [board, setBoard] = useState(createEmptyBoard);
  const [currentPiece, setCurrentPiece] = useState(getRandomTetromino);
  const [nextPiece, setNextPiece] = useState(getRandomTetromino);
  const [position, setPosition] = useState({ x: 3, y: 0 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('tetris_high_score') || '0', 10);
  });
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  const dropIntervalRef = useRef(null);

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('tetris_high_score', score.toString());
    }
  }, [score, highScore]);

  // Merge current piece onto board for rendering preview
  const getRenderBoard = useCallback(() => {
    const tempBoard = board.map(row => [...row]);
    if (!currentPiece || gameOver) return tempBoard;

    const { shape, color, glow } = currentPiece;
    const { x: px, y: py } = position;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const by = py + r;
          const bx = px + c;
          if (by >= 0 && by < BOARD_HEIGHT && bx >= 0 && bx < BOARD_WIDTH) {
            tempBoard[by][bx] = { filled: true, color, glow, active: true };
          }
        }
      }
    }
    return tempBoard;
  }, [board, currentPiece, position, gameOver]);

  // Lock piece onto the board and clear full lines
  const lockPiece = useCallback((pieceToLock, pos) => {
    setBoard(prevBoard => {
      const newBoard = prevBoard.map(row => [...row]);
      const { shape, color, glow } = pieceToLock;
      const { x: px, y: py } = pos;

      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] !== 0) {
            const by = py + r;
            const bx = px + c;
            if (by >= 0 && by < BOARD_HEIGHT && bx >= 0 && bx < BOARD_WIDTH) {
              newBoard[by][bx] = { filled: true, color, glow, active: false };
            }
          }
        }
      }

      // Clear complete lines
      let linesCleared = 0;
      const clearedBoard = newBoard.filter(row => {
        const isFull = row.every(cell => cell.filled);
        if (isFull) linesCleared++;
        return !isFull;
      });

      while (clearedBoard.length < BOARD_HEIGHT) {
        clearedBoard.unshift(Array(BOARD_WIDTH).fill({ filled: false, color: null, glow: null }));
      }

      if (linesCleared > 0) {
        // Scoring formula: Standard Nintendo Tetris
        const linePoints = [0, 100, 300, 500, 800];
        setScore(s => s + (linePoints[linesCleared] || 0) * level);
        setLines(l => {
          const newLines = l + linesCleared;
          const newLevel = Math.floor(newLines / 10) + 1;
          setLevel(newLevel);
          return newLines;
        });
      }

      return clearedBoard;
    });

    // Spawn next piece
    const spawnPos = { x: 3, y: 0 };
    if (checkCollision(nextPiece, spawnPos, board)) {
      setGameOver(true);
    } else {
      setCurrentPiece(nextPiece);
      setNextPiece(getRandomTetromino());
      setPosition(spawnPos);
    }
  }, [nextPiece, board, level]);

  // Move piece down
  const moveDown = useCallback(() => {
    if (gameOver || paused) return;

    const nextPos = { x: position.x, y: position.y + 1 };
    if (!checkCollision(currentPiece, nextPos, board)) {
      setPosition(nextPos);
    } else {
      // Lock current piece
      lockPiece(currentPiece, position);
    }
  }, [currentPiece, position, board, gameOver, paused, lockPiece]);

  // Move left / right
  const moveHorizontal = useCallback((dir) => {
    if (gameOver || paused) return;
    const nextPos = { x: position.x + dir, y: position.y };
    if (!checkCollision(currentPiece, nextPos, board)) {
      setPosition(nextPos);
    }
  }, [currentPiece, position, board, gameOver, paused]);

  // Rotate piece
  const rotate = useCallback(() => {
    if (gameOver || paused) return;
    const rotatedShape = rotateMatrix(currentPiece.shape);
    const rotatedPiece = { ...currentPiece, shape: rotatedShape };

    // Wall kick attempts (original position, shift left, shift right)
    const kicks = [0, -1, 1, -2, 2];
    for (const dx of kicks) {
      const testPos = { x: position.x + dx, y: position.y };
      if (!checkCollision(rotatedPiece, testPos, board)) {
        setCurrentPiece(rotatedPiece);
        setPosition(testPos);
        return;
      }
    }
  }, [currentPiece, position, board, gameOver, paused]);

  // Hard drop
  const hardDrop = useCallback(() => {
    if (gameOver || paused) return;
    let currentY = position.y;
    while (!checkCollision(currentPiece, { x: position.x, y: currentY + 1 }, board)) {
      currentY++;
    }
    const finalPos = { x: position.x, y: currentY };
    setPosition(finalPos);
    setScore(s => s + (currentY - position.y) * 2);
    lockPiece(currentPiece, finalPos);
  }, [currentPiece, position, board, gameOver, paused, lockPiece]);

  // Reset Game
  const resetGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setCurrentPiece(getRandomTetromino());
    setNextPiece(getRandomTetromino());
    setPosition({ x: 3, y: 0 });
    setScore(0);
    setLines(0);
    setLevel(1);
    setGameOver(false);
    setPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    if (!gameOver) {
      setPaused(p => !p);
    }
  }, [gameOver]);

  // Game Loop Timer
  useEffect(() => {
    if (gameOver || paused) return;
    const speed = Math.max(100, BASE_SPEED - (level - 1) * 70);
    dropIntervalRef.current = setInterval(moveDown, speed);
    return () => clearInterval(dropIntervalRef.current);
  }, [moveDown, level, gameOver, paused]);

  // Keyboard controls handler (Arrows + WASD + Space + P/Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault(); // Prevent page scrolling
      }

      switch (e.key) {
        // Move Left: Left Arrow or A
        case 'ArrowLeft':
        case 'a':
        case 'A':
          moveHorizontal(-1);
          break;

        // Move Right: Right Arrow or D
        case 'ArrowRight':
        case 'd':
        case 'D':
          moveHorizontal(1);
          break;

        // Soft Drop: Down Arrow or S
        case 'ArrowDown':
        case 's':
        case 'S':
          moveDown();
          break;

        // Rotate: Up Arrow or W
        case 'ArrowUp':
        case 'w':
        case 'W':
          rotate();
          break;

        // Hard Drop: Spacebar
        case ' ':
          hardDrop();
          break;

        // Pause: P or Escape
        case 'p':
        case 'P':
        case 'Escape':
          togglePause();
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveHorizontal, moveDown, rotate, hardDrop, togglePause]);

  return {
    board: getRenderBoard(),
    nextPiece,
    score,
    highScore,
    lines,
    level,
    gameOver,
    paused,
    resetGame,
    togglePause,
    moveHorizontal,
    moveDown,
    rotate,
    hardDrop,
  };
};
