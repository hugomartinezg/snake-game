import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState, setDirection, tick, placeFood } from '../src/gameLogic.js';

function rngFrom(values) {
  let i = 0;
  return () => {
    const value = values[Math.min(i, values.length - 1)] ?? 0;
    i += 1;
    return value;
  };
}

test('initial state has 3-long snake, score 0, and food not on snake', () => {
  const state = createInitialState({ gridSize: 10, rng: () => 0 });

  assert.equal(state.snake.length, 3);
  assert.equal(state.score, 0);
  assert.equal(state.gameOver, false);
  assert.ok(state.food);

  const overlaps = state.snake.some((s) => s.x === state.food.x && s.y === state.food.y);
  assert.equal(overlaps, false);
});

test('snake moves one cell per tick in current direction', () => {
  const state = createInitialState({ gridSize: 10, rng: () => 0.2 });
  const next = tick(state, () => 0.2);

  assert.deepEqual(next.snake[0], { x: state.snake[0].x + 1, y: state.snake[0].y });
  assert.equal(next.snake.length, state.snake.length);
  assert.equal(next.score, 0);
});

test('direction change rejects opposite direction', () => {
  const state = createInitialState({ gridSize: 10, rng: () => 0.2 });
  const changed = setDirection(state, 'LEFT');

  assert.equal(changed.pendingDirection, 'RIGHT');
});

test('eating food grows snake and increments score', () => {
  const state = {
    gridSize: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: 'RIGHT',
    pendingDirection: 'RIGHT',
    food: { x: 4, y: 3 },
    score: 0,
    gameOver: false
  };

  const next = tick(state, () => 0);

  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 4);
  assert.notDeepEqual(next.food, state.food);
});

test('wall collision causes game over', () => {
  const state = {
    gridSize: 5,
    snake: [
      { x: 4, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 2 }
    ],
    direction: 'RIGHT',
    pendingDirection: 'RIGHT',
    food: { x: 0, y: 0 },
    score: 0,
    gameOver: false
  };

  const next = tick(state, () => 0);
  assert.equal(next.gameOver, true);
});

test('self collision causes game over', () => {
  const state = {
    gridSize: 7,
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 2 },
      { x: 2, y: 2 },
      { x: 2, y: 4 },
      { x: 2, y: 3 }
    ],
    direction: 'RIGHT',
    pendingDirection: 'UP',
    food: { x: 6, y: 6 },
    score: 0,
    gameOver: false
  };

  const next = tick(state, () => 0);
  assert.equal(next.gameOver, true);
});

test('placeFood only returns free cells', () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 }
  ];

  const food = placeFood(snake, 3, rngFrom([0.99]));

  assert.ok(food);
  const occupied = snake.some((s) => s.x === food.x && s.y === food.y);
  assert.equal(occupied, false);
});
