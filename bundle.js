/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/app.js"
/*!********************!*\
  !*** ./src/app.js ***!
  \********************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createApp: () => (/* binding */ createApp)
/* harmony export */ });
/* harmony import */ var _game_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./game.js */ "./src/game.js");
/* harmony import */ var _ship_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./ship.js */ "./src/ship.js");



function createApp() {
  const game = new _game_js__WEBPACK_IMPORTED_MODULE_0__.Game();

  // auto-place computer fleet
  game.computer.gameboard.placeShipsRandomly([
    new _ship_js__WEBPACK_IMPORTED_MODULE_1__.Ship(5),
    new _ship_js__WEBPACK_IMPORTED_MODULE_1__.Ship(4),
    new _ship_js__WEBPACK_IMPORTED_MODULE_1__.Ship(3),
    new _ship_js__WEBPACK_IMPORTED_MODULE_1__.Ship(3),
    new _ship_js__WEBPACK_IMPORTED_MODULE_1__.Ship(2),
  ]);

  return { game };
}

/***/ },

/***/ "./src/dom.js"
/*!********************!*\
  !*** ./src/dom.js ***!
  \********************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildBoard: () => (/* binding */ buildBoard),
/* harmony export */   getDom: () => (/* binding */ getDom)
/* harmony export */ });
function getDom() {
  const statusEl = document.getElementById("status");
  const playerBoardEl = document.getElementById("player-board");
  const computerBoardEl = document.getElementById("computer-board");

  if (!statusEl || !playerBoardEl || !computerBoardEl) {
    throw new Error("Missing DOM elements: #status, #player-board, #computer-board");
  }

  return { statusEl, playerBoardEl, computerBoardEl };
}

function buildBoard(el) {
  el.innerHTML = "";
  for (let i = 0; i < 100; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = String(i);
    el.appendChild(cell);
  }
}

/***/ },

/***/ "./src/eventsBattle.js"
/*!*****************************!*\
  !*** ./src/eventsBattle.js ***!
  \*****************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   bindBattleEvents: () => (/* binding */ bindBattleEvents)
/* harmony export */ });
function bindBattleEvents({ dom, game, render }) {
  const { computerBoardEl, statusEl } = dom;

  computerBoardEl.addEventListener("click", (e) => {
    if (game.phase !== "battle") return;
    if (game.gameOver) return;

    const cell = e.target.closest(".cell");
    if (!cell) return;

    const index = Number(cell.dataset.index);

    // block re-attacks
    if (game.computer.gameboard.hasBeenAttacked(index)) {
      statusEl.textContent = "Already attacked that cell.";
      return;
    }

    const msg = game.playerTurn(index);
    if (msg) console.log(msg);

    if (!game.gameOver && game.current === "computer") {
      game.computerTurn();
    }

    render();
  });
}

/***/ },

/***/ "./src/eventsPlacement.js"
/*!********************************!*\
  !*** ./src/eventsPlacement.js ***!
  \********************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   bindPlacementEvents: () => (/* binding */ bindPlacementEvents)
/* harmony export */ });
/* harmony import */ var _ship_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./ship.js */ "./src/ship.js");
/* harmony import */ var _uiState_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./uiState.js */ "./src/uiState.js");



function areAdjacent(a, b) {
  const diff = Math.abs(a - b);
  if (diff === 1) return Math.floor(a / 10) === Math.floor(b / 10); // no wrap
  return diff === 10;
}

function isStraightLine(coords) {
  if (coords.length <= 2) return true;

  const rows = coords.map((i) => Math.floor(i / 10));
  const cols = coords.map((i) => i % 10);

  const sameRow = rows.every((r) => r === rows[0]);
  const sameCol = cols.every((c) => c === cols[0]);

  return sameRow || sameCol;
}

function tryPlace({ game, ui, render }) {
  const result = game.placePlayerShip(ui.preview, _ship_js__WEBPACK_IMPORTED_MODULE_0__.Ship);
  if (!result.ok) console.log(result.reason);
  render();
}

function bindPlacementEvents({ dom, game, ui, render }) {
  const { playerBoardEl } = dom;

  // DRAG: mousedown
  playerBoardEl.addEventListener("mousedown", (e) => {
    if (game.phase !== "placement") return;

    const cell = e.target.closest(".cell");
    if (!cell) return;

    ui.isDown = true;
    ui.dragMoved = false;
    ui.dragStart = Number(cell.dataset.index);
    ui.preview = [];
    render();
  });

  // DRAG: mouseover
  playerBoardEl.addEventListener("mouseover", (e) => {
    if (game.phase !== "placement") return;
    if (!ui.isDown) return;

    const cell = e.target.closest(".cell");
    if (!cell) return;

    const end = Number(cell.dataset.index);
    const start = ui.dragStart;
    const needed = game.getCurrentShipLength();
    if (start === null || !needed) return;

    if (end !== start) ui.dragMoved = true;

    const line = game.player.gameboard.buildLineCoordinates(start, end);
    if (!line || line.length !== needed) {
      ui.preview = [];
      render();
      return;
    }

    ui.preview = line;
    render();
  });

  // DRAG: mouseup (global)
  window.addEventListener("mouseup", () => {
    if (game.phase !== "placement") return;
    if (!ui.isDown) return;

    if (ui.dragMoved && ui.preview.length) {
      ui.suppressNextClick = true;
      tryPlace({ game, ui, render });
      (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.clearClickSelection)(ui);
    }

    (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.clearDragSelection)(ui);
    render();
  });

  // CLICK: start+end and cell-by-cell
  playerBoardEl.addEventListener("click", (e) => {
    if (game.phase !== "placement") return;

    if (ui.suppressNextClick) {
      ui.suppressNextClick = false;
      return;
    }

    const cell = e.target.closest(".cell");
    if (!cell) return;

    const idx = Number(cell.dataset.index);
    const needed = game.getCurrentShipLength();
    if (!needed) return;

    // first click
    if (ui.startIndex === null) {
      if (!game.player.gameboard.canPlaceAt([idx])) return;
      ui.startIndex = idx;
      ui.preview = [idx];
      render();
      return;
    }

    const start = ui.startIndex;

    // cancel
    if (idx === start) {
      (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.clearClickSelection)(ui);
      render();
      return;
    }

    // try start+end line
    const line = game.player.gameboard.buildLineCoordinates(start, idx);
    if (line && line.length === needed && game.player.gameboard.canPlaceAt(line)) {
      ui.preview = line;
      tryPlace({ game, ui, render });
      (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.clearClickSelection)(ui);
      render();
      return;
    }

    // cell-by-cell extend
    const current = ui.preview;
    const last = current[current.length - 1];

    if (!areAdjacent(last, idx)) return;
    if (current.includes(idx)) return;

    const candidate = [...current, idx];

    if (!isStraightLine(candidate)) return;
    if (!game.player.gameboard.canPlaceAt(candidate)) return;

    ui.preview = candidate;
    render();

    if (candidate.length === needed) {
      tryPlace({ game, ui, render });
      (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.clearClickSelection)(ui);
      render();
    }
  });
}

/***/ },

/***/ "./src/game.js"
/*!*********************!*\
  !*** ./src/game.js ***!
  \*********************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Game: () => (/* binding */ Game)
/* harmony export */ });
/* harmony import */ var _player_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./player.js */ "./src/player.js");


class Game {
  constructor() {
    this.player = new _player_js__WEBPACK_IMPORTED_MODULE_0__.Player(false);
    this.computer = new _player_js__WEBPACK_IMPORTED_MODULE_0__.Player(true);

    this.current = "player"; // "player" | "computer"
    this.winner = null;

    this.phase = "placement"; // "placement" | "battle"
    this.fleetToPlace = [5, 4, 3, 3, 2]; // Ship lengths to place
  }

  get gameOver() {
    return this.winner !== null;
  }

  playerTurn(index) {
    if (this.phase !== "battle") return "Finish placing ships first";
    if (this.gameOver) return "Game over";
    if (this.current !== "player") return "Not player's turn";

    this.player.attack(this.computer.gameboard, index);

    if (this.computer.gameboard.allShipsSunk()) {
      this.winner = "player";
      return "Player wins";
    }

    this.current = "computer";
    return "Player moved";
  }

  getCurrentShipLength() {
    return this.fleetToPlace[0] ?? null;
  }

  placePlayerShip(coords, ShipClass) {
    if (this.phase !== "placement")
      return { ok: false, reason: "Not in placement phase" };

    const needed = this.getCurrentShipLength();
    if (!needed) return { ok: false, reason: "No ships left to place" };

    if (!coords || coords.length !== needed) {
      return { ok: false, reason: `Need length ${needed}` };
    }

    if (!this.player.gameboard.canPlaceAt(coords)) {
      return { ok: false, reason: "Invalid placement (overlap/out of bounds)" };
    }

    this.player.gameboard.placeShip(new ShipClass(needed), coords);
    this.fleetToPlace.shift();

    if (this.fleetToPlace.length === 0) {
      this.phase = "battle";
      this.current = "player";
    }

    return { ok: true, placedLength: needed };
  }

  getPlacementStatus() {
    const next = this.getCurrentShipLength();
    return next ? `Place ship length ${next}` : "All ships placed";
  }

  computerTurn() {
    if (this.gameOver) return "Game over";
    if (this.current !== "computer") return "Not computer's turn";

    const attackedIndex = this.computer.randomAttack(this.player.gameboard);

    if (this.player.gameboard.allShipsSunk()) {
      this.winner = "computer";
      return attackedIndex;
    }

    this.current = "player";
    return attackedIndex;
  }
}

/***/ },

/***/ "./src/gameboard.js"
/*!**************************!*\
  !*** ./src/gameboard.js ***!
  \**************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Gameboard: () => (/* binding */ Gameboard)
/* harmony export */ });
class Gameboard {
  constructor() {
    this.ships = [];
    this.missedAttacks = [];
    this.hitAttacks = [];
  }

  placeShip(ship, coordinates) {
    this.ships.push({
      ship: ship,
      coordinates: coordinates,
    });
  }

  receiveAttack(index) {
    // block repeated attacks
    if (this.hasBeenAttacked(index)) {
      return;
    }

    // check ships
    for (let i = 0; i < this.ships.length; i++) {
      const shipData = this.ships[i];

      if (shipData.coordinates.includes(index)) {
        shipData.ship.hit();
        this.hitAttacks.push(index);
        return;
      }
    }

    // if no ship was hit, it's a miss
    this.missedAttacks.push(index);
  }

  hasBeenAttacked(index) {
    return this.missedAttacks.includes(index) || this.hitAttacks.includes(index);
  }

  allShipsSunk() {
    if (this.ships.length === 0) return false; // no ships placed
    return this.ships.every((shipData) => shipData.ship.isSunk());
  }

  // ----------------------------
  // AUTO-PLACE (10x10: 0..99)
  // ----------------------------

  getAllOccupiedCells() {
    return this.ships.flatMap((shipData) => shipData.coordinates);
  }

  canPlaceAt(coordinates) {
    // within bounds
    const inBounds = coordinates.every((c) => c >= 0 && c <= 99);
    if (!inBounds) return false;

    // no overlap
    const occupied = new Set(this.getAllOccupiedCells());
    const overlaps = coordinates.some((c) => occupied.has(c));
    if (overlaps) return false;

    return true;
  }

  buildCoordinates(start, length, direction) {
    const coords = [];

    if (direction === "H") {
      // must stay in the same row
      const row = Math.floor(start / 10);
      const end = start + (length - 1);
      if (Math.floor(end / 10) !== row) return null;

      for (let i = 0; i < length; i++) coords.push(start + i);
      return coords;
    }

    if (direction === "V") {
      const end = start + 10 * (length - 1);
      if (end > 99) return null;

      for (let i = 0; i < length; i++) coords.push(start + 10 * i);
      return coords;
    }

    return null;
  }

  buildLineCoordinates(start, end) {
    const startRow = Math.floor(start / 10);
    const startCol = start % 10;
    const endRow = Math.floor(end / 10);
    const endCol = end % 10;

    //must be in the same row or column
    const sameRow = startRow === endRow;
    const sameCol = startCol === endCol;
    if (!sameRow && !sameCol) return null;

    const step = sameRow ? (endCol > startCol ? 1 : -1) : (endRow > startRow ? 10 : -10);

    const coords = [];
    for (let i = start; ; i += step) {
      coords.push(i);
      if (i === end) break;
    }
    return coords;
  }

  placeShipRandomly(ship) {
    const length = ship.length; // Ship must have .length
    const directions = ["H", "V"];

    while (true) {
      const start = Math.floor(Math.random() * 100);
      const dir = directions[Math.floor(Math.random() * directions.length)];

      const coords = this.buildCoordinates(start, length, dir);
      if (!coords) continue;

      if (this.canPlaceAt(coords)) {
        this.placeShip(ship, coords);
        return coords; // helpful for debugging
      }
    }
  }

  placeShipsRandomly(ships) {
    ships.forEach((ship) => this.placeShipRandomly(ship));
  }
}

/***/ },

/***/ "./src/player.js"
/*!***********************!*\
  !*** ./src/player.js ***!
  \***********************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Player: () => (/* binding */ Player)
/* harmony export */ });
/* harmony import */ var _gameboard_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./gameboard.js */ "./src/gameboard.js");


class Player {
    constructor (isComputer = false) {
        this.gameboard = new _gameboard_js__WEBPACK_IMPORTED_MODULE_0__.Gameboard();
        this.isComputer = isComputer;
    }

    attack(enemyBoard, index) {
        enemyBoard.receiveAttack(index);
    }
    randomAttack(enemyBoard) {
        let index;
        do {
            index = Math.floor(Math.random() * 100);
        } while (enemyBoard.hasBeenAttacked(index));
        enemyBoard.receiveAttack(index);
        return index;
    }   
}

/***/ },

/***/ "./src/renderer.js"
/*!*************************!*\
  !*** ./src/renderer.js ***!
  \*************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   render: () => (/* binding */ render)
/* harmony export */ });
function resetBoard(boardEl) {
  for (let i = 0; i < 100; i++) {
    const cell = boardEl.children[i];
    cell.className = "cell";
    cell.textContent = "";
  }
}

function render({ dom, game, ui }) {
  const { statusEl, playerBoardEl, computerBoardEl } = dom;

  resetBoard(playerBoardEl);
  resetBoard(computerBoardEl);

  // player ships visible
  game.player.gameboard.ships.forEach((s) => {
    s.coordinates.forEach((idx) => {
      playerBoardEl.children[idx].classList.add("ship");
    });
  });

  // placement preview (player board only)
  ui.preview.forEach((idx) => {
    playerBoardEl.children[idx].classList.add("preview");
  });

  // attacks on player board
  game.player.gameboard.hitAttacks.forEach((idx) => {
    const c = playerBoardEl.children[idx];
    c.classList.add("hit");
    c.textContent = "X";
  });
  game.player.gameboard.missedAttacks.forEach((idx) => {
    const c = playerBoardEl.children[idx];
    c.classList.add("miss");
    c.textContent = "•";
  });

  // attacks on computer board
  game.computer.gameboard.hitAttacks.forEach((idx) => {
    const c = computerBoardEl.children[idx];
    c.classList.add("hit");
    c.textContent = "X";
  });
  game.computer.gameboard.missedAttacks.forEach((idx) => {
    const c = computerBoardEl.children[idx];
    c.classList.add("miss");
    c.textContent = "•";
  });

  // status
  if (game.winner) {
    statusEl.textContent = `${game.winner} wins`;
  } else if (game.phase === "placement") {
    const len = game.getCurrentShipLength();
    statusEl.textContent =
      `Placement: ship length ${len} (drag OR click-start/click-end OR click cells one-by-one)`;
  } else {
    statusEl.textContent = `Battle: ${game.current}'s turn`;
  }
}

/***/ },

/***/ "./src/ship.js"
/*!*********************!*\
  !*** ./src/ship.js ***!
  \*********************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Ship: () => (/* binding */ Ship)
/* harmony export */ });
class Ship {
    constructor(length) {
        this.length = length;
        this.hits = 0;
    }

    hit() {
        this.hits++;
    }

    isSunk() {
        return this.hits >= this.length;
    }
}

/***/ },

/***/ "./src/uiState.js"
/*!************************!*\
  !*** ./src/uiState.js ***!
  \************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   clearClickSelection: () => (/* binding */ clearClickSelection),
/* harmony export */   clearDragSelection: () => (/* binding */ clearDragSelection),
/* harmony export */   createUIState: () => (/* binding */ createUIState)
/* harmony export */ });
function createUIState() {
  return {
    // click-placement state
    startIndex: null,
    preview: [],

    // drag-placement state
    isDown: false,
    dragStart: null,
    dragMoved: false,

    // browser quirk: click fires after drag sometimes
    suppressNextClick: false,
  };
}

function clearClickSelection(ui) {
  ui.startIndex = null;
  ui.preview = [];
}

function clearDragSelection(ui) {
  ui.dragStart = null;
  ui.dragMoved = false;
  ui.preview = [];
  ui.isDown = false;
}

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Check if module exists (development only)
/******/ 		if (__webpack_modules__[moduleId] === undefined) {
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _app_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./app.js */ "./src/app.js");
/* harmony import */ var _uiState_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./uiState.js */ "./src/uiState.js");
/* harmony import */ var _dom_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./dom.js */ "./src/dom.js");
/* harmony import */ var _renderer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./renderer.js */ "./src/renderer.js");
/* harmony import */ var _eventsPlacement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./eventsPlacement.js */ "./src/eventsPlacement.js");
/* harmony import */ var _eventsBattle_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./eventsBattle.js */ "./src/eventsBattle.js");







const { game } = (0,_app_js__WEBPACK_IMPORTED_MODULE_0__.createApp)();
window.game = game; // keep console debugging

const dom = (0,_dom_js__WEBPACK_IMPORTED_MODULE_2__.getDom)();
(0,_dom_js__WEBPACK_IMPORTED_MODULE_2__.buildBoard)(dom.playerBoardEl);
(0,_dom_js__WEBPACK_IMPORTED_MODULE_2__.buildBoard)(dom.computerBoardEl);

const ui = (0,_uiState_js__WEBPACK_IMPORTED_MODULE_1__.createUIState)();

// render function with dependencies pre-bound
const render = () => (0,_renderer_js__WEBPACK_IMPORTED_MODULE_3__.render)({ dom, game, ui });

(0,_eventsPlacement_js__WEBPACK_IMPORTED_MODULE_4__.bindPlacementEvents)({ dom, game, ui, render });
(0,_eventsBattle_js__WEBPACK_IMPORTED_MODULE_5__.bindBattleEvents)({ dom, game, render });

render();
})();

/******/ })()
;
//# sourceMappingURL=bundle.js.map