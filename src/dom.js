export function getDom() {
  const statusEl = document.getElementById("status");
  const playerBoardEl = document.getElementById("player-board");
  const computerBoardEl = document.getElementById("computer-board");

  if (!statusEl || !playerBoardEl || !computerBoardEl) {
    throw new Error("Missing DOM elements: #status, #player-board, #computer-board");
  }

  return { statusEl, playerBoardEl, computerBoardEl };
}

export function buildBoard(el) {
  el.innerHTML = "";
  for (let i = 0; i < 100; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = String(i);
    el.appendChild(cell);
  }
}