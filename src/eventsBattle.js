export function bindBattleEvents({ dom, game, render }) {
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