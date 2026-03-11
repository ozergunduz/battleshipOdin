import { Player } from "./player.js";

export class Game {
  constructor() {
    this.player = new Player(false);
    this.computer = new Player(true);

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