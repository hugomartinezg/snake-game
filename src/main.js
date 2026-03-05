import { createInitialState, setDirection, tick } from './gameLogic.js';

const TICK_MS = 130;

const board = document.getElementById('board');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const pauseBtn = document.getElementById('pause');
const controlButtons = Array.from(document.querySelectorAll('[data-dir]'));

let state = createInitialState();
let intervalId = null;
let paused = false;

function startLoop() {
  stopLoop();
  intervalId = window.setInterval(() => {
    if (paused) return;

    const next = tick(state);
    state = next;
    render();

    if (state.gameOver) {
      statusEl.textContent = 'Game over. Press Restart to play again.';
      stopLoop();
    }

    if (state.food === null) {
      statusEl.textContent = 'You win. Press Restart to play again.';
      stopLoop();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function restart() {
  state = createInitialState();
  paused = false;
  pauseBtn.textContent = 'Pause';
  statusEl.textContent = 'Use arrows or WASD to move.';
  render();
  startLoop();
}

function togglePause() {
  if (state.gameOver || state.food === null) return;
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  statusEl.textContent = paused ? 'Paused.' : 'Use arrows or WASD to move.';
}

function render() {
  const gridSize = state.gridSize;
  const totalCells = gridSize * gridSize;

  if (board.children.length !== totalCells) {
    board.innerHTML = '';
    for (let i = 0; i < totalCells; i += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      board.appendChild(cell);
    }
  }

  for (const cell of board.children) {
    cell.className = 'cell';
  }

  for (const segment of state.snake) {
    const idx = segment.y * gridSize + segment.x;
    const cell = board.children[idx];
    if (cell) cell.classList.add('snake');
  }

  if (state.food) {
    const idx = state.food.y * gridSize + state.food.x;
    const cell = board.children[idx];
    if (cell) cell.classList.add('food');
  }

  scoreEl.textContent = `Score: ${state.score}`;
}

function onDirectionInput(direction) {
  state = setDirection(state, direction);
}

function onKeyDown(event) {
  const keyMap = {
    ArrowUp: 'UP',
    ArrowDown: 'DOWN',
    ArrowLeft: 'LEFT',
    ArrowRight: 'RIGHT',
    w: 'UP',
    s: 'DOWN',
    a: 'LEFT',
    d: 'RIGHT',
    W: 'UP',
    S: 'DOWN',
    A: 'LEFT',
    D: 'RIGHT'
  };

  const next = keyMap[event.key];
  if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
    event.preventDefault();
    togglePause();
    return;
  }

  if (!next) return;
  event.preventDefault();
  onDirectionInput(next);
}

restartBtn.addEventListener('click', restart);
pauseBtn.addEventListener('click', togglePause);
document.addEventListener('keydown', onKeyDown);

for (const button of controlButtons) {
  button.addEventListener('click', () => {
    onDirectionInput(button.dataset.dir);
  });
}

render();
startLoop();
