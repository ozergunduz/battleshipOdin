import { Ship } from "./ship.js";
import { clearClickSelection, clearDragSelection } from "./uiState.js";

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
  const result = game.placePlayerShip(ui.preview, Ship);
  if (!result.ok) console.log(result.reason);
  render();
}

export function bindPlacementEvents({ dom, game, ui, render }) {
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
      clearClickSelection(ui);
    }

    clearDragSelection(ui);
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
      clearClickSelection(ui);
      render();
      return;
    }

    // try start+end line
    const line = game.player.gameboard.buildLineCoordinates(start, idx);
    if (line && line.length === needed && game.player.gameboard.canPlaceAt(line)) {
      ui.preview = line;
      tryPlace({ game, ui, render });
      clearClickSelection(ui);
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
      clearClickSelection(ui);
      render();
    }
  });
}