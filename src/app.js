import { Game } from "./game.js";
import { Ship } from "./ship.js";

export function createApp() {
  const game = new Game();

  // auto-place computer fleet
  game.computer.gameboard.placeShipsRandomly([
    new Ship(5),
    new Ship(4),
    new Ship(3),
    new Ship(3),
    new Ship(2),
  ]);

  return { game };
}