export const GRID_SIZE = 20;

export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
};

const OPPOSITES = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT'
};

export function createInitialState({ gridSize = GRID_SIZE, rng = Math.random } = {}) {
  const center = Math.floor(gridSize / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];

  return {
    gridSize,
    snake,
    direction: 'RIGHT',
    pendingDirection: 'RIGHT',
    food: placeFood(snake, gridSize, rng),
    score: 0,
    gameOver: false
  };
}

export function setDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) return state;
  if (OPPOSITES[state.direction] === nextDirection) return state;

  return {
    ...state,
    pendingDirection: nextDirection
  };
}

export function tick(state, rng = Math.random) {
  if (state.gameOver) return state;

  const direction = state.pendingDirection;
  const vector = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + vector.x, y: head.y + vector.y };
  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize;

  if (hitWall || intersects(nextHead, collisionBody)) {
    return {
      ...state,
      direction,
      gameOver: true
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    food: ateFood ? placeFood(nextSnake, state.gridSize, rng) : state.food,
    score: ateFood ? state.score + 1 : state.score
  };
}

export function placeFood(snake, gridSize, rng = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(rng() * freeCells.length);
  return freeCells[index];
}

function intersects(cell, snake) {
  return snake.some((segment) => segment.x === cell.x && segment.y === cell.y);
}
