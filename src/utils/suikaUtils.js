// Fruit definitions for Suika Game
export const FRUITS = [
  { level: 0, name: 'Cereza', emoji: '🍒', radius: 15, score: 1, color: '#ff2a4b' },
  { level: 1, name: 'Fresa', emoji: '🍓', radius: 22, score: 3, color: '#ff4d6d' },
  { level: 2, name: 'Uva', emoji: '🍇', radius: 30, score: 6, color: '#9d4edd' },
  { level: 3, name: 'Mandarina', emoji: '🍊', radius: 38, score: 10, color: '#ff9e00' },
  { level: 4, name: 'Naranja', emoji: '🍊', radius: 48, score: 15, color: '#ff6b00' },
  { level: 5, name: 'Manzana', emoji: '🍎', radius: 58, score: 21, color: '#e63946' },
  { level: 6, name: 'Pera', emoji: '🍐', radius: 70, score: 28, color: '#a7c957' },
  { level: 7, name: 'Melocotón', emoji: '🍑', radius: 84, score: 36, color: '#ffb703' },
  { level: 8, name: 'Piña', emoji: '🍍', radius: 98, score: 45, color: '#f4a261' },
  { level: 9, name: 'Melón', emoji: '🍈', radius: 114, score: 55, color: '#52b788' },
  { level: 10, name: 'Sandía', emoji: '🍉', radius: 132, score: 66, color: '#2b9348' },
];

export const getRandomSpawnFruit = () => {
  // Only spawn the 5 smallest fruits (levels 0 to 4)
  const spawnTiers = [0, 0, 0, 1, 1, 2, 2, 3, 4];
  const level = spawnTiers[Math.floor(Math.random() * spawnTiers.length)];
  return FRUITS[level];
};
