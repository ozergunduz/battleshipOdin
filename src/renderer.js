function resetBoard(boardEl) {
  for (let i = 0; i < 100; i++) {
    const cell = boardEl.children[i];
    cell.className = "cell";
    cell.textContent = "";
  }
}

export function render({ dom, game, ui }) {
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